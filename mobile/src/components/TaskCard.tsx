import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryBadge, StatusBadge } from '@/components/Badge';
import { Txt } from '@/components/Txt';
import { getCourse } from '@/data/courses';
import { colors, radius, shadow, spacing, statusMeta } from '@/theme';
import type { Task } from '@/types';
import { deadlineInfo, type DeadlineTone } from '@/utils/date';

const TONE_META: Record<DeadlineTone, { color: string; soft: string }> = {
  overdue: { color: colors.danger, soft: colors.dangerSoft },
  today: { color: colors.warning, soft: colors.warningSoft },
  soon: { color: colors.primary, soft: colors.primarySoft },
  normal: { color: colors.muted, soft: colors.surfaceAlt },
  done: { color: colors.success, soft: colors.successSoft },
};

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onToggleStatus?: () => void;
  compact?: boolean;
}

export function TaskCard({ task, onPress, onToggleStatus, compact = false }: TaskCardProps) {
  const course = getCourse(task.courseId);
  const due = deadlineInfo(task.deadline, task.status);
  const tone = TONE_META[due.tone];
  const status = statusMeta[task.status];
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
      <View style={[styles.accent, { backgroundColor: course.color }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              done ? 'Tandai belum selesai' : 'Tandai selesai'
            }
            hitSlop={10}
            onPress={(event) => {
              event.stopPropagation();
              onToggleStatus?.();
            }}
            style={[
              styles.check,
              {
                borderColor: done ? status.dot : colors.borderStrong,
                backgroundColor: done ? status.dot : colors.surface,
              },
            ]}
          >
            {done ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
            {task.status === 'proses' ? (
              <View style={[styles.progressDot, { backgroundColor: status.dot }]} />
            ) : null}
          </Pressable>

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
              <View style={[styles.courseDot, { backgroundColor: course.color }]} />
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
              name={due.tone === 'overdue' ? 'alert-circle' : 'calendar-outline'}
              size={12}
              color={tone.color}
            />
            <Txt variant="tiny" color={tone.color}>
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
    gap: spacing.md,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingLeft: 34,
  },
  bottomRowCompact: {
    justifyContent: 'flex-start',
  },
  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
