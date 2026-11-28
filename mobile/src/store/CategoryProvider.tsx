import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useActivity } from '@/store/ActivityProvider';

export type CourseCategory = { id: string; name: string; archived: boolean };
const STORAGE_KEY = '@kuliahku/categories/v1';

// Nama kategori dipulihkan dari alias jurusan yang masih dipakai web reference.
// Simpan ID lama (`ti`, `si`, `non-prodi`) agar data perangkat sebelumnya tetap cocok.
const INITIAL: CourseCategory[] = [
  { id: 'ti', name: 'Teknologi Informasi', archived: false },
  { id: 'si', name: 'Sistem Informasi', archived: false },
  { id: 'magister-hukum', name: 'Magister Hukum', archived: false },
  { id: 'magister-manajemen', name: 'Magister Manajemen', archived: false },
  { id: 'ilmu-hukum', name: 'Ilmu Hukum', archived: false },
  { id: 'manajemen', name: 'Manajemen', archived: false },
  { id: 'akuntansi', name: 'Akuntansi', archived: false },
  { id: 'arsitektur', name: 'Arsitektur', archived: false },
  { id: 'teknik-sipil', name: 'Teknik Sipil', archived: false },
  { id: 'teknik-elektro', name: 'Teknik Elektro', archived: false },
  { id: 'pendidikan-bahasa-inggris', name: 'Pendidikan Bahasa Inggris', archived: false },
  { id: 'biologi', name: 'Biologi', archived: false },
  { id: 'gizi', name: 'Gizi', archived: false },
  { id: 'kedokteran', name: 'Kedokteran', archived: false },
  { id: 'pariwisata', name: 'Pariwisata', archived: false },
  { id: 'pendidikan-umum', name: 'Pendidikan Umum', archived: false },
  { id: 'preklinik-klinik', name: 'Preklinik dan Klinik', archived: false },
  { id: 'ilmu-komputer', name: 'Ilmu Komputer / Informatika', archived: false },
  { id: 'non-prodi', name: 'Arsip / non-prodi', archived: true },
  { id: 'lainnya', name: 'Lainnya', archived: true },
  { id: 'sertifikasi', name: 'Sertifikasi', archived: true },
];

type SavedCategories = {
  version: 2;
  categories: CourseCategory[];
  removedDefaults: string[];
};

function mergeDefaults(saved: CourseCategory[], removedDefaults: string[]): CourseCategory[] {
  const removed = new Set(removedDefaults);
  const savedById = new Map(saved.map((item) => [item.id, item]));
  const defaults = INITIAL.filter((item) => !removed.has(item.id)).map((item) => savedById.get(item.id) ?? item);
  const defaultIds = new Set(INITIAL.map((item) => item.id));
  return [...defaults, ...saved.filter((item) => !defaultIds.has(item.id))];
}

type CategoryContextValue = {
  categories: CourseCategory[];
  addCategory: (name: string, archived?: boolean) => void;
  updateCategory: (id: string, name: string, archived: boolean) => void;
  deleteCategory: (id: string) => void;
};
const Context = createContext<CategoryContextValue | null>(null);

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState(INITIAL);
  const [removedDefaults, setRemovedDefaults] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active || !raw) return;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Migrate the old array and append the categories added by this update.
          setCategories(mergeDefaults(parsed as CourseCategory[], []));
        } else if (parsed && typeof parsed === 'object') {
          const saved = parsed as Partial<SavedCategories>;
          if (saved.version === 2 && Array.isArray(saved.categories)) {
            const removed = Array.isArray(saved.removedDefaults) ? saved.removedDefaults : [];
            setRemovedDefaults(removed);
            setCategories(mergeDefaults(saved.categories, removed));
          }
        }
      } catch { /* Keep the bundled categories if local data is malformed. */ }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const value: SavedCategories = { version: 2, categories, removedDefaults };
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }, [categories, removedDefaults, hydrated]);

  const addCategory = useCallback((name: string, archived = false) => {
    const cleanName = name.trim();
    if (!cleanName || categories.some((item) => item.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())) return;
    setCategories((items) => [...items, { id: `category-${Date.now().toString(36)}`, name: cleanName, archived }]);
    addActivity('Kategori ditambahkan', cleanName);
  }, [categories, addActivity]);

  const updateCategory = useCallback((id: string, name: string, archived: boolean) => {
    const cleanName = name.trim();
    if (!cleanName || categories.some((item) => item.id !== id && item.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())) return;
    setCategories((items) => items.map((item) => item.id === id ? { ...item, name: cleanName, archived } : item));
    addActivity('Kategori diperbarui', cleanName);
  }, [categories, addActivity]);

  const deleteCategory = useCallback((id: string) => {
    const item = categories.find((category) => category.id === id);
    if (!item) return;
    setCategories((items) => items.filter((category) => category.id !== id));
    addActivity('Kategori dihapus', item.name);
    if (INITIAL.some((item) => item.id === id)) {
      setRemovedDefaults((items) => items.includes(id) ? items : [...items, id]);
    }
  }, [categories, addActivity]);

  const value = useMemo(() => ({ categories, addCategory, updateCategory, deleteCategory }), [categories, addCategory, updateCategory, deleteCategory]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCategories() {
  const value = useContext(Context);
  if (!value) throw new Error('useCategories harus dipakai di dalam CategoryProvider.');
  return value;
}
