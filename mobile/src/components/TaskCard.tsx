import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryBadge, StatusBadge } from '@/components/Badge';
import { Txt } from '@/components/Txt';
import { COURSES } from '@/data/courses';
import { useCourseStore } from '@/store/CourseProvider';
import { colors, radius, shadow, spacing } from '@/theme';
import type { Task } from '@/types';
import { courseIcon } from '@/utils/courseIcon';
import { deadlineInfo, type DeadlineTone } from '@/utils/date';

const TONE_META: Record<DeadlineTone, { color: string; soft: string }> = {
  overdue: { color: colors.danger, soft: colors.dangerSoft },
  urgent: { color: colors.danger, soft: colors.dangerSoft },
  today: { color: colors.textSoft, soft: colors.surfaceAlt },
  soon: { color: colors.textSoft, soft: colors.surfaceAlt },
  normal: { color: colors.muted, soft: colors.surfaceAlt },
  done: { color: colors.success, soft: colors.successSoft },
};

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  compact?: boolean;
}

export function TaskCard({ task, onPress, compact = false }: TaskCardProps) {
  const { courses } = useCourseStore();
  const course = courses.find((item) => item.id === task.courseId) ?? COURSES[0];
  const due = deadlineInfo(task.deadline, task.status);
  const tone = TONE_META[due.tone];
  const done = task.status === 'selesai';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.accent, { backgroundColor: colors.primary }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.main}>
            <Txt
              variant="bodySemibold"
              numberOfLines={2}
              color={done ? colors.muted : colors.text}
              style={done ? styles.doneText : undefined}
            >
              {task.title}
            </Txt>
            <View style={styles.metaRow}>
              <Ionicons name={courseIcon(course)} size={12} color={course.color} />
              <Txt variant="tiny" color={colors.muted} numberOfLines={1} style={styles.courseName}>
                {course.name}
              </Txt>
              {!compact ? <CategoryBadge category={task.category} /> : null}
            </View>
          </View>

          <Ionicons name="chevron-forward" size={16} color={colors.mutedLight} />
        </View>

        <View style={[styles.bottomRow, compact && styles.bottomRowCompact]}>
          <View style={[styles.deadline, { backgroundColor: tone.soft }]}>
            <Ionicons
              name={due.tone === 'overdue' || due.tone === 'urgent' ? 'alert-circle' : 'calendar-outline'}
              size={12}
              color={tone.color}
            />
            <Txt variant="tiny" color={tone.color} numberOfLines={1}>
              {due.label}
            </Txt>
          </View>
          {!compact ? <StatusBadge status={task.status} /> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow,
  },
  cardCompact: {
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.995 }],
  },
  accent: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: spacing.md,
    paddingLeft: 14,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  main: {
    flex: 1,
    gap: 4,
  },
  doneText: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  courseDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  courseName: {
    maxWidth: 150,
  },
  bottomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingLeft: 0,
  },
  bottomRowCompact: {
    justifyContent: 'flex-start',
  },
  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
