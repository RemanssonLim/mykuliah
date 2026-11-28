import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Badge, CategoryBadge, StatusBadge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusSheet } from '@/components/StatusSheet';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { getCourse } from '@/data/courses';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, spacing, statusMeta } from '@/theme';
import type { TaskStatus } from '@/types';
import {
  deadlineInfo,
  formatDateLong,
  formatDateShort,
  formatTime,
  relativeUpdated,
  type DeadlineTone,
} from '@/utils/date';

const TONE_META: Record<DeadlineTone, { color: string; soft: string; icon: ComponentProps<typeof Ionicons>['name'] }> = {
  overdue: { color: colors.danger, soft: colors.dangerSoft, icon: 'alert-circle' },
  today: { color: colors.warning, soft: colors.warningSoft, icon: 'time' },
  soon: { color: colors.primary, soft: colors.primarySoft, icon: 'calendar' },
  normal: { color: colors.muted, soft: colors.surfaceAlt, icon: 'calendar-outline' },
  done: { color: colors.success, soft: colors.successSoft, icon: 'checkmark-circle' },
};

const STEPS: Array<{ status: TaskStatus; label: string; description: string }> = [
  { status: 'belum', label: 'Belum dikerjakan', description: 'Tugas masih menunggu untuk dimulai.' },
  { status: 'proses', label: 'Sedang dikerjakan', description: 'Tugas sedang dalam proses pengerjaan.' },
  { status: 'selesai', label: 'Selesai', description: 'Tugas sudah selesai dikerjakan.' },
];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getTask, setStatus, deleteTask } = useTaskStore();
  const { showToast } = useToast();
  const [statusVisible, setStatusVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const task = getTask(id);

  if (!task) {
    return (
      <AppScreen header={<ScreenHeader title="Detail Tugas" />} bottomPadding={40}>
        <Card>
          <EmptyState
            icon="document-outline"
            title="Tugas tidak ditemukan"
            description="Data tugas mungkin sudah dihapus atau tautannya tidak valid."
            actionLabel="Kembali"
            onAction={() => router.back()}
          />
        </Card>
      </AppScreen>
    );
  }

  const course = getCourse(task.courseId);
  const due = deadlineInfo(task.deadline, task.status);
  const tone = TONE_META[due.tone];
  const currentIndex = STEPS.findIndex((step) => step.status === task.status);

  const handleStatus = (next: TaskStatus) => {
    setStatus(task.id, next);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(`Status diubah menjadi ${statusMeta[next].label.toLowerCase()}.`, 'success');
  };

  const handleDelete = () => {
    deleteTask(task.id);
    setDeleteVisible(false);
    showToast('Tugas berhasil dihapus.', 'success');
    router.back();
  };

  return (
    <>
      <AppScreen
        header={
          <ScreenHeader
            title="Detail Tugas"
            subtitle="Informasi lengkap dan aksi CRUD"
            right={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit tugas"
                onPress={() => router.push(`/task/${task.id}/edit`)}
                style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="create-outline" size={19} color={colors.primary} />
              </Pressable>
            }
          />
        }
        bottomPadding={40}
      >
        <View style={styles.badgeRow}>
          <StatusBadge status={task.status} size="md" />
          <CategoryBadge category={task.category} size="md" />
        </View>

        <Txt variant="h1" style={styles.title}>
          {task.title}
        </Txt>

        <Card style={styles.courseCard}>
          <View style={[styles.courseIcon, { backgroundColor: course.softColor }]}>
            <Txt variant="bodySemibold" color={course.color}>
              {course.short}
            </Txt>
          </View>
          <View style={styles.courseInfo}>
            <Txt variant="bodySemibold">{course.name}</Txt>
            <Txt variant="tiny" color={colors.muted}>
              {course.lecturer} · {course.room}
            </Txt>
            <View style={styles.scheduleRow}>
              <Ionicons name="calendar-outline" size={12} color={course.color} />
              <Txt variant="tiny" color={course.color}>
                {course.day}, {course.time}
              </Txt>
            </View>
          </View>
        </Card>

        <View style={[styles.deadlineCard, { backgroundColor: tone.soft, borderColor: `${tone.color}33` }]}>
          <View style={[styles.deadlineIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name={tone.icon} size={20} color={tone.color} />
          </View>
          <View style={styles.deadlineInfo}>
            <Txt variant="tiny" color={tone.color}>
              Deadline
            </Txt>
            <Txt variant="bodySemibold" color={tone.color}>
              {formatDateLong(task.deadline)} · {formatTime(task.deadline)}
            </Txt>
            <Txt variant="tiny" color={tone.color}>
              {due.label}
            </Txt>
          </View>
          {due.tone === 'overdue' ? (
            <Badge label="Terlambat" color={colors.danger} soft={colors.dangerSoft} icon="alert-circle" />
          ) : null}
        </View>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="document-text-outline" size={17} color={colors.primary} />
            </View>
            <Txt variant="h3">Deskripsi & instruksi</Txt>
          </View>
          <Txt variant="body" color={task.description ? colors.textSoft : colors.muted} style={styles.description}>
            {task.description || 'Belum ada catatan untuk tugas ini.'}
          </Txt>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="git-branch-outline" size={17} color={colors.success} />
            </View>
            <View style={styles.sectionTitleWrap}>
              <Txt variant="h3">Status pengerjaan</Txt>
              <Txt variant="tiny" color={colors.muted}>
                Ketuk tombol di bawah untuk mengganti status.
              </Txt>
            </View>
          </View>

          <View style={styles.timeline}>
            {STEPS.map((step, index) => {
              const meta = statusMeta[step.status];
              const active = step.status === task.status;
              const done = index < currentIndex;
              return (
                <View key={step.status} style={styles.stepRow}>
                  <View style={styles.stepIndicator}>
                    <View
                      style={[
                        styles.stepDot,
                        { borderColor: active || done ? meta.dot : colors.borderStrong },
                        (active || done) && { backgroundColor: meta.dot },
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={11} color={colors.white} />
                      ) : active ? (
                        <View style={styles.activeDot} />
                      ) : null}
                    </View>
                    {index < STEPS.length - 1 ? (
                      <View style={[styles.stepLine, done && { backgroundColor: meta.dot }]} />
                    ) : null}
                  </View>
                  <View style={styles.stepText}>
                    <Txt
                      variant="bodySemibold"
                      color={active ? meta.color : done ? colors.textSoft : colors.muted}
                    >
                      {step.label}
                    </Txt>
                    <Txt variant="tiny" color={colors.muted}>
                      {step.description}
                    </Txt>
                  </View>
                  {active ? (
                    <Badge label="Saat ini" color={meta.color} soft={meta.soft} />
                  ) : null}
                </View>
              );
            })}
          </View>

          <Button
            label="Ubah Status"
            icon="swap-horizontal-outline"
            onPress={() => setStatusVisible(true)}
            fullWidth
            style={styles.statusButton}
          />
        </Card>

        <View style={styles.actionRow}>
          <Button
            label="Edit Tugas"
            variant="secondary"
            icon="create-outline"
            onPress={() => router.push(`/task/${task.id}/edit`)}
            style={styles.actionButton}
          />
          <Button
            label="Hapus"
            variant="danger"
            icon="trash-outline"
            onPress={() => setDeleteVisible(true)}
            style={styles.actionButton}
          />
        </View>

        <Txt variant="tiny" color={colors.mutedLight} style={styles.meta}>
          Dibuat {formatDateShort(task.createdAt)} · Diperbarui {relativeUpdated(task.updatedAt)}
        </Txt>
      </AppScreen>

      <StatusSheet
        visible={statusVisible}
        current={task.status}
        onClose={() => setStatusVisible(false)}
        onSelect={handleStatus}
      />

      <ConfirmDialog
        visible={deleteVisible}
        title="Hapus tugas ini?"
        message={`“${task.title}” akan dihapus dari daftar tugas. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Tugas"
        onCancel={() => setDeleteVisible(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    marginBottom: spacing.lg,
  },
  courseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  courseIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courseInfo: {
    flex: 1,
    gap: 1,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  deadlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  deadlineIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deadlineInfo: {
    flex: 1,
    gap: 1,
  },
  sectionCard: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleWrap: {
    flex: 1,
    gap: 1,
  },
  description: {
    lineHeight: 22,
  },
  timeline: {
    gap: 0,
    marginTop: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    minHeight: 52,
  },
  stepIndicator: {
    width: 22,
    alignItems: 'center',
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  stepLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  stepText: {
    flex: 1,
    paddingBottom: spacing.md,
    gap: 1,
  },
  statusButton: {
    marginTop: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionButton: {
    flex: 1,
  },
  meta: {
    textAlign: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
});
