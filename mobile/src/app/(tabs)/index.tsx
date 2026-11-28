import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { BrandMark } from '@/components/BrandMark';
import { Card } from '@/components/Card';
import { RoleDashboard } from '@/components/RoleDashboard';
import { TaskCard } from '@/components/TaskCard';
import { Txt } from '@/components/Txt';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, spacing } from '@/theme';
import { formatDateLong } from '@/utils/date';
import type { StatusFilter } from '@/types';

const STATUS_CARDS: { label: string; status: StatusFilter; icon: 'time-outline' | 'list-outline' | 'checkmark-circle-outline'; color: string; soft: string }[] = [
  { label: 'Belum dimulai', status: 'belum', icon: 'time-outline', color: '#8A7047', soft: '#F4F0E8' },
  { label: 'Sedang dikerjakan', status: 'proses', icon: 'list-outline', color: '#586F87', soft: '#EFF2F5' },
  { label: 'Selesai', status: 'selesai', icon: 'checkmark-circle-outline', color: '#55715F', soft: '#EEF3EF' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useProfileStore();
  const { courses } = useCourseStore();
  const { tasks } = useTaskStore();
  const { forStudent } = useSubmissions();
  const firstName = profile.name.trim().split(/\s+/)[0] || 'Mahasiswa';

  if (profile.role === 'dosen' || profile.role === 'admin') {
    return <AppScreen><RoleDashboard role={profile.role} /></AppScreen>;
  }

  const studentTasks = tasks
    .filter((task) => !task.targetClass || task.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase())
    .map((task) => {
      const submission = forStudent(task.id, profile.id);
      return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
    });
  const openTasks = studentTasks.filter((task) => task.status !== 'selesai');
  const upcoming = [...openTasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 3);
  const cards = [
    { label: 'Mata kuliah', value: courses.length, icon: 'book-outline' as const, color: '#344054', soft: '#EFF1F4', action: () => router.push('/courses' as Href) },
    ...STATUS_CARDS.map((item) => ({
      label: item.label,
      value: studentTasks.filter((task) => task.status === item.status).length,
      icon: item.icon,
      color: item.color,
      soft: item.soft,
      action: () => router.push({ pathname: '/tasks', params: { status: item.status } }),
    })),
  ];

  return <AppScreen>
    <View style={styles.header}>
      <View style={styles.wordmark}><BrandMark size={34} /><Txt variant="h3">Kuliahku</Txt></View>
      <View style={styles.headerActions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Notifikasi" onPress={() => router.push('/notifications' as Href)} style={styles.headerButton}><Ionicons name="notifications-outline" size={19} color={colors.textSoft} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Buka profil" onPress={() => router.push('/(tabs)/profile' as Href)} style={styles.profileButton}><Txt variant="captionMedium" color={colors.primary}>{profile.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()}</Txt></Pressable>
      </View>
    </View>

    <View style={styles.greeting}>
      <View style={styles.greetingCopy}>
        <Txt variant="caption" color={colors.muted}>{formatDateLong(new Date())}</Txt>
        <Txt variant="h1" style={styles.name}>Halo, {firstName}</Txt>
        <Txt variant="caption" color={colors.textSoft} numberOfLines={1}>{profile.major} · Semester {profile.semester}</Txt>
      </View>
      <View style={styles.bookIllustration} accessibilityLabel="Ilustrasi buku kuliah"><Ionicons name="book-outline" size={31} color={colors.primary} /></View>
    </View>

    <View style={styles.grid}>
      {cards.map((item) => <Pressable key={item.label} accessibilityRole="button" onPress={item.action} style={({ pressed }) => [styles.statPressable, pressed && styles.pressed]}>
        <Card style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: item.soft }]}><Ionicons name={item.icon} size={19} color={item.color} /></View>
          <View style={styles.statCopy}><Txt variant="caption" color={colors.textSoft} numberOfLines={2}>{item.label}</Txt><Txt variant="h2" style={styles.statNumber}>{item.value}</Txt></View>
        </Card>
      </Pressable>)}
    </View>

    <View style={styles.shortcuts}>
      <Pressable accessibilityRole="button" onPress={() => router.push('/schedule' as Href)} style={styles.shortcut}>
        <Ionicons name="calendar-outline" size={17} color={colors.primary} /><Txt variant="captionMedium" color={colors.textSoft}>Kalender</Txt><Ionicons name="chevron-forward" size={14} color={colors.muted} />
      </Pressable>
      <View style={styles.shortcutDivider} />
      <Pressable accessibilityRole="button" onPress={() => router.push('/announcements' as Href)} style={styles.shortcut}>
        <Ionicons name="megaphone-outline" size={17} color={colors.primary} /><Txt variant="captionMedium" color={colors.textSoft}>Pengumuman</Txt><Ionicons name="chevron-forward" size={14} color={colors.muted} />
      </Pressable>
    </View>

    <View style={styles.deadlineHeading}><View><Txt variant="h3">Tugas mendekati deadline</Txt><Txt variant="tiny" color={colors.muted}>Yang perlu kamu perhatikan</Txt></View><Pressable onPress={() => router.push('/tasks' as Href)} hitSlop={8}><Txt variant="captionMedium" color={colors.primary}>Semua</Txt></Pressable></View>
    <View style={styles.taskList}>{upcoming.map((task) => <TaskCard key={task.id} task={task} onPress={() => router.push(`/task/${task.id}` as Href)} />)}{upcoming.length === 0 ? <Card><Txt variant="caption" color={colors.muted}>Belum ada deadline aktif.</Txt></Card> : null}</View>
  </AppScreen>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerButton: { width: 38, height: 38, borderRadius: radius.pill, borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  profileButton: { width: 38, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.primaryBorder, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  greeting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.lg },
  greetingCopy: { flex: 1, gap: 3 },
  name: { marginVertical: 1 },
  bookIllustration: { width: 58, height: 58, borderRadius: radius.lg, backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primaryBorder, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm, marginBottom: spacing.md },
  statPressable: { width: '48.5%' },
  statCard: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  statIcon: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  statCopy: { flex: 1, gap: 1 },
  statNumber: { lineHeight: 29 },
  pressed: { opacity: 0.8 },
  shortcuts: { minHeight: 45, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, marginBottom: spacing.xl },
  shortcut: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 8, minHeight: 44 },
  shortcutDivider: { width: 1, height: 22, backgroundColor: colors.border },
  deadlineHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  taskList: { gap: spacing.sm },
});
