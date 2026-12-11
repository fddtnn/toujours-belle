import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from 'react';
import { saveBasket } from '../lib/shopDb';
import { useAccount } from './AccountContext';

/* One cart for the whole site.

   It used to live inside the home page's component, which meant two things:
   it emptied itself the moment anyone left the home page, and the category
   pages - where all 800+ wigs actually are - had no way to reach it at all.
   Their "add to cart" button only flashed green. So the cart sits here now,
   above the router, and survives a reload in localStorage: a visitor who
   fills a basket, closes the tab and comes back still has it.

   Prices are kept in dinars, like everywhere else in the data. */

export interface CartItem {
  /** Product id plus the chosen options: the same wig in two lengths is two lines. */
  key: string;
  nameFr: string;
  nameAr: string;
  image?: string;
  /** Price of ONE unit, in dinars. */
  unitPrice: number;
  qty: number;
  /** Already-translated option labels, shown as one line under the name. */
  options: string[];
}

export type NewItem = Omit<CartItem, 'key'> & { id: string };

interface Ctx {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: NewItem) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<Ctx>({
  items: [], count: 0, total: 0,
  add: () => {}, remove: () => {}, setQty: () => {}, clear: () => {},
  isOpen: false, open: () => {}, close: () => {},
});

const KEY = 'tb-cart-v1';

function read(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    /* Anything saved by an older version, or hand-edited, is dropped rather
       than trusted: a cart line with no price would show NaN in the total. */
    return v.filter((i) => i && typeof i.key === 'string'
      && typeof i.unitPrice === 'number' && Number.isFinite(i.unitPrice)
      && typeof i.qty === 'number' && i.qty > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(read);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ }
  }, [items]);

  /* A copy of the basket goes to the shop's table too, a moment after it
     stops changing, so a basket that is filled and then abandoned is still
     something the shop can see and follow up. Names are recorded in French,
     the language the shop reads. Failures are silent: the basket on screen
     is the one that counts.

     Who left it goes with it: her name when she is signed in, what she typed
     when she came in as a guest, and nothing at all when she did neither.
     The account id only travels for a real account - the database checks it
     against the signed-in user and refuses any other value, so a name in the
     dashboard next to an id is a name that was not invented. */
  const { mode, name, userId } = useAccount();

  useEffect(() => {
    if (items.length === 0) return;
    const id = window.setTimeout(() => {
      const total = items.reduce((n, i) => n + i.unitPrice * i.qty, 0);
      void saveBasket(items, total, 'fr', (i) => i.nameFr, {
        customer: mode === 'none' ? '' : name,
        userId: mode === 'user' ? userId : null,
      });
    }, 1500);
    return () => window.clearTimeout(id);
  }, [items, mode, name, userId]);

  const add = useCallback((item: NewItem) => {
    const { id, ...rest } = item;
    const key = [id, ...item.options].join('|');
    setItems((prev) => {
      const at = prev.findIndex((i) => i.key === key);
      /* Adding the same wig with the same options twice bumps the quantity
         instead of growing a second identical line. */
      if (at >= 0) {
        const next = [...prev];
        next[at] = { ...next[at], qty: next[at].qty + item.qty };
        return next;
      }
      return [...prev, { ...rest, key }];
    });
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    if (qty < 1) { setItems((prev) => prev.filter((i) => i.key !== key)); return; }
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty } : i)));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<Ctx>(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.unitPrice * i.qty, 0),
    add, remove, setQty, clear, isOpen, open, close,
  }), [items, add, remove, setQty, clear, isOpen, open, close]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
