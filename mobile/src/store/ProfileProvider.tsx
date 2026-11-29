import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useActivity } from '@/store/ActivityProvider';

export type StudentProfile = {
  id: string;
  role?: 'mahasiswa' | 'dosen' | 'admin';
  username?: string;
  password?: string;
  name: string;
  npm: string;
  major: string;
  className: string;
  semester: string;
  email: string;
  phone: string;
  university: string;
  course: string;
  gender: string;
  address: string;
};

const STORAGE_KEY = '@kuliahku/profiles/v1';
export const INITIAL_PROFILE: StudentProfile = {
  id: 'local-user', role: 'mahasiswa', name: 'Remansson Lim', npm: '2532001', major: 'Teknologi Informasi',
  username: '2532001', password: 'kuliah123',
  className: '3TIMA', semester: '20261', email: '2532001.dummy@kuliahku.local',
  phone: '0812-0000-2501', university: 'Universitas Internasional Batam', course: 'Lab Pemrograman Mobile',
  gender: 'Laki-laki', address: 'Batam, Kepulauan Riau',
};
const BUILT_IN_PROFILES: StudentProfile[] = [
  INITIAL_PROFILE,
  { id: 'local-student-2', role: 'mahasiswa', username: '2532002', password: 'kuliah123', name: 'Nadia Putri', npm: '2532002', major: 'Teknologi Informasi', className: '3TIMA', semester: '20261', email: '2532002@kuliahku.local', phone: '0812-0000-2502', university: 'Universitas Internasional Batam', course: 'Lab Pemrograman Mobile', gender: 'Perempuan', address: 'Batam, Kepulauan Riau' },
  { id: 'local-lecturer', role: 'dosen', username: 'budi.santoso', password: 'budi123', name: 'Budi Santoso', npm: 'NIDN 10203040', major: 'Teknologi Informasi', className: 'Pengajar', semester: '20261', email: 'budi.santoso@kuliahku.local', phone: '0812-0000-2503', university: 'Universitas Internasional Batam', course: 'Pemrograman Web', gender: 'Laki-laki', address: 'Batam, Kepulauan Riau' },
  { id: 'local-admin', role: 'admin', username: 'admin.kuliahku', password: 'admin123', name: 'Admin Kuliahku', npm: 'ADMIN', major: 'Teknologi Informasi', className: 'Admin', semester: '20261', email: 'admin@kuliahku.local', phone: '0812-0000-2504', university: 'Universitas Internasional Batam', course: 'Pengelolaan aplikasi', gender: 'Laki-laki', address: 'Batam, Kepulauan Riau' },
];

type ProfileContextValue = {
  profiles: StudentProfile[];
  profile: StudentProfile;
  hydrated: boolean;
  updateProfile: (changes: Partial<StudentProfile>) => void;
  updateProfileById: (id: string, changes: Partial<StudentProfile>) => void;
  addProfile: (profile: Omit<StudentProfile, 'id'>) => void;
  deleteProfile: (id: string) => void;
  signInLocal: (profile: StudentProfile) => void;
};
const ProfileContext = createContext<ProfileContextValue | null>(null);

function mergeBuiltIn(saved: StudentProfile[]): StudentProfile[] {
  const savedById = new Map(saved.map((item) => [item.id, item]));
  const baseIds = new Set(BUILT_IN_PROFILES.map((item) => item.id));
  const builtIn = BUILT_IN_PROFILES.map((base) => {
    const item = savedById.get(base.id);
    return item ? { ...base, ...item, username: item.username ?? base.username, password: item.password ?? base.password } : base;
  });
  return [...builtIn, ...saved.filter((item) => !baseIds.has(item.id))];
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<StudentProfile[]>(BUILT_IN_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState(INITIAL_PROFILE.id);
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active) return;
      if (raw) {
        try {
          const saved: unknown = JSON.parse(raw);
          if (Array.isArray(saved) && saved.length) setProfiles(mergeBuiltIn(saved as StudentProfile[]));
          else if (typeof saved === 'object' && saved && 'profiles' in saved) {
            const value = saved as { profiles?: StudentProfile[]; activeProfileId?: string; version?: number };
            if (Array.isArray(value.profiles) && value.profiles.length) setProfiles(value.version === 2 ? value.profiles : mergeBuiltIn(value.profiles));
            if (value.activeProfileId) setActiveProfileId(value.activeProfileId);
          }
        } catch { /* Keep the local starting profile if saved data is unreadable. */ }
      }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, profiles, activeProfileId }));
  }, [profiles, activeProfileId, hydrated]);
  const updateProfile = useCallback((changes: Partial<StudentProfile>) => {
    setProfiles((items) => items.map((item) => item.id === activeProfileId ? { ...item, ...changes, id: item.id } : item));
    addActivity('Profil diperbarui', changes.name || changes.email || changes.phone || 'Data diri');
  }, [activeProfileId, addActivity]);
  const updateProfileById = useCallback((id: string, changes: Partial<StudentProfile>) => {
    setProfiles((items) => items.map((item) => item.id === id ? { ...item, ...changes, id: item.id } : item));
    const name = profiles.find((item) => item.id === id)?.name ?? id;
    addActivity('Data pengguna diperbarui', name);
  }, [profiles, addActivity]);
  const addProfile = useCallback((profile: Omit<StudentProfile, 'id'>) => {
    setProfiles((items) => [...items, { ...profile, id: `local-${Date.now().toString(36)}` }]);
    addActivity('Pengguna ditambahkan', profile.name);
  }, [addActivity]);
  const deleteProfile = useCallback((id: string) => {
    if (id === activeProfileId) return;
    const name = profiles.find((item) => item.id === id)?.name;
    setProfiles((items) => items.filter((item) => item.id !== id));
    if (name) addActivity('Pengguna dihapus', name);
  }, [activeProfileId, profiles, addActivity]);
  const signInLocal = useCallback((profile: StudentProfile) => {
    setProfiles((items) => items.some((item) => item.id === profile.id)
      ? items.map((item) => item.id === profile.id ? { ...item, ...profile } : item)
      : [...items, profile]);
    setActiveProfileId(profile.id);
  }, []);
  const value = useMemo(() => ({ profiles, profile: profiles.find((item) => item.id === activeProfileId) ?? profiles[0] ?? INITIAL_PROFILE, hydrated, updateProfile, updateProfileById, addProfile, deleteProfile, signInLocal }), [profiles, activeProfileId, hydrated, updateProfile, updateProfileById, addProfile, deleteProfile, signInLocal]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfileStore() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error('useProfileStore harus dipakai di dalam ProfileProvider.');
  return value;
}
