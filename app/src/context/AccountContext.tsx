import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  CLAIMABLE, isClaimKey, nextTierFor, pointsValueTnd, tierFor, tierProgress,
  totalPoints, totalSpend,
  type ClaimKey, type LedgerEntry, type TierRule,
} from '@/lib/loyalty';

/* One place that answers "who is looking at this page, and what have they
   earned". Three states:

   - none   nobody has identified themselves
   - guest  someone chose to come in without an email. Everything they earn
            lives in this browser only; nothing is sent anywhere.
   - user   signed in through Supabase. The ledger is a table row per
            movement, written by the shop, read back here.

   Guest mode exists because most of this shop's customers arrive from
   Instagram and will not hand over an email to look at a rewards page. It is
   deliberately honest about its limits: the balance is marked as local and
   the page offers to carry it over to a real account. */

const GUEST_KEY = 'tb-guest-v1';

interface GuestState {
  id: string;
  name: string;
  entries: LedgerEntry[];
}

export type AccountMode = 'none' | 'guest' | 'user';

interface AccountValue {
  mode: AccountMode;
  /** True while the first read of the stored session is still in flight. */
  loading: boolean;
  /** Supabase sign-in is switched on (keys are present at build time). */
  isConfigured: boolean;

  name: string;
  email: string | null;
  /** The Supabase account id, or null for a guest. */
  userId: string | null;

  points: number;
  pointsTnd: number;
  spendTnd: number;
  tier: TierRule;
  nextTier: TierRule | null;
  progress: number;
  toNextTnd: number;
  entries: LedgerEntry[];

  claimed: (key: ClaimKey) => boolean;
  claim: (key: ClaimKey) => Promise<void>;
  claiming: ClaimKey | null;

  continueAsGuest: (name?: string) => void;
  signOut: () => Promise<void>;

  /** The login card is mounted once, at the top of the app. */
  loginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
}

const AccountContext = createContext<AccountValue | null>(null);

function readGuest(): GuestState | null {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GuestState>;
    if (!parsed || typeof parsed.id !== 'string') return null;
    return {
      id: parsed.id,
      name: typeof parsed.name === 'string' ? parsed.name : '',
      entries: Array.isArray(parsed.entries) ? (parsed.entries as LedgerEntry[]) : [],
    };
  } catch {
    return null;
  }
}

function writeGuest(state: GuestState) {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch { /* fall through */ }
  return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [guest, setGuest] = useState<GuestState | null>(() =>
    typeof window === 'undefined' ? null : readGuest()
  );
  const [remote, setRemote] = useState<LedgerEntry[]>([]);
  const [claiming, setClaiming] = useState<ClaimKey | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const alive = useRef(true);

  useEffect(() => () => { alive.current = false; }, []);

  /* Supabase holds the session; this only reports what it says. */
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!on) return;
      setSession(data.session);
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { on = false; sub.subscription.unsubscribe(); };
  }, []);

  const userId = session?.user?.id ?? null;

  /* The ledger, for a signed-in customer. Row-level security means this
     returns her own movements and nobody else's, whatever is asked for. */
  const loadLedger = useCallback(async () => {
    if (!supabase || !userId) { setRemote([]); return; }
    const { data, error } = await supabase
      .from('loyalty_ledger')
      .select('id, created_at, points, spend_tnd, reason, action_key')
      .order('created_at', { ascending: false });
    if (error) {
      /* The table may not exist yet on a project that was only set up for
         sign-in. That is not worth breaking the page over. */
      setRemote([]);
      return;
    }
    setRemote((data ?? []) as LedgerEntry[]);
  }, [userId]);

  useEffect(() => { void loadLedger(); }, [loadLedger]);

  /* Signing in wins over guest mode: the guest crumbs are dropped once there
     is a real account, after their points have been handed to the shop to
     credit. Carrying them over automatically would let anyone mint points by
     clearing storage, so the guest total is only reported, never trusted. */
  const mode: AccountMode = userId ? 'user' : guest ? 'guest' : 'none';

  const entries = userId ? remote : guest?.entries ?? [];
  const points = useMemo(() => totalPoints(entries), [entries]);
  const spendTnd = useMemo(() => totalSpend(entries), [entries]);
  const tier = tierFor(spendTnd);
  const next = nextTierFor(spendTnd);

  const claimedKeys = useMemo(
    () => new Set(entries.map((e) => e.action_key).filter(Boolean) as string[]),
    [entries]
  );

  const claimed = useCallback((key: ClaimKey) => claimedKeys.has(key), [claimedKeys]);

  const claim = useCallback(async (key: ClaimKey) => {
    if (!isClaimKey(key) || claimedKeys.has(key)) return;
    setClaiming(key);
    try {
      if (userId && supabase) {
        /* The server decides how many points the action is worth and refuses
           a second claim; the browser only names the action. */
        const { error } = await supabase.rpc('claim_action', { p_action: key });
        if (!error) await loadLedger();
        return;
      }
      /* Guest: the same reward, kept in this browser. */
      setGuest((prev) => {
        const base: GuestState = prev ?? { id: newId(), name: '', entries: [] };
        if (base.entries.some((e) => e.action_key === key)) return base;
        const nextState: GuestState = {
          ...base,
          entries: [
            {
              id: newId(),
              created_at: new Date().toISOString(),
              points: CLAIMABLE[key],
              spend_tnd: 0,
              reason: key,
              action_key: key,
            },
            ...base.entries,
          ],
        };
        writeGuest(nextState);
        return nextState;
      });
    } finally {
      if (alive.current) setClaiming(null);
    }
  }, [claimedKeys, userId, loadLedger]);

  const continueAsGuest = useCallback((name?: string) => {
    setGuest((prev) => {
      const nextState: GuestState =
        prev ?? { id: newId(), name: name?.trim() ?? '', entries: [] };
      if (name?.trim() && nextState.name !== name.trim()) nextState.name = name.trim();
      writeGuest(nextState);
      return nextState;
    });
    setLoginOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setGuest(null);
    setRemote([]);
    try { localStorage.removeItem(GUEST_KEY); } catch { /* private mode */ }
  }, []);

  const meta = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    mode === 'user'
      ? (typeof meta.full_name === 'string' && meta.full_name) ||
        (typeof meta.name === 'string' && meta.name) ||
        (session?.user?.email ?? '').split('@')[0] ||
        ''
      : guest?.name ?? '';

  const value: AccountValue = {
    mode,
    loading: checking,
    isConfigured: isSupabaseConfigured,
    name,
    email: session?.user?.email ?? null,
    userId,
    points,
    pointsTnd: pointsValueTnd(points),
    spendTnd,
    tier,
    nextTier: next,
    progress: tierProgress(spendTnd),
    toNextTnd: next ? Math.max(0, next.threshold - spendTnd) : 0,
    entries,
    claimed,
    claim,
    claiming,
    continueAsGuest,
    signOut,
    loginOpen,
    openLogin: useCallback(() => setLoginOpen(true), []),
    closeLogin: useCallback(() => setLoginOpen(false), []),
  };

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>');
  return ctx;
}
