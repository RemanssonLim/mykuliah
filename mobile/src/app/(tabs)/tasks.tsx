import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { FilterChips, type FilterChipItem } from '@/components/FilterChips';
import { TaskCard } from '@/components/TaskCard';
import { Txt } from '@/components/Txt';
import { COURSES } from '@/data/courses';
import { useCourseStore } from '@/store/CourseProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useSettings } from '@/store/SettingsProvider';
import { fonts, getColors, radius, spacing } from '@/theme';
import type { StatusFilter } from '@/types';
import { courseIcon } from '@/utils/courseIcon';

function isStatusFilter(value?: string): value is StatusFilter {
  return value === 'semua' || value === 'belum' || value === 'proses' || value === 'selesai';
}

export default function TasksScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ courseId?: string; status?: string }>();
  const { tasks, setStatus } = useTaskStore();
  const { courses } = useCourseStore();
  const { profile } = useProfileStore();
  const { forStudent } = useSubmissions();
  const [search, setSearch] = useState('');
  const [status, setStatusFilter] = useState<StatusFilter>(isStatusFilter(params.status) ? params.status : 'semua');
  const [courseId, setCourseId] = useState<string>(params.courseId ?? 'semua');
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const openTask = (taskId: string) => {
    setStatus(taskId, 'proses');
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push(`/task/${taskId}`);
  };

  const styles = useMemo(() => StyleSheet.create({
    root: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginTop: spacing.sm,
      marginBottom: spacing.lg,
    },
    headerCopy: { flex: 1, minWidth: 0 },
    subtitle: { marginTop: 3 },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      height: 48,
      backgroundColor: c.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.border,
      paddingHorizontal: spacing.md,
      marginBottom: spacing.md,
    },
    searchInput: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 13.5,
      color: c.text,
      paddingVertical: 0,
    },
    filterWrap: { marginBottom: spacing.sm },
    courseFilters: { gap: 6, paddingBottom: 2 },
    courseChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      height: 30,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surface,
    },
    courseDot: { width: 6, height: 6, borderRadius: radius.pill },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.md,
      marginBottom: spacing.md,
    },
    taskList: { gap: spacing.sm },
    roleActions: { gap: spacing.sm, marginTop: spacing.lg, marginBottom: spacing.xl },
    roleSection: { marginBottom: spacing.md },
    roleTool: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    roleToolCopy: { flex: 1, gap: 3 },
    menuIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
  }), [c]);

  useEffect(() => {
    if (params.courseId) setCourseId(params.courseId);
  }, [params.courseId]);

  useEffect(() => {
    if (isStatusFilter(params.status)) setStatusFilter(params.status);
  }, [params.status]);

  const baseTasks = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (profile.role === 'mahasiswa' && task.targetClass && task.targetClass !== profile.className) return false;
      if (profile.role === 'mahasiswa' && task.targetMajor && task.targetMajor !== profile.major) return false;
      const matchCourse = courseId === 'semua' || task.courseId === courseId;
      if (!matchCourse) return false;
      if (!keyword) return true;
      const course = courses.find((item) => item.id === task.courseId) ?? COURSES[0];
      const haystack = `${task.title} ${task.description} ${course.name} ${task.category}`.toLowerCase();
      return haystack.includes(keyword);
    }).map((task) => {
      if (profile.role !== 'mahasiswa') return task;
      const submission = forStudent(task.id, profile.id);
      if (!submission) return task;
      return { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const };
    });
  }, [tasks, courseId, search, courses, profile, forStudent]);

  const filtered = useMemo(
    () =>
      baseTasks
        .filter((task) => status === 'semua' || task.status === status)
        .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
    [baseTasks, status],
  );

  const counts = useMemo(
    () => ({
      semua: baseTasks.length,
      belum: baseTasks.filter((task) => task.status === 'belum').length,
      proses: baseTasks.filter((task) => task.status === 'proses').length,
      selesai: baseTasks.filter((task) => task.status === 'selesai').length,
    }),
    [baseTasks],
  );

  const filterItems: FilterChipItem<StatusFilter>[] = [
    { key: 'semua', label: 'Semua', count: counts.semua },
    { key: 'belum', label: 'Belum', count: counts.belum },
    { key: 'proses', label: 'Proses', count: counts.proses },
    { key: 'selesai', label: 'Selesai', count: counts.selesai },
  ];

  const activeCourse = courseId === 'semua' ? null : courses.find((item) => item.id === courseId) ?? COURSES[0];

  const resetFilter = () => {
    setSearch('');
    setStatusFilter('semua');
    setCourseId('semua');
  };

  if (profile.role === 'dosen') {
    return <AppScreen>
      <View style={styles.headerCopy}><Txt variant="h1">Pengelolaan tugas</Txt><Txt variant="caption" color={c.muted} style={styles.subtitle}>Kelola broadcast dan penilaian kelas yang Anda ampu.</Txt></View>
      <View style={styles.roleActions}>
        <Button label="Buka broadcast tugas" icon="megaphone-outline" fullWidth onPress={() => router.push('/lecturer')} />
        <Button label="Buka penilaian" variant="soft" icon="clipboard-outline" fullWidth onPress={() => router.push('/grading')} />
      </View>
      <Txt variant="h3" style={styles.roleSection}>Tugas terbaru · {tasks.length}</Txt>
      {filtered.slice(0, 12).map((task) => <TaskCard key={task.id} task={task} onPress={() => openTask(task.id)} />)}
      {tasks.length === 0 ? <Card><EmptyState title="Belum ada tugas" description="Tugas yang dibuat akan muncul di sini." /></Card> : null}
    </AppScreen>;
  }

  if (profile.role === 'admin') {
    const tools = [
      { label: 'Pengguna dan master data', description: 'Data pengguna, kategori, dan aktivitas', icon: 'people-outline' as const, path: '/admin-local' },
      { label: 'Mata kuliah', description: 'Daftar serta pengelolaan kelas', icon: 'book-outline' as const, path: '/course-manage' },
      { label: 'Pengumuman', description: 'Informasi yang tersimpan lokal', icon: 'megaphone-outline' as const, path: '/announcements' },
      { label: 'Jadwal', description: 'Jadwal kelas pada perangkat ini', icon: 'calendar-outline' as const, path: '/schedule-manage' },
    ];
    return <AppScreen>
      <View style={styles.headerCopy}><Txt variant="h1">Data aplikasi</Txt><Txt variant="caption" color={c.muted} style={styles.subtitle}>Kelola data aplikasi yang tersimpan lokal.</Txt></View>
      <View style={styles.roleActions}>{tools.map((tool) => <Pressable key={tool.label} onPress={() => router.push(tool.path as never)}><Card style={styles.roleTool}><View style={styles.menuIcon}><Ionicons name={tool.icon} size={19} color={c.primary} /></View><View style={styles.roleToolCopy}><Txt variant="bodySemibold">{tool.label}</Txt><Txt variant="tiny" color={c.muted}>{tool.description}</Txt></View><Ionicons name="chevron-forward" size={17} color={c.muted} /></Card></Pressable>)}</View>
      <Txt variant="h3" style={styles.roleSection}>Data tugas · {tasks.length}</Txt>
      <View style={styles.taskList}>{tasks.slice(0, 6).map((task) => <TaskCard key={task.id} task={task} onPress={() => openTask(task.id)} />)}</View>
    </AppScreen>;
  }

  return (
    <View style={styles.root}>
      <AppScreen bottomPadding={0}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Txt variant="h1">Tugas & PR</Txt>
            <Txt variant="caption" color={c.muted} style={styles.subtitle}>
              Lihat instruksi, pantau status, dan kumpulkan hasil pekerjaan Anda.
            </Txt>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={c.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari tugas, PR, atau jobsheet…"
            placeholderTextColor={c.mutedLight}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={c.mutedLight} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterWrap}>
          <FilterChips items={filterItems} value={status} onChange={setStatusFilter} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.courseFilters}
        >
          <Pressable
            onPress={() => setCourseId('semua')}
            style={[
              styles.courseChip,
              courseId === 'semua' && {
                borderColor: c.primary,
                backgroundColor: c.primarySoft,
              },
            ]}
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={courseId === 'semua' ? c.primary : c.muted}
            />
            <Txt
              variant="tiny"
              color={courseId === 'semua' ? c.primary : c.muted}
            >
              Semua Matkul
            </Txt>
          </Pressable>
          {courses.map((course) => {
            const active = courseId === course.id;
            return (
              <Pressable
                key={course.id}
                onPress={() => setCourseId(course.id)}
                style={[
                  styles.courseChip,
                  active && {
                    borderColor: course.color,
                    backgroundColor: course.softColor,
                  },
                ]}
              >
                <Ionicons name={courseIcon(course)} size={12} color={active ? course.color : c.muted} />
                <Txt variant="tiny" color={active ? course.color : c.muted}>
                  {course.short}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.summaryRow}>
          <Txt variant="caption" color={c.muted}>
            {filtered.length} tugas ditemukan
            {activeCourse ? ` · ${activeCourse.name}` : ''}
          </Txt>
          {(search || status !== 'semua' || courseId !== 'semua') && (
            <Pressable onPress={resetFilter} hitSlop={8}>
              <Txt variant="captionMedium" color={c.primary}>
                Reset filter
              </Txt>
            </Pressable>
          )}
        </View>

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon="search-outline"
              title="Tidak ada tugas yang cocok"
              description="Coba ubah filter status, mata kuliah, atau kata kunci pencarian."
              actionLabel="Reset filter"
              onAction={resetFilter}
            />
          </Card>
        ) : (
          <View style={styles.taskList}>
            {filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={() => openTask(task.id)}
              />
            ))}
          </View>
        )}
      </AppScreen>
    </View>
  );
}
