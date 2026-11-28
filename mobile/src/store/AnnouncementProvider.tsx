import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useActivity } from '@/store/ActivityProvider';

export type Announcement = { id: string; title: string; body: string; createdAt: string; course: string; targetClass?: string };
const STORAGE_KEY = '@kuliahku/announcements/v1';
const INITIAL: Announcement[] = [
  { id: 'welcome', title: 'Selamat datang di semester ini', body: 'Gunakan Kuliahku untuk memantau tugas, jadwal praktikum, dan informasi perkuliahan.', createdAt: new Date().toISOString(), course: 'Umum' },
];
type ContextValue = { announcements: Announcement[]; addAnnouncement: (title: string, body: string, course?: string, targetClass?: string) => void; deleteAnnouncement: (id: string) => void };
const Context = createContext<ContextValue | null>(null);
export function AnnouncementProvider({ children }: { children: ReactNode }) {
  const [announcements, setAnnouncements] = useState(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active) return;
      if (raw) {
        try { const parsed: unknown = JSON.parse(raw); if (Array.isArray(parsed)) setAnnouncements(parsed as Announcement[]); } catch { /* Keep the bundled local announcement. */ }
      }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(announcements)); }, [announcements, hydrated]);
  const addAnnouncement = useCallback((title: string, body: string, course = 'Umum', targetClass?: string) => {
    setAnnouncements((items) => [{ id: `announcement-${Date.now().toString(36)}`, title: title.trim(), body: body.trim(), course, targetClass: targetClass?.trim() || undefined, createdAt: new Date().toISOString() }, ...items]);
    addActivity('Pengumuman diterbitkan', `${title.trim()}${targetClass ? ` · ${targetClass}` : ''}`);
  }, [addActivity]);
  const deleteAnnouncement = useCallback((id: string) => {
    const item = announcements.find((announcement) => announcement.id === id);
    setAnnouncements((items) => items.filter((announcement) => announcement.id !== id));
    if (item) addActivity('Pengumuman dihapus', item.title);
  }, [announcements, addActivity]);
  const value = useMemo(() => ({ announcements, addAnnouncement, deleteAnnouncement }), [announcements, addAnnouncement, deleteAnnouncement]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAnnouncements() {
  const value = useContext(Context);
  if (!value) throw new Error('useAnnouncements harus dipakai di dalam AnnouncementProvider.');
  return value;
}
