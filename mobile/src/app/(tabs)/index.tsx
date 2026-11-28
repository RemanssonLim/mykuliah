import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { SectionHeader } from '@/components/SectionHeader';
import { TaskCard } from '@/components/TaskCard';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { COURSES } from '@/data/courses';
import { PROFILE } from '@/data/profile';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, shadow, spacing } from '@/theme';
import type { TaskStatus } from '@/types';
import { formatDateLong } from '@/utils/date';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface StatItem {
  label: string;
  value: number;
  icon: IconName;
  color: string;
  soft: string;
}

function nextStatus(status: TaskStatus): TaskStatus {
  if (status === 'belum') return 'proses';
  if (status === 'proses') return 'selesai';
  return 'belum';
}

export default function HomeScreen() {
  const router = useRouter();
  const { stats, upcoming, setStatus, tasksForCourse } = useTaskStore();
  const { showToast } = useToast();
  const statItems: StatItem[] = [
    { label: 'Mata kuliah', value: COURSES.length, icon: 'book-outline', color: colors.primary, soft: colors.primarySoft },
    { label: 'Belum dimulai', value: stats.belum, icon: 'time-outline', color: colors.warning, soft: colors.warningSoft },
    { label: 'Sedang dikerjakan', value: stats.proses, icon: 'list-outline', color: colors.info, soft: colors.infoSoft },
    { label: 'Selesai', value: stats.selesai, icon: 'checkmark-circle-outline', color: colors.success, soft: colors.successSoft },
  ];
  const courseProgress = COURSES.map((course) => {
    const courseTasks = tasksForCourse(course.id);
    const done = courseTasks.filter((task) => task.status === 'selesai').length;
    return {
      course,
      done,
      total: courseTasks.length,
      percent: courseTasks.length === 0 ? 0 : Math.round((done / courseTasks.length) * 100),
    };
  }).filter((course) => course.total > 0).slice(0, 4);

  const toggleStatus = (id: string, status: TaskStatus) => {
    const next = nextStatus(status);
    setStatus(id, next);
    void Haptics.selectionAsync();
    showToast(
      next === 'selesai' ? 'Tugas ditandai selesai.' : `Status diubah menjadi ${next}.`,
      next === 'selesai' ? 'success' : 'info',
    );
  };

  return (
    <View style={styles.root}>
      <AppScreen bottomPadding={32}>
        <View style={styles.topbar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Ionicons name="school-outline" size={19} color={colors.white} />
            </View>
            <View>
              <Txt variant="h3" style={styles.brandName}>
                Kuliahku
              </Txt>
              <Txt variant="tiny" color={colors.muted}>
                Study manager
              </Txt>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buka profil"
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.8 }]}
          >
            <Txt variant="bodySemibold" color={colors.primary} style={styles.avatarText}>
              {PROFILE.initials}
            </Txt>
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Txt variant="caption" color={colors.muted}>
            {formatDateLong(new Date())} · Semester {PROFILE.semester}
          </Txt>
          <Txt variant="h1" style={styles.greetingTitle}>
            Halo, {PROFILE.firstName}
          </Txt>
        </View>

        <View style={styles.statsList}>
          {statItems.map((item) => (
            <Card key={item.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: item.soft }]}>
                <Ionicons name={item.icon} size={19} color={item.color} />
              </View>
              <View style={styles.statCopy}>
                <Txt variant="caption" color={colors.muted}>
                  {item.label}
                </Txt>
                <Txt variant="h2" style={styles.statValue}>
                  {item.value}
                </Txt>
              </View>
            </Card>
          ))}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Tugas mendekati deadline"
            action="Semua tugas"
            onAction={() => router.push('/tasks')}
          />
          <View style={styles.taskList}>
            {upcoming.length > 0 ? (
              upcoming.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onPress={() => router.push(`/task/${task.id}`)}
                  onToggleStatus={() => toggleStatus(task.id, task.status)}
                />
              ))
            ) : (
              <Card>
                <EmptyState
                  icon="calendar-outline"
                  title="Tidak ada deadline terdekat"
                  description="Tugas yang akan datang akan tampil di sini setelah diterbitkan."
                />
              </Card>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Progres mata kuliah"
            action="Lihat semua"
            onAction={() => router.push('/tasks')}
          />
          {courseProgress.length === 0 ? (
            <Card>
              <EmptyState
                title="Belum ada progres"
                description="Progres muncul setelah dosen membroadcast tugas."
              />
            </Card>
          ) : (
            <Card style={styles.progressCard}>
              {courseProgress.map((item, index) => (
                <View
                  key={item.course.id}
                  style={[
                    styles.progressItem,
                    index === courseProgress.length - 1 && styles.progressItemLast,
                  ]}
                >
                  <View style={styles.progressHead}>
                    <View style={[styles.courseIcon, { backgroundColor: item.course.softColor }]}>
                      <Ionicons name="book-outline" size={15} color={item.course.color} />
                    </View>
                    <View style={styles.progressCourse}>
                      <Txt variant="bodySemibold" numberOfLines={1}>
                        {item.course.name}
                      </Txt>
                      <Txt variant="tiny" color={colors.muted}>
                        {item.course.short}
                      </Txt>
                    </View>
                    <Txt variant="tiny" color={colors.muted} style={styles.progressCount}>
                      {item.done} dari {item.total} tugas selesai
                    </Txt>
                  </View>
                  <ProgressBar value={item.percent} />
                </View>
              ))}
            </Card>
          )}
        </View>
      </AppScreen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  brandName: {
    letterSpacing: -0.4,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
  },
  greeting: {
    gap: 2,
    marginBottom: spacing.lg,
  },
  greetingTitle: {
    marginTop: 2,
  },
  statsList: {
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statCopy: {
    gap: 1,
  },
  statValue: {
    fontSize: 22,
    lineHeight: 27,
  },
  section: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  taskList: {
    gap: spacing.sm,
  },
  progressCard: {
    gap: spacing.md,
  },
  progressItem: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  progressItemLast: {
    paddingBottom: 0,
    borderBottomWidth: 0,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  courseIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCourse: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  progressCount: {
    flexShrink: 0,
  },
});
