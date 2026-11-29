const PREFIX = 'kuliahku:';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* localStorage tidak tersedia — abaikan */
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* abaikan */
    }
  },
};

export const SIDEBAR_KEY = 'sidebar-collapsed';
export const LAST_SEARCH_KEY = 'last-task-search';
export const THEME_KEY = 'theme';
