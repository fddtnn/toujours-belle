import { supabase } from './supabase';
import type { OrderDetails, OrderLine } from './orderEmail';
import type { CartItem } from '../context/CartContext';

/* Orders and live baskets, written straight from the browser.
 *
 * The site has no server, so Supabase is the record: the anon key may write
 * here and may not read a thing back. Everything a shop needs to see is
 * behind the admin policies in supabase/orders.sql - this file only writes,
 * except for the three admin reads at the bottom, which return nothing at
 * all unless the signed-in address is listed in public.admins.
 *
 * Nothing here is allowed to break a sale: every call swallows its own
 * failure. An order that reaches the inbox but not the table is still an
 * order; one that fails to save must not stop the confirmation screen. */

const VISITOR_KEY = 'tb-visitor';

export interface OrderRow {
  id: string;
  created_at: string;
  /* Le numero montre a la cliente. Vide sur les commandes anterieures :
     elles n'en portaient aucun, et rien ne permet de leur en donner un
     apres coup qui veuille dire quelque chose pour elle. */
  ref: string | null;
  name: string;
  phone: string;
  /* vides sur les commandes passees avant que ces deux champs existent */
  whatsapp: string | null;
  email: string | null;
  city: string;
  address: string;
  note: string;
  total: number;
  currency: string;
  lang: string;
  lines: OrderLine[];
  emailed: boolean;
  status: string;
  shop_note: string;
}

export interface BasketRow {
  visitor: string;
  /** Her first name when she is signed in, or whatever a guest typed in. */
  customer: string;
  /** Set only for a real account: the policy checks it against auth.uid(). */
  user_id: string | null;
  created_at: string;
  updated_at: string;
  total: number;
  lang: string;
  lines: OrderLine[];
  ordered: boolean;
}

/** A random id for this browser, so a basket can be updated as it changes. */
export function visitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v) {
      v = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))
        .replace(/-/g, '')
        .slice(0, 32);
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    return '';
  }
}

/* Le site vit a deux adresses, dont l'une sert tout sous /toujours-belle/.
   On enregistre donc le chemin nu, sans le prefixe de l'adresse du jour :
   une commande passee d'un cote doit rester lisible de l'autre. */
function photoNue(src: string | undefined): string | undefined {
  if (!src || /^(https?:|data:|blob:)/.test(src)) return src;
  const nu = src.replace(/^.*?(?=\/images\/)/, '');
  return nu.startsWith('/images/') ? nu : src;
}

function cartLines(items: CartItem[], lang: string, nameOf: (i: CartItem) => string): OrderLine[] {
  void lang;
  return items.map((i) => ({
    id: i.key,
    name: nameOf(i),
    image: photoNue(i.image),
    options: i.options,
    qty: i.qty,
    unitPrice: i.unitPrice,
  }));
}

/* ------------------------------------------------------------------ write */

export async function saveOrder(o: OrderDetails, emailed: boolean): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('orders').insert({
      ref: o.ref,
      name: o.name, phone: o.phone, whatsapp: o.whatsapp, email: o.email,
      city: o.city, address: o.address,
      note: o.note, total: o.total, lang: o.lang, lines: o.lines, emailed,
    });
    const v = visitorId();
    if (v) await supabase.from('baskets').update({ ordered: true }).eq('visitor', v);
  } catch {
    /* the order is already on its way by mail */
  }
}

/** Keeps the visitor's basket row in step with what is in her basket. */
export interface BasketWho {
  /** '' when nobody said who they are. */
  customer: string;
  /** null unless she is signed in - the database refuses anything else. */
  userId: string | null;
}

export async function saveBasket(
  items: CartItem[],
  total: number,
  lang: string,
  nameOf: (i: CartItem) => string,
  who: BasketWho = { customer: '', userId: null },
): Promise<void> {
  if (!supabase) return;
  const visitor = visitorId();
  if (!visitor) return;
  const lines = cartLines(items, lang, nameOf);
  const customer = who.customer.trim().slice(0, 80);
  try {
    /* Update first, then insert, rather than an upsert: ON CONFLICT DO
       UPDATE needs to read the row it collides with, and row-level security
       hides every basket from the browser, so Postgres rejects it. A filtered
       UPDATE is allowed - it needs the SELECT privilege the grant gives, not
       a policy that returns rows.

       The update cannot report whether it matched (nothing comes back to a
       visitor), so the insert always follows and simply fails on the second
       write with a duplicate key, which is the correct outcome. */
    await supabase
      .from('baskets')
      .update({
        lines, total, lang, customer, user_id: who.userId,
        updated_at: new Date().toISOString(),
      })
      .eq('visitor', visitor);
    await supabase
      .from('baskets')
      .insert({ visitor, lines, total, lang, customer, user_id: who.userId });
  } catch {
    /* a basket that failed to record is not worth a word to the buyer */
  }
}

/* ------------------------------------------------------------------- read */
/* All three return empty for anyone who is not in public.admins - the
   database decides that, not the page. */

export async function isAdmin(): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

export async function listOrders(limit = 200): Promise<OrderRow[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('orders').select('*').order('created_at', { ascending: false }).limit(limit);
  return (data ?? []) as OrderRow[];
}

export async function listBaskets(limit = 200): Promise<BasketRow[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('baskets').select('*').order('updated_at', { ascending: false }).limit(limit);
  return (data ?? []) as BasketRow[];
}

export async function setOrderStatus(id: string, status: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  return !error;
}

/** Removes an order for good. Only an admin may: the database says so. */
export async function deleteOrder(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('orders').delete().eq('id', id);
  return !error;
}

/** Same for a basket row. */
export async function deleteBasket(visitor: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('baskets').delete().eq('visitor', visitor);
  return !error;
}

/* ------------------------------------------------------------- audience */
/* Both come back empty for anyone who is not in public.admins, and both
   return totals only - there is no policy that would let even the shop read
   the visits table row by row. See supabase/visits.sql. */

export interface PeriodCount { visits: number; visitors: number }
export interface Overview {
  today?: PeriodCount; yesterday?: PeriodCount; d7?: PeriodCount;
  d30?: PeriodCount; d90?: PeriodCount; all?: PeriodCount;
}
export interface Slice { key: string; visits: number; visitors: number }
export interface Breakdown {
  countries: Slice[]; os: Slice[]; sources: Slice[];
  pages: Slice[]; daily: Slice[];
}

export async function visitOverview(): Promise<Overview | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('visit_overview');
  if (error) return null;
  return (data ?? {}) as Overview;
}

/** p_days: 0 today, -1 yesterday, 7/30/90 a window, null everything. */
export async function visitBreakdown(days: number | null): Promise<Breakdown | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('visit_breakdown', { p_days: days });
  if (error) return null;
  const d = (data ?? {}) as Partial<Breakdown>;
  return {
    countries: d.countries ?? [], os: d.os ?? [], sources: d.sources ?? [],
    pages: d.pages ?? [], daily: d.daily ?? [],
  };
}
