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
import { useToast } from '@/components/ToastProvider';
import { COURSES, getCourse } from '@/data/courses';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, fonts, radius, spacing } from '@/theme';
import type { StatusFilter, TaskStatus } from '@/types';

function nextStatus(status: TaskStatus): TaskStatus {
  if (status === 'belum') return 'proses';
  if (status === 'proses') return 'selesai';
  return 'belum';
}

export default function TasksScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ courseId?: string }>();
  const { tasks, setStatus: updateTaskStatus } = useTaskStore();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatusFilter] = useState<StatusFilter>('semua');
  const [courseId, setCourseId] = useState<string>(params.courseId ?? 'semua');

  useEffect(() => {
    if (params.courseId) setCourseId(params.courseId);
  }, [params.courseId]);

  const baseTasks = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchCourse = courseId === 'semua' || task.courseId === courseId;
      if (!matchCourse) return false;
      if (!keyword) return true;
      const course = getCourse(task.courseId);
      const haystack = `${task.title} ${task.description} ${course.name} ${task.category}`.toLowerCase();
      return haystack.includes(keyword);
    });
  }, [tasks, courseId, search]);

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

  const activeCourse = courseId === 'semua' ? null : getCourse(courseId);

  const toggleStatus = (id: string, current: TaskStatus) => {
    const next = nextStatus(current);
    updateTaskStatus(id, next);
    void Haptics.selectionAsync();
    showToast(
      next === 'selesai' ? 'Tugas ditandai selesai.' : `Status diubah menjadi ${next}.`,
      next === 'selesai' ? 'success' : 'info',
    );
  };

  const resetFilter = () => {
    setSearch('');
    setStatusFilter('semua');
    setCourseId('semua');
  };

  return (
    <View style={styles.root}>
      <AppScreen bottomPadding={24}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Txt variant="h1">Tugas & PR</Txt>
            <Txt variant="caption" color={colors.muted} style={styles.subtitle}>
              Lihat instruksi, pantau status, dan kumpulkan hasil pekerjaan Anda.
            </Txt>
          </View>
          <Button
            label="Tambah Tugas"
            variant="soft"
            size="sm"
            icon="add-outline"
            onPress={() => router.push('/task/new')}
          />
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari tugas, PR, atau jobsheet…"
            placeholderTextColor={colors.mutedLight}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.mutedLight} />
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
                borderColor: colors.primary,
                backgroundColor: colors.primarySoft,
              },
            ]}
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={courseId === 'semua' ? colors.primary : colors.muted}
            />
            <Txt
              variant="tiny"
              color={courseId === 'semua' ? colors.primary : colors.muted}
            >
              Semua Matkul
            </Txt>
          </Pressable>
          {COURSES.map((course) => {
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
                <View style={[styles.courseDot, { backgroundColor: course.color }]} />
                <Txt variant="tiny" color={active ? course.color : colors.muted}>
                  {course.short}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.summaryRow}>
          <Txt variant="caption" color={colors.muted}>
            {filtered.length} tugas ditemukan
            {activeCourse ? ` · ${activeCourse.name}` : ''}
          </Txt>
          {(search || status !== 'semua' || courseId !== 'semua') && (
            <Pressable onPress={resetFilter} hitSlop={8}>
              <Txt variant="captionMedium" color={colors.primary}>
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
                onPress={() => router.push(`/task/${task.id}`)}
                onToggleStatus={() => toggleStatus(task.id, task.status)}
              />
            ))}
          </View>
        )}
      </AppScreen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    marginTop: 3,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    color: colors.text,
    paddingVertical: 0,
  },
  filterWrap: {
    marginBottom: spacing.sm,
  },
  courseFilters: {
    gap: 6,
    paddingBottom: 2,
  },
  courseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  courseDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  taskList: {
    gap: spacing.sm,
  },
});
