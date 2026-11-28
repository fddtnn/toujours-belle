import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from 'react';
import { useLanguage } from './LanguageContext';

/* Prices are kept in dinars everywhere in the data. This converts them for
   display only - nothing is stored, charged or ordered in another currency.

   Two rate sources, both checked from a real browser before being chosen:
   they answer with CORS open, need no key, and agreed with each other to
   within 1% when measured. The first is tried, then the second, and a rate
   baked in at build time catches the case where neither answers - the site
   is static, so a dead API must never leave a page without a price.

   A fetched rate is cached for twelve hours, so a visitor clicking through
   the catalogue makes one request, not one per page. */

export type Currency = 'TND' | 'EUR' | 'USD';

export const CURRENCIES: { code: Currency; symbol: string; labelFr: string; labelAr: string }[] = [
  { code: 'TND', symbol: 'TND', labelFr: 'Dinar tunisien', labelAr: 'دينار تونسي' },
  { code: 'EUR', symbol: '€', labelFr: 'Euro', labelAr: 'يورو' },
  { code: 'USD', symbol: '$', labelFr: 'Dollar américain', labelAr: 'دولار أمريكي' },
];

/* Measured 2026-11-29. Only used when both sources fail. */
const FALLBACK: Record<Currency, number> = { TND: 1, EUR: 0.2968, USD: 0.3255 };

const CACHE_KEY = 'tb-fx-v1';
const PICK_KEY = 'tb-currency';
const MAX_AGE = 12 * 60 * 60 * 1000;

type Rates = Record<Currency, number>;
type Source = 'live' | 'cache' | 'fallback';

interface Ctx {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rates: Rates;
  source: Source;
  /** Format an amount given in dinars, in the chosen currency. */
  price: (tnd: number, opts?: { decimals?: number }) => string;
  /** True when the figure shown is a conversion rather than the real price. */
  isConverted: boolean;
}

const CurrencyContext = createContext<Ctx>({
  currency: 'TND',
  setCurrency: () => {},
  rates: FALLBACK,
  source: 'fallback',
  price: (n) => `${n} TND`,
  isConverted: false,
});

function readCache(): { rates: Rates; at: number } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v.at !== 'number' || !v.rates) return null;
    if (!Number.isFinite(v.rates.EUR) || !Number.isFinite(v.rates.USD)) return null;
    return v;
  } catch {
    return null;
  }
}

/* A rate that is wildly off is worse than no rate: a transposed or inverted
   response would quietly misprice the whole catalogue. The dinar has sat
   between roughly 0.2 and 0.45 to both the euro and the dollar for years, so
   anything outside that is treated as a bad answer. */
const plausible = (r: number) => Number.isFinite(r) && r > 0.15 && r < 0.6;

async function fetchRates(signal: AbortSignal): Promise<Rates | null> {
  const attempts: { url: string; read: (j: unknown) => { EUR?: number; USD?: number } }[] = [
    {
      url: 'https://open.er-api.com/v6/latest/TND',
      read: (j) => (j as { rates?: Record<string, number> }).rates ?? {},
    },
    {
      url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/tnd.json',
      read: (j) => {
        const t = (j as { tnd?: Record<string, number> }).tnd ?? {};
        return { EUR: t.eur, USD: t.usd };
      },
    },
  ];

  for (const a of attempts) {
    try {
      const res = await fetch(a.url, { signal, cache: 'no-store' });
      if (!res.ok) continue;
      const got = a.read(await res.json());
      const eur = Number(got.EUR);
      const usd = Number(got.USD);
      if (plausible(eur) && plausible(usd)) return { TND: 1, EUR: eur, USD: usd };
    } catch {
      /* try the next source */
    }
  }
  return null;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem(PICK_KEY) as Currency | null;
      if (saved && CURRENCIES.some((c) => c.code === saved)) return saved;
    } catch {
      /* blocked storage: dinars, like everyone else */
    }
    return 'TND';
  });

  const cached = readCache();
  const [rates, setRates] = useState<Rates>(cached?.rates ?? FALLBACK);
  const [source, setSource] = useState<Source>(cached ? 'cache' : 'fallback');

  useEffect(() => {
    if (cached && Date.now() - cached.at < MAX_AGE) return;   // still fresh
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);       // never hang the page on it
    fetchRates(ctrl.signal).then((live) => {
      if (!live) return;
      setRates(live);
      setSource('live');
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ rates: live, at: Date.now() }));
      } catch {
        /* nothing to do */
      }
    }).finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    try { localStorage.setItem(PICK_KEY, c); } catch { /* nothing to do */ }
  }, []);

  const price = useCallback((tnd: number, opts?: { decimals?: number }) => {
    const n = Number(tnd);
    if (!Number.isFinite(n)) return '';
    if (currency === 'TND') {
      /* Unchanged from how the site has always written dinars, Arabic
         abbreviation included - only the other two currencies are new. */
      const d = opts?.decimals ?? 0;
      return `${n.toFixed(d)} ${lang === 'ar' ? 'د.ت' : 'TND'}`;
    }
    /* Converted figures are indicative, so they are shown whole - cents on an
       approximation suggest a precision that is not there. */
    const converted = Math.round(n * rates[currency]);
    const grouped = converted.toLocaleString('fr-FR').replace(/ | /g, ' ');
    return `${grouped} ${currency === 'EUR' ? '€' : '$'}`;
  }, [currency, rates, lang]);

  const value = useMemo<Ctx>(() => ({
    currency, setCurrency, rates, source, price, isConverted: currency !== 'TND',
  }), [currency, setCurrency, rates, source, price]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);
