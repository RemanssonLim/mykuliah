import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type LocalActivity = { id: string; action: string; detail: string; createdAt: string };
const STORAGE_KEY = '@kuliahku/activity/v1';
type ActivityContextValue = { activities: LocalActivity[]; addActivity: (action: string, detail: string) => void };
const Context = createContext<ActivityContextValue | null>(null);

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<LocalActivity[]>([]);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active || !raw) return;
      try { const parsed: unknown = JSON.parse(raw); if (Array.isArray(parsed)) setActivities(parsed as LocalActivity[]); } catch { /* Start with an empty local log. */ }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activities)); }, [activities, hydrated]);
  const addActivity = useCallback((action: string, detail: string) => {
    setActivities((items) => [{ id: `activity-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, action, detail, createdAt: new Date().toISOString() }, ...items].slice(0, 100));
  }, []);
  const value = useMemo(() => ({ activities, addActivity }), [activities, addActivity]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useActivity() {
  const value = useContext(Context);
  if (!value) throw new Error('useActivity harus dipakai di dalam ActivityProvider.');
  return value;
}
