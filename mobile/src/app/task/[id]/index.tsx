import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';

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
import { COURSES } from '@/data/courses';
import { useCourseStore } from '@/store/CourseProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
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
  urgent: { color: colors.danger, soft: colors.dangerSoft, icon: 'alert-circle' },
  today: { color: colors.textSoft, soft: colors.surfaceAlt, icon: 'time' },
  soon: { color: colors.textSoft, soft: colors.surfaceAlt, icon: 'calendar' },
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
  const { courses } = useCourseStore();
  const { schedules } = useScheduleStore();
  const { profile } = useProfileStore();
  const { forTask, forStudent, submit } = useSubmissions();
  const { showToast } = useToast();
  const [statusVisible, setStatusVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [submissionMode, setSubmissionMode] = useState<'file' | 'url'>('file');
  const [submissionForm, setSubmissionForm] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionFile, setSubmissionFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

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

  const course = courses.find((item) => item.id === task.courseId) ?? COURSES[0];
  const linkedSchedule = schedules.find((item) => item.id === task.labScheduleId);
  const mySubmission = forStudent(task.id, profile.id);
  const taskSubmissions = forTask(task.id);
  const canManage = profile.role === 'dosen' || profile.role === 'admin';
  const effectiveStatus = !canManage && mySubmission
    ? mySubmission.status === 'completed' ? 'selesai' : 'proses'
    : task.status;
  const due = deadlineInfo(task.deadline, effectiveStatus);
  const tone = TONE_META[due.tone];
  const currentIndex = STEPS.findIndex((step) => step.status === effectiveStatus);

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

  const pickSubmissionFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (!result.canceled) {
        const file = result.assets[0];
        if ((file.size ?? 0) > 25 * 1024 * 1024) { showToast('Ukuran maksimal berkas 25 MB.', 'error'); return; }
        setSubmissionFile(file);
      }
    } catch { showToast('Berkas tidak dapat dibuka.', 'error'); }
  };

  const submitAssignment = () => {
    if (submissionMode === 'file') {
      if (!submissionFile) { showToast('Pilih berkas yang akan dikumpulkan.', 'error'); return; }
      submit(task.id, profile, { uri: submissionFile.uri, fileName: submissionFile.name, fileSize: submissionFile.size, mimeType: submissionFile.mimeType });
    } else {
      const url = submissionUrl.trim();
      if (!/^https?:\/\/[^\s]+$/i.test(url)) { showToast('Masukkan tautan http atau https yang valid.', 'error'); return; }
      submit(task.id, profile, { url });
    }
    setSubmissionForm(false); setSubmissionUrl(''); setSubmissionFile(null);
    showToast('Pengumpulan tersimpan pada perangkat ini.', 'success');
  };

  const openSubmission = (url?: string) => {
    if (!url) return;
    void Linking.openURL(url).catch(() => showToast('Berkas tidak dapat dibuka pada perangkat ini.', 'error'));
  };

  return (
    <>
      <AppScreen
        header={
          <ScreenHeader
            title="Detail Tugas"
            subtitle="Informasi lengkap dan aksi CRUD"
            right={canManage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit tugas"
                onPress={() => router.push(`/task/${task.id}/edit`)}
                style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="create-outline" size={19} color={colors.primary} />
              </Pressable>
            ) : undefined}
          />
        }
        bottomPadding={40}
      >
        <View style={styles.badgeRow}>
          <StatusBadge status={effectiveStatus} size="md" />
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
              {course.lecturer} · {course.room} · Semester {course.semesterCode} · {course.credits} SKS
            </Txt>
            <View style={styles.scheduleRow}>
              <Ionicons name="calendar-outline" size={12} color={course.color} />
              <Txt variant="tiny" color={course.color}>
                {course.day}, {course.time}
              </Txt>
            </View>
          </View>
        </Card>

        {linkedSchedule ? <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="calendar-outline" size={17} color={colors.primary} /></View><Txt variant="h3">Pertemuan terkait</Txt></View>
          <Txt variant="bodySemibold">Pertemuan {linkedSchedule.moduleNo}: {linkedSchedule.moduleTitle}</Txt>
          <Txt variant="caption" color={colors.muted}>{linkedSchedule.dayOfWeek} · {linkedSchedule.startTime}–{linkedSchedule.endTime} · {linkedSchedule.room}</Txt>
          <Txt variant="tiny" color={colors.muted}>Kelas {linkedSchedule.targetClass || 'semua kelas'}</Txt>
        </Card> : null}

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
          {due.tone === 'overdue' || due.tone === 'urgent' ? (
            <Badge label={due.tone === 'overdue' ? 'Terlambat' : 'Segera'} color={colors.danger} soft={colors.dangerSoft} icon="alert-circle" />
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

        {(task.attachments?.length ?? 0) > 0 ? <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="attach-outline" size={17} color={colors.primary} /></View><Txt variant="h3">Lampiran pengajar</Txt></View>
          {task.attachments?.map((attachment) => <Pressable key={attachment.id} accessibilityRole="button" onPress={() => openSubmission(attachment.uri)} style={styles.fileRow}><Ionicons name="document-text-outline" size={17} color={colors.primary} /><View style={styles.fileCopy}><Txt variant="captionMedium" numberOfLines={1}>{attachment.name}</Txt><Txt variant="tiny" color={colors.muted}>{attachment.size ? `${(attachment.size / 1024 / 1024).toFixed(1)} MB` : 'Berkas lokal'}</Txt></View><Ionicons name="open-outline" size={16} color={colors.muted} /></Pressable>)}
        </Card> : null}

        {!canManage ? <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="cloud-upload-outline" size={17} color={colors.primary} /></View><View style={styles.sectionTitleWrap}><Txt variant="h3">Pengumpulan</Txt><Txt variant="tiny" color={colors.muted}>Kirim berkas atau tautan pekerjaan.</Txt></View></View>
          {mySubmission && !submissionForm ? <View style={styles.submissionSummary}>
            <View style={styles.fileRow}><Ionicons name={mySubmission.status === 'completed' ? 'checkmark-circle-outline' : 'document-outline'} size={18} color={mySubmission.status === 'completed' ? colors.success : colors.primary} /><View style={styles.fileCopy}><Txt variant="captionMedium" numberOfLines={1}>{mySubmission.fileName ?? mySubmission.url ?? 'Pengumpulan'}</Txt><Txt variant="tiny" color={colors.muted}>{mySubmission.status === 'completed' ? 'Sudah dinilai' : mySubmission.status === 'revision_needed' ? 'Perlu revisi' : 'Menunggu penilaian'} · {formatDateLong(mySubmission.submittedAt)}</Txt></View>{mySubmission.url || mySubmission.uri ? <Pressable accessibilityLabel="Buka berkas pengumpulan" onPress={() => openSubmission(mySubmission.url ?? mySubmission.uri)} style={styles.openFile}><Ionicons name="open-outline" size={17} color={colors.primary} /></Pressable> : null}</View>
            {mySubmission.score ? <View style={styles.scoreLine}><Txt variant="captionMedium" color={colors.primary}>Nilai {mySubmission.score}</Txt></View> : null}
            {mySubmission.feedback ? <View style={styles.feedback}><Txt variant="tiny" color={colors.muted}>Catatan pengajar</Txt><Txt variant="caption" color={colors.textSoft}>{mySubmission.feedback}</Txt></View> : null}
            <Button label={mySubmission.status === 'revision_needed' ? 'Kirim revisi' : 'Ganti pengumpulan'} variant="soft" icon="refresh-outline" size="sm" onPress={() => setSubmissionForm(true)} />
          </View> : <View style={styles.submitForm}>
            <View style={styles.modeRow}><Pressable onPress={() => setSubmissionMode('file')} style={[styles.modeChip,submissionMode==='file'&&styles.modeChipActive]}><Ionicons name="document-outline" size={14} color={submissionMode==='file'?colors.primary:colors.muted}/><Txt variant="tiny" color={submissionMode==='file'?colors.primary:colors.textSoft}>Berkas</Txt></Pressable><Pressable onPress={() => setSubmissionMode('url')} style={[styles.modeChip,submissionMode==='url'&&styles.modeChipActive]}><Ionicons name="link-outline" size={14} color={submissionMode==='url'?colors.primary:colors.muted}/><Txt variant="tiny" color={submissionMode==='url'?colors.primary:colors.textSoft}>Tautan</Txt></Pressable></View>
            {submissionMode === 'file' ? <Pressable onPress={() => void pickSubmissionFile()} style={styles.pickFile}><Ionicons name="attach-outline" size={18} color={colors.primary}/><View style={styles.fileCopy}><Txt variant="captionMedium" numberOfLines={1}>{submissionFile?.name ?? 'Pilih berkas dari perangkat'}</Txt><Txt variant="tiny" color={colors.muted}>{submissionFile?.size ? `${(submissionFile.size/1024/1024).toFixed(1)} MB` : 'PDF, dokumen, gambar, atau arsip · maks. 25 MB'}</Txt></View><Ionicons name="chevron-forward" size={16} color={colors.muted}/></Pressable> : <TextInput value={submissionUrl} onChangeText={setSubmissionUrl} placeholder="https://drive.google.com/..." autoCapitalize="none" keyboardType="url" placeholderTextColor={colors.mutedLight} style={styles.urlInput} />}
            <Button label="Kirim pengumpulan" icon="send-outline" fullWidth onPress={submitAssignment} />
            {mySubmission ? <Button label="Batal" variant="secondary" fullWidth onPress={() => setSubmissionForm(false)} /> : null}
          </View>}
        </Card> : null}

        {canManage ? <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="people-outline" size={17} color={colors.primary}/></View><View style={styles.sectionTitleWrap}><Txt variant="h3">Pengumpulan mahasiswa</Txt><Txt variant="tiny" color={colors.muted}>{taskSubmissions.length} dari {task.targetClass ? `kelas ${task.targetClass}` : 'mahasiswa'} mengumpulkan</Txt></View></View>
          {taskSubmissions.map((item) => <View key={item.id} style={styles.studentSubmission}><View style={styles.fileCopy}><Txt variant="captionMedium">{item.studentName}</Txt><Txt variant="tiny" color={colors.muted}>{item.studentNpm} · {item.status === 'completed' ? `Nilai ${item.score || '—'}` : item.status === 'revision_needed' ? 'Perlu revisi' : 'Menunggu penilaian'}</Txt></View><Pressable accessibilityLabel="Buka hasil pengumpulan" onPress={() => openSubmission(item.url ?? item.uri)} style={styles.openFile}><Ionicons name="open-outline" size={16} color={colors.primary}/></Pressable></View>)}
          {!taskSubmissions.length ? <Txt variant="caption" color={colors.muted}>Belum ada mahasiswa yang mengumpulkan.</Txt> : <Button label="Kelola penilaian" variant="soft" icon="clipboard-outline" size="sm" onPress={() => router.push('/grading')} />}
        </Card> : null}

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
              const active = step.status === effectiveStatus;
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

          {!canManage ? <Button
            label="Ubah Status"
            icon="swap-horizontal-outline"
            onPress={() => setStatusVisible(true)}
            fullWidth
            style={styles.statusButton}
          /> : null}
        </Card>

        {canManage ? <View style={styles.actionRow}>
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
        </View> : null}

        <Txt variant="tiny" color={colors.mutedLight} style={styles.meta}>
          Dibuat {formatDateShort(task.createdAt)} · Diperbarui {relativeUpdated(task.updatedAt)}
        </Txt>
      </AppScreen>

      {!canManage ? <StatusSheet
        visible={statusVisible}
        current={effectiveStatus}
        onClose={() => setStatusVisible(false)}
        onSelect={handleStatus}
      /> : null}

      {canManage ? <ConfirmDialog
        visible={deleteVisible}
        title="Hapus tugas ini?"
        message={`“${task.title}” akan dihapus dari daftar tugas. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Tugas"
        onCancel={() => setDeleteVisible(false)}
        onConfirm={handleDelete}
      /> : null}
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
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 10, backgroundColor: colors.surface },
  fileCopy: { flex: 1, minWidth: 0, gap: 2 },
  submissionSummary: { gap: spacing.sm },
  submitForm: { gap: spacing.sm },
  modeRow: { flexDirection: 'row', gap: spacing.sm },
  modeChip: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  modeChipActive: { borderColor: colors.primaryBorder, backgroundColor: colors.primarySoft },
  pickFile: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, paddingHorizontal: 11, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.primaryBorder, borderRadius: radius.md, backgroundColor: colors.surface },
  urlInput: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, color: colors.text, backgroundColor: colors.surface },
  openFile: { width: 32, height: 32, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  scoreLine: { paddingVertical: spacing.xs },
  feedback: { gap: 4, borderRadius: radius.md, padding: spacing.md, backgroundColor: colors.surfaceAlt },
  studentSubmission: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.border },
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
