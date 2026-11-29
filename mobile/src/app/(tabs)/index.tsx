import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { BrandMark } from '@/components/BrandMark';
import { Card } from '@/components/Card';
import { RoleDashboard } from '@/components/RoleDashboard';
import { TaskCard } from '@/components/TaskCard';
import { Txt } from '@/components/Txt';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings } from '@/store/SettingsProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { getColors, radius, spacing } from '@/theme';
import { formatDateLong } from '@/utils/date';
import type { StatusFilter } from '@/types';
import { matchesMajor } from '@/utils/major';

const MAJOR_COLORS: Record<string, { color: string; soft: string }> = {
  'Teknologi Informasi': { color: '#344054', soft: '#EFF1F4' },
  'Sistem Informasi': { color: '#65786A', soft: '#EFF3EF' },
  'Akuntansi': { color: '#7C4A4A', soft: '#F6EFEF' },
  'Manajemen': { color: '#586F87', soft: '#EFF2F5' },
  'Ilmu Hukum': { color: '#705F70', soft: '#F3F0F3' },
  'Pendidikan Bahasa Inggris': { color: '#2F6F6B', soft: '#EDF5F4' },
  'Biologi': { color: '#4A5A8A', soft: '#EFF1F7' },
  'Teknik Sipil': { color: '#68717B', soft: '#F1F2F4' },
  'Teknik Elektro': { color: '#7A5C3E', soft: '#F5F1EC' },
  'Informatika': { color: '#46515D', soft: '#F0F2F4' },
};

const STATUS_CARDS: { label: string; status: StatusFilter; icon: 'time-outline' | 'list-outline' | 'checkmark-circle-outline'; color: string; soft: string }[] = [
  { label: 'Belum dimulai', status: 'belum', icon: 'time-outline', color: '#8A7047', soft: '#F4F0E8' },
  { label: 'Sedang dikerjakan', status: 'proses', icon: 'list-outline', color: '#586F87', soft: '#EFF2F5' },
  { label: 'Selesai', status: 'selesai', icon: 'checkmark-circle-outline', color: '#55715F', soft: '#EEF3EF' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { profile, hydrated } = useProfileStore();
  const { settings } = useSettings();
  const { courses } = useCourseStore();
  const { tasks, setStatus } = useTaskStore();
  const { forStudent } = useSubmissions();

  useEffect(() => {
    if (hydrated && !profile) {
      void router.replace('/login');
    }
  }, [profile, hydrated, router]);

  const c = getColors(settings.readingMode);
  const firstName = profile?.name.trim().split(/\s+/)[0] || 'Mahasiswa';

  const styles = useMemo(() => StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    wordmark: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerButton: { width: 38, height: 38, borderRadius: radius.pill, borderColor: c.border, borderWidth: 1, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
    notificationDot: { position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: radius.pill, backgroundColor: c.danger, borderWidth: 1.5, borderColor: c.surface },
    profileButton: { width: 38, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: c.primaryBorder, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    greeting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.lg },
    greetingCopy: { flex: 1, gap: 3 },
    name: { marginVertical: 1 },
    bookIllustration: { width: 58, height: 58, borderRadius: radius.lg, backgroundColor: c.primarySoft, borderWidth: 1, borderColor: c.primaryBorder, alignItems: 'center', justifyContent: 'center' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm, marginBottom: spacing.md },
    statPressable: { width: '48.5%' },
    statCard: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
    statIcon: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    statCopy: { flex: 1, gap: 1 },
    statNumber: { lineHeight: 29 },
    pressed: { opacity: 0.8 },
    shortcuts: { minHeight: 45, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface, marginBottom: spacing.xl },
    shortcut: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 8, minHeight: 44 },
    shortcutDivider: { width: 1, height: 22, backgroundColor: c.border },
    deadlineHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    taskList: { gap: spacing.sm },
  }), [c]);

  if (profile.role === 'dosen' || profile.role === 'admin') {
    return <AppScreen bottomPadding={0}>
      <RoleDashboard role={profile.role} /></AppScreen>;
  }

  const studentTasks = tasks
    .filter((task) => {
      const matchClass = !task.targetClass || task.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase();
      const matchMajor = !task.targetMajor || task.targetMajor === profile.major;
      return matchClass && matchMajor;
    })
    .map((task) => {
      const submission = forStudent(task.id, profile.id);
      return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
    });
  const openTasks = studentTasks.filter((task) => task.status !== 'selesai');
  const upcoming = [...openTasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 3);

  const openTask = (taskId: string) => {
    setStatus(taskId, 'proses');
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push(`/task/${taskId}`);
  };

  const myCourses = profile.role === 'mahasiswa' ? courses.filter((course) => matchesMajor(course.category, profile.major)) : courses;

  const cards = [
    { label: 'Mata kuliah', value: myCourses.length, icon: 'book-outline' as const, ...MAJOR_COLORS[profile.major] ?? { color: '#344054', soft: '#EFF1F4' }, action: () => router.push('/courses' as Href) },
    ...STATUS_CARDS.map((item) => ({
      label: item.label,
      value: studentTasks.filter((task) => task.status === item.status).length,
      icon: item.icon,
      color: item.color,
      soft: item.soft,
      action: () => router.push({ pathname: '/tasks', params: { status: item.status } }),
    })),
  ];

  return <AppScreen bottomPadding={0}>
    <View style={styles.header}>
      <View style={styles.wordmark}><BrandMark size={34} /><Txt variant="h3">Kuliahku</Txt></View>
      <View style={styles.headerActions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Notifikasi" onPress={() => router.push('/notifications' as Href)} style={styles.headerButton}><Ionicons name="notifications-outline" size={19} color={c.textSoft} />{settings.notifications ? <View style={styles.notificationDot} /> : null}</Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Buka profil" onPress={() => router.push('/(tabs)/profile' as Href)} style={styles.profileButton}><Txt variant="captionMedium" color={c.primary}>{profile.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()}</Txt></Pressable>
      </View>
    </View>

    <View style={styles.greeting}>
      <View style={styles.greetingCopy}>
        <Txt variant="caption" color={c.muted}>{formatDateLong(new Date())}</Txt>
        <Txt variant="h1" style={styles.name}>Halo, {firstName}</Txt>
        <Txt variant="caption" color={c.textSoft} numberOfLines={1}>{profile.major} · Semester {profile.semester}</Txt>
      </View>
      <View style={styles.bookIllustration} accessibilityLabel="Ilustrasi buku kuliah"><Ionicons name="book-outline" size={31} color={c.primary} /></View>
    </View>

    <View style={styles.grid}>
      {cards.map((item) => <Pressable key={item.label} accessibilityRole="button" onPress={item.action} style={({ pressed }) => [styles.statPressable, pressed && styles.pressed]}>
        <Card style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: item.soft }]}><Ionicons name={item.icon} size={19} color={item.color} /></View>
          <View style={styles.statCopy}><Txt variant="caption" color={c.textSoft} numberOfLines={2}>{item.label}</Txt><Txt variant="h2" style={styles.statNumber}>{item.value}</Txt></View>
        </Card>
      </Pressable>)}
    </View>

    <View style={styles.shortcuts}>
      <Pressable accessibilityRole="button" onPress={() => router.push('/schedule' as Href)} style={styles.shortcut}>
        <Ionicons name="calendar-outline" size={17} color={c.primary} /><Txt variant="captionMedium" color={c.textSoft}>Kalender</Txt><Ionicons name="chevron-forward" size={14} color={c.muted} />
      </Pressable>
      <View style={styles.shortcutDivider} />
      <Pressable accessibilityRole="button" onPress={() => router.push('/announcements' as Href)} style={styles.shortcut}>
        <Ionicons name="megaphone-outline" size={17} color={c.primary} /><Txt variant="captionMedium" color={c.textSoft}>Pengumuman</Txt><Ionicons name="chevron-forward" size={14} color={c.muted} />
      </Pressable>
    </View>

    <View style={styles.deadlineHeading}><View><Txt variant="h3">Tugas mendekati deadline</Txt><Txt variant="tiny" color={c.muted}>Yang perlu kamu perhatikan</Txt></View><Pressable onPress={() => router.push('/tasks' as Href)} hitSlop={8}><Txt variant="captionMedium" color={c.primary}>Semua</Txt></Pressable></View>
    <View style={styles.taskList}>{upcoming.map((task) => <TaskCard key={task.id} task={task} onPress={() => openTask(task.id)} />)}{upcoming.length === 0 ? <Card><Txt variant="caption" color={c.muted}>Belum ada deadline aktif.</Txt></Card> : null}</View>
  </AppScreen>;
}
