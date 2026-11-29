import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BlueCornerGlow } from '@/components/BlueCornerGlow';
import { BrandMark } from '@/components/BrandMark';
import { Card } from '@/components/Card';
import { Txt } from '@/components/Txt';
import { useAnnouncements } from '@/store/AnnouncementProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import { courseIcon } from '@/utils/courseIcon';
import { formatDateLong, formatDateTime } from '@/utils/date';

type Action = { label: string; detail: string; icon: ComponentProps<typeof Ionicons>['name']; path: string };

const TEACHER_ACTIONS: Action[] = [
  { label: 'Broadcast tugas', detail: 'Buat dan kelola tugas', icon: 'megaphone-outline', path: '/lecturer' },
  { label: 'Mata kuliah', detail: 'Kelas yang diampu', icon: 'book-outline', path: '/course-manage' },
  { label: 'Jadwal mengajar', detail: 'Hari, waktu, dan ruang', icon: 'calendar-outline', path: '/schedule-manage' },
  { label: 'Penilaian', detail: 'Nilai dan catatan', icon: 'clipboard-outline', path: '/grading' },
];

const ADMIN_ACTIONS: Action[] = [
  { label: 'Data pengguna', detail: 'Profil yang tersimpan', icon: 'people-outline', path: '/admin-local?section=users' },
  { label: 'Mata kuliah', detail: 'Lihat dan kelola kelas', icon: 'book-outline', path: '/course-manage' },
  { label: 'Pengumuman', detail: 'Informasi kampus', icon: 'megaphone-outline', path: '/announcements' },
  { label: 'Aktivitas', detail: 'Riwayat perubahan lokal', icon: 'time-outline', path: '/admin-local?section=activity' },
];

export function RoleDashboard({ role }: { role: 'dosen' | 'admin' }) {
  const router = useRouter();
  const { profile, profiles } = useProfileStore();
  const { courses } = useCourseStore();
  const { tasks } = useTaskStore();
  const { submissions } = useSubmissions();
  const { announcements } = useAnnouncements();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const isTeacher = role === 'dosen';
  const ownedCourses = isTeacher ? courses.filter((course) => course.lecturer === profile.name) : courses;
  const ownedIds = new Set(ownedCourses.map((course) => course.id));
  const visibleTasks = isTeacher ? tasks.filter((task) => ownedIds.has(task.courseId)) : tasks;
  const visibleTaskIds = new Set(visibleTasks.map((task) => task.id));
  const needsGrading = submissions.filter((item) => visibleTaskIds.has(item.taskId) && item.status !== 'completed').length;
  const initials = profile.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase();
  const metrics = isTeacher
    ? [
      { label: 'Mata kuliah', value: ownedCourses.length, icon: 'book-outline' as const },
      { label: 'Tugas aktif', value: visibleTasks.filter((task) => task.status !== 'selesai').length, icon: 'reader-outline' as const },
      { label: 'Perlu dinilai', value: needsGrading, icon: 'clipboard-outline' as const },
      { label: 'Pengumuman', value: announcements.length, icon: 'megaphone-outline' as const },
    ]
    : [
      { label: 'Pengguna', value: profiles.length, icon: 'people-outline' as const },
      { label: 'Mata kuliah', value: courses.length, icon: 'book-outline' as const },
      { label: 'Tugas', value: tasks.length, icon: 'reader-outline' as const },
      { label: 'Pengumuman', value: announcements.length, icon: 'megaphone-outline' as const },
    ];
  const actions = isTeacher ? TEACHER_ACTIONS : ADMIN_ACTIONS;
  const recentTasks = [...visibleTasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);

  const styles = useMemo(() => StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    wordmark: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    headerActions: { flexDirection: 'row', gap: 8 },
    headerButton: { width: 40, height: 40, borderRadius: radius.pill, borderColor: c.border, borderWidth: 1, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
    avatar: { backgroundColor: c.primarySoft, borderColor: c.primaryBorder },
    hero: { position: 'relative', overflow: 'hidden', gap: 4, paddingVertical: spacing.lg, marginBottom: spacing.md },
    greeting: { marginTop: 3 },
    metrics: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm, marginBottom: spacing.xl },
    metric: { width: '48.5%', minHeight: 91, justifyContent: 'center', gap: 2 },
    metricIcon: { width: 30, height: 30, borderRadius: radius.sm, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
    sectionHeading: { gap: 2, marginBottom: spacing.md },
    actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm, marginBottom: spacing.xl },
    action: { position: 'relative', overflow: 'hidden', width: '48.5%', minHeight: 116, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, backgroundColor: c.surface, padding: spacing.md, justifyContent: 'flex-start', gap: 3 },
    actionIcon: { width: 34, height: 34, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    actionArrow: { position: 'absolute', top: 15, right: 14 },
    pressed: { backgroundColor: c.surfaceAlt },
    section: { marginBottom: spacing.xl },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
    courseMark: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    rowCopy: { flex: 1, minWidth: 0, gap: 3 },
    notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm, backgroundColor: c.primarySoft },
    noticeText: { flex: 1 },
    taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
    taskDot: { width: 7, height: 7, borderRadius: radius.pill, backgroundColor: c.primary },
  }), [c]);

  return <View>
    <View style={styles.header}>
      <View style={styles.wordmark}><BrandMark size={34} /><Txt variant="h3">Kuliahku</Txt></View>
      <View style={styles.headerActions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Notifikasi" onPress={() => router.push('/notifications' as Href)} style={styles.headerButton}><Ionicons name="notifications-outline" size={19} color={c.textSoft} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Buka profil" onPress={() => router.push('/(tabs)/profile' as Href)} style={[styles.headerButton, styles.avatar]}><Txt variant="captionMedium" color={c.primary}>{initials || 'K'}</Txt></Pressable>
      </View>
    </View>

    <Card style={styles.hero}>
      <BlueCornerGlow size={154} />
      <Txt variant="caption" color={c.muted}>{formatDateLong(new Date())} · {isTeacher ? 'Ruang pengajar' : 'Administrasi lokal'}</Txt>
      <Txt variant="h1" style={styles.greeting}>Halo, {profile.name.trim().split(/\s+/)[0] || (isTeacher ? 'Pengajar' : 'Admin')}</Txt>
      <Txt variant="body" color={c.textSoft}>{isTeacher ? 'Ringkasan kelas dan kegiatan mengajar Anda.' : 'Ringkasan data yang dikelola di perangkat ini.'}</Txt>
    </Card>

    <View style={styles.metrics}>
      {metrics.map((metric) => <Card key={metric.label} style={styles.metric}>
        <View style={styles.metricIcon}><Ionicons name={metric.icon} size={17} color={c.primary} /></View>
        <Txt variant="h2">{metric.value}</Txt><Txt variant="tiny" color={c.muted}>{metric.label}</Txt>
      </Card>)}
    </View>

    <View style={styles.sectionHeading}><Txt variant="h3">{isTeacher ? 'Ruang kerja' : 'Pengelolaan'}</Txt><Txt variant="caption" color={c.muted}>{isTeacher ? 'Akses kegiatan mengajar' : 'Data aplikasi lokal'}</Txt></View>
    <View style={styles.actions}>
      {actions.map((action) => <Pressable key={action.label} accessibilityRole="button" onPress={() => router.push(action.path as Href)} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
        <BlueCornerGlow size={88} />
        <View style={styles.actionIcon}><Ionicons name={action.icon} size={20} color={c.primary} /></View>
        <Txt variant="bodySemibold">{action.label}</Txt><Txt variant="tiny" color={c.muted}>{action.detail}</Txt>
        <Ionicons name="arrow-forward" size={15} color={c.muted} style={styles.actionArrow} />
      </Pressable>)}
    </View>

    {isTeacher ? <View style={styles.section}>
      <View style={styles.sectionHeading}><Txt variant="h3">Kelas yang diampu</Txt><Pressable onPress={() => router.push('/course-manage' as Href)}><Txt variant="captionMedium" color={c.primary}>Kelola</Txt></Pressable></View>
      {ownedCourses.slice(0, 4).map((course) => <Card key={course.id} style={styles.row}>
        <View style={[styles.courseMark, { backgroundColor: course.softColor }]}><Ionicons name={courseIcon(course)} size={17} color={course.color} /></View>
        <View style={styles.rowCopy}><Txt variant="bodySemibold">{course.name}</Txt><Txt variant="tiny" color={c.muted}>{course.day} · {course.time} · {course.room}</Txt></View>
      </Card>)}
      {ownedCourses.length === 0 ? <Card><Txt variant="caption" color={c.muted}>Belum ada mata kuliah yang ditautkan ke profil ini.</Txt></Card> : null}
    </View> : <View style={styles.section}>
      <View style={styles.sectionHeading}><Txt variant="h3">Perlu perhatian</Txt><Pressable onPress={() => router.push('/admin-local' as Href)}><Txt variant="captionMedium" color={c.primary}>Buka ringkasan</Txt></Pressable></View>
      <Card style={styles.notice}><Ionicons name="information-circle-outline" size={18} color={c.primary} /><Txt variant="caption" color={c.textSoft} style={styles.noticeText}>Perubahan dan siaran disimpan di perangkat ini.</Txt></Card>
      {announcements.slice(0, 2).map((item) => <Card key={item.id} style={styles.row}><View style={styles.courseMark}><Ionicons name="megaphone-outline" size={17} color={c.primary} /></View><View style={styles.rowCopy}><Txt variant="bodySemibold" numberOfLines={1}>{item.title}</Txt><Txt variant="tiny" color={c.muted}>{formatDateTime(item.createdAt)}</Txt></View></Card>)}
    </View>}

    {recentTasks.length > 0 ? <View style={styles.section}>
      <View style={styles.sectionHeading}><Txt variant="h3">{isTeacher ? 'Tugas terakhir' : 'Perubahan tugas terakhir'}</Txt><Pressable onPress={() => router.push((isTeacher ? '/lecturer' : '/admin-local') as Href)}><Txt variant="captionMedium" color={c.primary}>Lihat semua</Txt></Pressable></View>
      {recentTasks.map((task) => {
        const course = courses.find((item) => item.id === task.courseId);
        return <Card key={task.id} style={styles.taskRow}><View style={styles.taskDot} /><View style={styles.rowCopy}><Txt variant="bodySemibold" numberOfLines={1}>{task.title}</Txt><Txt variant="tiny" color={c.muted}>{course?.name ?? 'Mata kuliah'} · diperbarui {formatDateTime(task.updatedAt)}</Txt></View><Ionicons name="chevron-forward" size={16} color={c.muted} /></Card>;
      })}
    </View> : null}
  </View>;
}
