import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  if (!mounted) return null;
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
      title={theme === 'light' ? 'Mode gelap' : 'Mode terang'}
    >
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      <span className="sr-only">{theme === 'light' ? 'Ganti ke mode gelap' : 'Ganti ke mode terang'}</span>
    </button>
  );
}
