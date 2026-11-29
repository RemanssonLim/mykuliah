import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

const ITEMS = [
  { title: 'Mata kuliah', description: 'Tambah, ubah, dan hapus kelas', icon: 'book-outline' as const, path: '/course-manage' },
  { title: 'Broadcast tugas', description: 'Buat tugas dan sebarkan informasinya', icon: 'megaphone-outline' as const, path: '/task/new' },
  { title: 'Broadcast pengumuman', description: 'Kirim kabar untuk kelas', icon: 'chatbox-ellipses-outline' as const, path: '/announcements' },
  { title: 'Jadwal', description: 'Ubah jam, hari, dan ruang kelas', icon: 'calendar-outline' as const, path: '/schedule-manage' },
  { title: 'Penilaian', description: 'Tinjau tugas dan ubah status penyelesaian', icon: 'clipboard-outline' as const, path: '/grading' },
];
export default function LecturerMenuScreen() {
  const router = useRouter();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const styles = useMemo(() => StyleSheet.create({
    note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: c.primarySoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
    noteText: { flex: 1 },
    item: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginBottom: spacing.sm },
    icon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, gap: 3 },
  }), [c]);

  return <AppScreen header={<ScreenHeader title="Menu pengajar" subtitle="Pengelolaan data tersimpan lokal" onBack={() => router.back()} />}>
    <View style={styles.note}><Ionicons name="information-circle-outline" size={19} color={c.primary} /><Txt variant="caption" color={c.textSoft} style={styles.noteText}>Broadcast pada aplikasi lokal ini hanya tampil di perangkat yang digunakan.</Txt></View>
    {ITEMS.map((item) => <Pressable key={item.title} onPress={() => router.push(item.path as Href)}><Card style={styles.item}><View style={styles.icon}><Ionicons name={item.icon} size={20} color={c.text} /></View><View style={styles.copy}><Txt variant="bodySemibold">{item.title}</Txt><Txt variant="caption" color={c.muted}>{item.description}</Txt></View><Ionicons name="chevron-forward" size={17} color={c.muted} /></Card></Pressable>)}
  </AppScreen>;
}
