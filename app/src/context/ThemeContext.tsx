import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
});

/* The shop follows the clock: dark through the evening and the night, light
   through the day. The hours are the visitor's own, read from their device.

   A visitor who presses the moon or the sun has said what they want, and that
   choice is kept and never overridden. Only the key below counts as a choice -
   the theme the clock picked is not written down, so a visitor who has never
   pressed the control keeps following the time of day on every visit, and the
   page turns over by itself if they are still reading at dusk or at dawn. */
const CHOICE = 'tb-theme-choice';
const NIGHT_FROM = 19; // 19:00 and after is night
const DAY_FROM = 7; //  07:00 and after is day

const nightNow = (d = new Date()) => {
  const h = d.getHours();
  return h >= NIGHT_FROM || h < DAY_FROM;
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<'dark' | 'light' | null>(() => {
    const stored = localStorage.getItem(CHOICE);
    return stored === 'dark' || stored === 'light' ? stored : null;
  });
  const [byClock, setByClock] = useState(() => nightNow());

  const isDark = choice ? choice === 'dark' : byClock;

  /* While nobody has chosen, keep an eye on the clock, so an evening visit
     that started in daylight does not stay light after dark. */
  useEffect(() => {
    if (choice) return;
    const tick = () => setByClock(nightNow());
    tick();
    const id = window.setInterval(tick, 60_000);
    const onShow = () => tick();
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('focus', onShow);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('focus', onShow);
    };
  }, [choice]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setChoice((prev) => {
      const next = (prev ? prev === 'dark' : nightNow()) ? 'light' : 'dark';
      localStorage.setItem(CHOICE, next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
