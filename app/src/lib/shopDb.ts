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
  name: string;
  phone: string;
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

function cartLines(items: CartItem[], lang: string, nameOf: (i: CartItem) => string): OrderLine[] {
  void lang;
  return items.map((i) => ({
    id: i.key,
    name: nameOf(i),
    image: i.image,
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
      name: o.name, phone: o.phone, city: o.city, address: o.address,
      note: o.note, total: o.total, lang: o.lang, lines: o.lines, emailed,
    });
    /* same reason as saveBasket: no filtered update without SELECT */
    const v = visitorId();
    if (v) await supabase.from('baskets').upsert({ visitor: v, ordered: true }, { onConflict: 'visitor' });
  } catch {
    /* the order is already on its way by mail */
  }
}

/** Keeps the visitor's basket row in step with what is in her basket. */
export async function saveBasket(
  items: CartItem[],
  total: number,
  lang: string,
  nameOf: (i: CartItem) => string,
): Promise<void> {
  if (!supabase) return;
  const visitor = visitorId();
  if (!visitor) return;
  const lines = cartLines(items, lang, nameOf);
  try {
    /* An upsert, not update-then-insert: an UPDATE ... WHERE visitor = x
       needs SELECT on the column it filters by, and the browser has no
       SELECT here on purpose. ON CONFLICT has no WHERE clause, so it writes
       with insert and update rights alone. */
    await supabase
      .from('baskets')
      .upsert(
        { visitor, lines, total, lang, updated_at: new Date().toISOString() },
        { onConflict: 'visitor' },
      );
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
