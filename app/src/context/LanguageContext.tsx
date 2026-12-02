import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { DICT } from '../i18n/dict';
import { DICT_DATA } from '../i18n/dict-data';
import { DICT_PAGES } from '../i18n/dict-pages';
import { DICT_EN } from '../i18n/dict-en';
import { DICT_ES } from '../i18n/dict-es';
import { DICT_IT } from '../i18n/dict-it';

/* French is the source language: it is the one every string is written in, so
   it is also the fallback. A translation that has not been written yet shows
   in French rather than in whatever language happens to sit next to it - the
   site used to be a straight fr/ar pair, and a missing German string must not
   come out Arabic. */

export const LANGS = [
  { code: 'fr', label: 'Français', short: 'FR', rtl: false },
  { code: 'ar', label: 'العربية', short: 'AR', rtl: true },
  { code: 'tr', label: 'Türkçe', short: 'TR', rtl: false },
  { code: 'ru', label: 'Русский', short: 'RU', rtl: false },
  { code: 'de', label: 'Deutsch', short: 'DE', rtl: false },
  { code: 'en', label: 'English', short: 'EN', rtl: false },
  { code: 'es', label: 'Español', short: 'ES', rtl: false },
  { code: 'it', label: 'Italiano', short: 'IT', rtl: false },
] as const;

export type Lang = (typeof LANGS)[number]['code'];

/* fr is required, the rest optional, so a call site can be translated a
   language at a time without breaking. */
export type Phrase = { fr: string } & Partial<Record<Lang, string>>;

const STORE_KEY = 'tb-lang';

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Kept for the fr/ar switch that used to be the only control. */
  toggleLang: () => void;
  t: (obj: Phrase) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'fr',
  setLang: () => {},
  toggleLang: () => {},
  t: (obj) => obj.fr,
  isRTL: false,
});

const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

function readStored(): Lang {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* blocked storage: French, like a first visit */
  }
  return 'fr';
}

function applyToDocument(l: Lang) {
  document.documentElement.lang = l;
  document.documentElement.dir = LANGS.find((x) => x.code === l)?.rtl ? 'rtl' : 'ltr';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const l = readStored();
    if (typeof document !== 'undefined') applyToDocument(l);
    return l;
  });

  const setLang = useCallback((l: Lang) => {
    if (!isLang(l)) return;
    applyToDocument(l);
    try { localStorage.setItem(STORE_KEY, l); } catch { /* nothing to do */ }
    setLangState(l);
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ar' ? 'fr' : 'ar');
  }, [lang, setLang]);

  const t = useCallback((obj: Phrase) => tl(lang, obj), [lang]);

  const isRTL = lang === 'ar';

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

/* Standalone twin of `t`, for the many call sites that already have `lang` in
   scope - most pages keep a local object literally named `t`, so the hook's
   `t` cannot be destructured there. Generic, so it also picks between arrays
   and other non-string values.

   `lang` is passed in rather than read from the context, which keeps this a
   plain function usable anywhere, including outside a component. */
const lookup = (fr: string) =>
  DICT[fr] ?? DICT_DATA[fr] ?? DICT_PAGES[fr];

/* English, Spanish and Italian each live in a flat file of their own; the
   first three added languages share the DictEntry rows. */
const FLAT: Partial<Record<Lang, Record<string, string>>> = {
  en: DICT_EN, es: DICT_ES, it: DICT_IT,
};

function translate(fr: string, lang: Exclude<Lang, 'fr' | 'ar'>): string | undefined {
  const flat = FLAT[lang];
  if (flat) return flat[fr];
  return lookup(fr)?.[lang as 'tr' | 'ru' | 'de'];
}

export function tl<T>(lang: Lang, obj: { fr: T } & Partial<Record<Lang, T>>): T {
  const own = obj[lang];
  if (own !== undefined) return own;
  /* Turkish, Russian and German live in one dictionary keyed by the French
     source rather than at every call site - see src/i18n/dict.ts. Arabic is
     always written inline, so it never goes through here. */
  if (lang !== 'fr' && lang !== 'ar') {
    if (typeof obj.fr === 'string') {
      const hit = translate(obj.fr, lang);
      if (hit) return hit as unknown as T;
    }
    /* Several pages pass a whole list through at once - the terms and privacy
       sections, for instance. Translating element by element means those get
       the dictionary too, instead of falling back to French wholesale. */
    if (Array.isArray(obj.fr) && obj.fr.every((v) => typeof v === 'string')) {
      const list = obj.fr as string[];
      const out = list.map((v) => translate(v, lang) ?? v);
      if (out.some((v, i) => v !== list[i])) return out as unknown as T;
    }
  }
  return obj.fr;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
