import { useCallback, useEffect, useState } from 'react';
import { storage, THEME_KEY } from '@/utils/storage';

type Theme = 'light' | 'dark';

const systemPrefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  const loadTheme = useCallback((): Theme => {
    const saved = storage.get<Theme | null>(THEME_KEY, null);
    if (saved === 'light' || saved === 'dark') return saved;
    return systemPrefersDark() ? 'dark' : 'light';
  }, []);

  useEffect(() => {
    setMounted(true);
    const initial = loadTheme();
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, [loadTheme]);

  const applyTheme = useCallback((next: Theme) => {
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    storage.set(THEME_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, applyTheme]);

  return { theme, toggleTheme, mounted, applyTheme };
}
