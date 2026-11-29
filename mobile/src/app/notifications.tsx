import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useAnnouncements } from '@/store/AnnouncementProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

export default function NotificationsScreen() {
  const router = useRouter();
  const { announcements, deleteAnnouncement } = useAnnouncements();
  const { tasks } = useTaskStore();
  const { profile } = useProfileStore();
  const { forStudent } = useSubmissions();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [cleared, setCleared] = useState(false);

  const upcoming = tasks.filter((task) => (!task.targetClass || profile.role !== 'mahasiswa' || task.targetClass === profile.className) && task.status !== 'selesai').map((task) => { if (profile.role !== 'mahasiswa') return task; const submission = forStudent(task.id, profile.id); return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task; }).filter((task) => task.status !== 'selesai').sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 8);
  const visibleAnnouncements = announcements.filter((item) => profile.role !== 'mahasiswa' || !item.targetClass || item.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase());
  const items = useMemo(() => [
    ...upcoming.map((task) => ({ id: `task-${task.id}`, title: task.title, detail: `Deadline ${new Date(task.deadline).toLocaleString('id-ID')}`, icon: 'time-outline' as const, type: 'task' as const, createdAt: task.createdAt })),
    ...visibleAnnouncements.map((item) => ({ id: `ann-${item.id}`, title: item.title, detail: item.body, icon: 'megaphone-outline' as const, type: 'announcement' as const, createdAt: item.createdAt })),
  ], [upcoming, visibleAnnouncements]);

  const clearHistory = () => {
    visibleAnnouncements.forEach((item) => deleteAnnouncement(item.id));
    setCleared(true);
  };

  return (
    <AppScreen
      header={
        <ScreenHeader
          title="Notifikasi"
          subtitle="Deadline dan kabar kelas"
          onBack={() => router.back()}
          right={
            <Pressable accessibilityLabel="Hapus riwayat notifikasi" onPress={clearHistory} style={styles.clearButton}>
              <Ionicons name="trash-outline" size={18} color={c.danger} />
              <Txt variant="tiny" color={c.danger}>Hapus semua</Txt>
            </Pressable>
          }
        />
      }
    >
      {cleared ? (
        <Card style={styles.emptyCard}>
          <Txt variant="body" color={c.muted}>Riwayat notifikasi telah dihapus.</Txt>
        </Card>
      ) : items.length ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {items.map((item) => (
            <Card key={item.id} style={styles.card}>
              <View style={[styles.icon, { backgroundColor: item.type === 'announcement' ? c.primarySoft : c.surfaceAlt }]}>
                <Ionicons name={item.icon} size={18} color={item.type === 'announcement' ? c.primary : c.text} />
              </View>
              <View style={styles.copy}>
                <Txt variant="bodySemibold">{item.title}</Txt>
                <View style={styles.meta}>
                  <Txt variant="tiny" color={item.type === 'announcement' ? c.muted : c.textSoft}>{item.type === 'announcement' ? 'Pengumuman baru' : 'Tugas baru'}</Txt>
                </View>
                <Txt variant="caption" color={c.muted}>{item.detail}</Txt>
              </View>
            </Card>
          ))}
        </ScrollView>
      ) : (
        <Card>
          <Txt variant="body" color={c.muted}>Belum ada notifikasi.</Txt>
        </Card>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', marginBottom: spacing.sm },
  icon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', gap: 4, marginTop: 2 },
  list: { paddingBottom: spacing.xl },
  emptyCard: { paddingVertical: spacing.lg, alignItems: 'center' },
  clearButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
