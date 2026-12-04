import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';
type Resolved = 'light' | 'dark';
const key = 'interviewer-theme';
const media = '(prefers-color-scheme: dark)';
const ThemeContext = createContext<{ theme: Theme; resolved: Resolved; setTheme: (theme: Theme) => void } | null>(null);

function readTheme(): Theme {
  try {
    const value = localStorage.getItem(key);
    if (value === 'light' || value === 'dark') return value;
  } catch {}
  return 'system';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [systemDark, setSystemDark] = useState(() => matchMedia(media).matches);
  const resolved: Resolved = theme === 'system' ? systemDark ? 'dark' : 'light' : theme;
  useEffect(() => {
    const query = matchMedia(media);
    const update = () => setSystemDark(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    try { localStorage.setItem(key, theme); } catch {}
  }, [theme, resolved]);
  return <ThemeContext.Provider value={{ theme, resolved, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider is required');
  return context;
}
