/* The loyalty programme, as a set of rules rather than as marketing copy.

   The Rewards page has been advertising these numbers for a while; everything
   below is read from that page so the two can never drift apart. If a figure
   changes there it changes here, in one place. */

export type TierKey = 'membre' | 'insider' | 'icone' | 'cercle';

export interface TierRule {
  key: TierKey;
  /** Lifetime spend, in TND, at which the tier is reached. */
  threshold: number;
  /** Points earned per TND spent while in this tier. */
  rate: number;
}

/* Ordered from the entry tier upwards. */
export const TIERS: TierRule[] = [
  { key: 'membre', threshold: 0, rate: 1 },
  { key: 'insider', threshold: 400, rate: 1.25 },
  { key: 'icone', threshold: 1000, rate: 1.5 },
  { key: 'cercle', threshold: 2000, rate: 2 },
];

/** 100 points buy 1 TND. */
export const POINTS_PER_TND = 100;

/* The only points a customer can give herself. Everything else - the points
   for an order, a birthday, a review, a referral - is credited by the shop
   after the fact, because only the shop knows those happened.

   These values are also written into the database function in
   supabase/schema.sql. Changing one without the other means a signed-in
   customer and a guest earn different amounts for the same action. */
export const CLAIMABLE = {
  blog: 100,
  instagram: 100,
  facebook: 100,
  tiktok: 100,
} as const;

export type ClaimKey = keyof typeof CLAIMABLE;

export const CLAIM_KEYS = Object.keys(CLAIMABLE) as ClaimKey[];

export function isClaimKey(value: string): value is ClaimKey {
  return Object.prototype.hasOwnProperty.call(CLAIMABLE, value);
}

/** One movement of points. Negative points are a redemption. */
export interface LedgerEntry {
  id: string;
  /** ISO timestamp. */
  created_at: string;
  points: number;
  /** The order amount that produced the points; 0 for everything else. */
  spend_tnd: number;
  reason: string;
  /** Set only when the customer claimed this herself, and then only once. */
  action_key: string | null;
}

export function totalPoints(entries: LedgerEntry[]): number {
  return entries.reduce((sum, e) => sum + e.points, 0);
}

export function totalSpend(entries: LedgerEntry[]): number {
  return entries.reduce((sum, e) => sum + (e.spend_tnd || 0), 0);
}

/** The highest tier whose threshold the spend has reached. */
export function tierFor(spendTnd: number): TierRule {
  let current = TIERS[0];
  for (const t of TIERS) if (spendTnd >= t.threshold) current = t;
  return current;
}

/** The tier above the current one, or null at the top. */
export function nextTierFor(spendTnd: number): TierRule | null {
  return TIERS.find((t) => spendTnd < t.threshold) ?? null;
}

/** How far through the current tier the customer is, 0 to 1. */
export function tierProgress(spendTnd: number): number {
  const next = nextTierFor(spendTnd);
  if (!next) return 1;
  const floor = tierFor(spendTnd).threshold;
  const span = next.threshold - floor;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (spendTnd - floor) / span));
}

/** What a points balance is worth, in TND. */
export function pointsValueTnd(points: number): number {
  return Math.floor(points / POINTS_PER_TND);
}

/** The points an order of this size would earn at this tier. */
export function pointsForOrder(amountTnd: number, spendBeforeTnd: number): number {
  return Math.round(amountTnd * tierFor(spendBeforeTnd).rate);
}
