import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useCategories } from '@/store/CategoryProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSubmissions, type AssignmentSubmission, type SubmissionStatus } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import { courseIcon } from '@/utils/courseIcon';
import { formatDateTime } from '@/utils/date';

const statusText: Record<SubmissionStatus, string> = { submitted: 'Menunggu penilaian', revision_needed: 'Perlu revisi', completed: 'Selesai / dinilai' };

export default function GradingScreen() {
  const router = useRouter();
  const { categories } = useCategories();
  const { courses } = useCourseStore();
  const { tasks } = useTaskStore();
  const { profiles } = useProfileStore();
  const { submissions, grade } = useSubmissions();
  const { showToast } = useToast();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [category, setCategory] = useState('semua');
  const [courseId, setCourseId] = useState('');
  const [taskId, setTaskId] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [decision, setDecision] = useState<SubmissionStatus>('completed');
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const filteredCourses = courses.filter((course) => category === 'semua' || course.category === category);
  useEffect(() => {
    if (!filteredCourses.some((course) => course.id === courseId)) setCourseId(filteredCourses[0]?.id ?? '');
  }, [category, courses, courseId]);
  const selectedCourse = courses.find((course) => course.id === courseId);
  const courseTasks = useMemo(() => tasks.filter((task) => task.courseId === courseId).sort((a, b) => a.deadline.localeCompare(b.deadline)), [tasks, courseId]);
  const activeTaskId = courseTasks.some((task) => task.id === taskId) ? taskId : courseTasks[0]?.id ?? '';
  const activeTask = tasks.find((task) => task.id === activeTaskId);
  const students = profiles.filter((person) => person.role === 'mahasiswa' && (!activeTask?.targetClass || person.className === activeTask.targetClass));
  const rows = students.map((student) => ({ student, submission: submissions.find((item) => item.taskId === activeTaskId && item.studentId === student.id) }));
  const received = rows.filter((row) => row.submission).length;
  const awaiting = rows.filter((row) => row.submission && row.submission.status !== 'completed').length;

  const openGrade = (submission: AssignmentSubmission) => {
    setEditing(submission.id);
    setDecision(submission.status === 'revision_needed' ? 'revision_needed' : 'completed');
    setScore(submission.score ?? '');
    setFeedback(submission.feedback ?? '');
  };
  const saveGrade = (submission: AssignmentSubmission) => {
    const numericScore = Number(score);
    if (decision === 'completed' && score.trim() && (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100)) { showToast('Nilai harus berada pada rentang 0–100.', 'error'); return; }
    grade(submission.id, decision, decision === 'completed' ? score.trim() : '', feedback.trim());
    setEditing(null);
    showToast(decision === 'revision_needed' ? 'Permintaan revisi tersimpan.' : 'Penilaian tersimpan di perangkat.', 'success');
  };
  const openFile = (url?: string) => { if (url) void Linking.openURL(url).catch(() => showToast('Pengumpulan tidak dapat dibuka.', 'error')); };

  const styles = useMemo(() => StyleSheet.create({
    section: { gap: spacing.sm, marginBottom: spacing.lg },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 4, justifyContent: 'center', paddingHorizontal: 11, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
    courseSummary: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
    summaryIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    summaryCopy: { flex: 1, gap: 2 },
    summaryStats: { alignItems: 'center' },
    taskChoices: { gap: spacing.sm },
    taskChoice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface },
    taskChoiceActive: { borderColor: c.primaryBorder, backgroundColor: c.primarySoft },
    taskChoiceCopy: { flex: 1, gap: 2 },
    reportHead: { marginBottom: spacing.xs },
    studentCard: { gap: spacing.sm, marginBottom: spacing.sm },
    studentHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    studentAvatar: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    studentCopy: { flex: 1, gap: 2 },
    statusPill: { maxWidth: '48%', paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: c.surfaceAlt },
    statusDone: { backgroundColor: c.primarySoft },
    statusRevision: { backgroundColor: c.surfaceAlt },
    submissionFile: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, borderWidth: 1, borderColor: c.primaryBorder, borderRadius: radius.md, backgroundColor: c.surfaceAlt },
    fileName: { flex: 1 },
    note: { gap: 3, borderRadius: radius.md, backgroundColor: c.surfaceAlt, padding: spacing.md },
    gradeForm: { gap: spacing.sm, marginTop: spacing.xs, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: c.border },
    decisions: { flexDirection: 'row', gap: spacing.sm },
    decision: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface },
    decisionActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    field: { gap: 5 },
    input: { minHeight: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, color: c.text, backgroundColor: c.surface, fontSize: 13 },
    feedbackInput: { minHeight: 80, textAlignVertical: 'top' },
    formActions: { flexDirection: 'row', gap: spacing.sm },
    formButton: { flex: 1 },
  }), [c]);

  return <AppScreen header={<ScreenHeader title="Penilaian" subtitle="Pantau pengumpulan dan beri catatan mahasiswa" onBack={() => router.back()} />}>
    <View style={styles.section}>
      <Txt variant="captionMedium" color={c.textSoft}>Program studi</Txt>
      <View style={styles.chips}>
        <Pressable onPress={() => { setCategory('semua'); setTaskId(''); }} style={[styles.chip, category === 'semua' && styles.chipActive]}><Txt variant="tiny" color={category === 'semua' ? c.white : c.textSoft}>Semua</Txt></Pressable>
        {categories.filter((item) => !item.archived).map((item) => <Pressable key={item.id} onPress={() => { setCategory(item.name); setTaskId(''); }} style={[styles.chip, category === item.name && styles.chipActive]}><Txt variant="tiny" color={category === item.name ? c.white : c.textSoft}>{item.name}</Txt></Pressable>)}
      </View>
    </View>

    <View style={styles.section}>
      <Txt variant="captionMedium" color={c.textSoft}>Mata kuliah</Txt>
      <View style={styles.chips}>
        {filteredCourses.map((course) => <Pressable key={course.id} onPress={() => { setCourseId(course.id); setTaskId(''); setEditing(null); }} style={[styles.chip, courseId === course.id && styles.chipActive]}><Ionicons name={courseIcon(course)} size={12} color={courseId === course.id ? c.white : course.color} /><Txt variant="tiny" color={courseId === course.id ? c.white : c.textSoft}>{course.short}</Txt></Pressable>)}
      </View>
    </View>

    {!selectedCourse ? <Card><EmptyState icon="book-outline" title="Belum ada mata kuliah" description="Tambahkan mata kuliah terlebih dahulu untuk menilai tugas." actionLabel="Kelola mata kuliah" onAction={() => router.push('/course-manage')} /></Card> : <>
      <Card style={styles.courseSummary}><View style={[styles.summaryIcon, { backgroundColor: selectedCourse.softColor }]}><Ionicons name={courseIcon(selectedCourse)} size={19} color={selectedCourse.color} /></View><View style={styles.summaryCopy}><Txt variant="bodySemibold">{selectedCourse.name}</Txt><Txt variant="tiny" color={c.muted}>{selectedCourse.category} · Semester {selectedCourse.semesterCode} · {selectedCourse.credits} SKS</Txt></View><View style={styles.summaryStats}><Txt variant="bodySemibold">{courseTasks.length}</Txt><Txt variant="tiny" color={c.muted}>tugas</Txt></View></Card>
      <View style={styles.section}>
        <Txt variant="captionMedium" color={c.textSoft}>Pilih tugas untuk melihat pengumpulan</Txt>
        {courseTasks.length ? <View style={styles.taskChoices}>{courseTasks.map((task, index) => <Pressable key={task.id} onPress={() => { setTaskId(task.id); setEditing(null); }} style={[styles.taskChoice, activeTaskId === task.id && styles.taskChoiceActive]}><View style={styles.taskChoiceCopy}><Txt variant="tiny" color={activeTaskId === task.id ? c.primary : c.muted}>Tugas {index + 1} · {formatDateTime(task.deadline)}</Txt><Txt variant="bodySemibold" numberOfLines={2}>{task.title}</Txt><Txt variant="tiny" color={c.muted}>{task.targetClass ? `Kelas ${task.targetClass}` : 'Semua kelas'}</Txt></View><Ionicons name={activeTaskId === task.id ? 'radio-button-on' : 'radio-button-off'} size={18} color={activeTaskId === task.id ? c.primary : c.mutedLight} /></Pressable>)}</View> : <Card><EmptyState title="Belum ada tugas" description="Broadcast tugas pada mata kuliah ini untuk mulai meninjau pengumpulan." actionLabel="Kelola tugas" onAction={() => router.push('/lecturer')} /></Card>}
      </View>

      {activeTask ? <View style={styles.section}>
        <View style={styles.reportHead}><View><Txt variant="h3">Pengumpulan mahasiswa</Txt><Txt variant="tiny" color={c.muted}>{received} dari {rows.length} mengumpulkan · {awaiting} perlu ditinjau</Txt></View></View>
        {!rows.length ? <Card><EmptyState icon="people-outline" title="Belum ada mahasiswa" description="Tidak ada profil mahasiswa lokal untuk kelas ini." /></Card> : rows.map(({ student, submission }) => <Card key={student.id} style={styles.studentCard}>
          <View style={styles.studentHeader}><View style={styles.studentAvatar}><Txt variant="tiny" color={c.primary}>{student.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()}</Txt></View><View style={styles.studentCopy}><Txt variant="bodySemibold">{student.name}</Txt><Txt variant="tiny" color={c.muted}>{student.npm} · {student.className}</Txt></View><View style={[styles.statusPill, submission?.status === 'completed' && styles.statusDone, submission?.status === 'revision_needed' && styles.statusRevision]}><Txt variant="tiny" color={!submission ? c.muted : submission.status === 'completed' ? c.primary : submission.status === 'revision_needed' ? c.textSoft : c.primary}>{submission ? statusText[submission.status] : 'Belum mengumpulkan'}</Txt></View></View>
          {submission ? <>
            <Txt variant="tiny" color={c.muted}>Dikumpulkan {formatDateTime(submission.submittedAt)}</Txt>
            {submission.url || submission.uri ? <Pressable onPress={() => openFile(submission.url ?? submission.uri)} style={styles.submissionFile}><Ionicons name={submission.url ? 'link-outline' : 'document-text-outline'} size={16} color={c.primary} /><Txt variant="captionMedium" color={c.primary} numberOfLines={1} style={styles.fileName}>{submission.fileName ?? submission.url}</Txt><Ionicons name="open-outline" size={15} color={c.primary} /></Pressable> : null}
            {submission.status === 'completed' && submission.score ? <Txt variant="captionMedium" color={c.primary}>Nilai {submission.score}</Txt> : null}
            {submission.feedback ? <View style={styles.note}><Txt variant="tiny" color={c.muted}>Catatan yang tersimpan</Txt><Txt variant="caption" color={c.textSoft}>{submission.feedback}</Txt></View> : null}
            {editing === submission.id ? <View style={styles.gradeForm}>
              <Txt variant="captionMedium" color={c.textSoft}>Keputusan</Txt>
              <View style={styles.decisions}><Pressable onPress={() => setDecision('completed')} style={[styles.decision, decision === 'completed' && styles.decisionActive]}><Txt variant="tiny" color={decision === 'completed' ? c.primary : c.textSoft}>Selesai / nilai</Txt></Pressable><Pressable onPress={() => setDecision('revision_needed')} style={[styles.decision, decision === 'revision_needed' && styles.decisionActive]}><Txt variant="tiny" color={decision === 'revision_needed' ? c.primary : c.textSoft}>Minta revisi</Txt></Pressable></View>
              {decision === 'completed' ? <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nilai · 0–100</Txt><TextInput value={score} onChangeText={setScore} keyboardType="decimal-pad" placeholder="Tidak wajib" placeholderTextColor={c.mutedLight} style={styles.input} /></View> : null}
              <View style={styles.field}><Txt variant="tiny" color={c.muted}>Catatan untuk mahasiswa</Txt><TextInput value={feedback} onChangeText={setFeedback} multiline textAlignVertical="top" placeholder="Tulis umpan balik atau revisi yang diperlukan" placeholderTextColor={c.mutedLight} style={[styles.input, styles.feedbackInput]} /></View>
              <View style={styles.formActions}><Button label="Batal" variant="secondary" size="sm" onPress={() => setEditing(null)} style={styles.formButton} /><Button label="Simpan" icon="save-outline" size="sm" onPress={() => saveGrade(submission)} style={styles.formButton} /></View>
            </View> : <Button label={submission.status === 'completed' ? 'Ubah penilaian' : 'Beri penilaian'} variant="soft" icon="clipboard-outline" size="sm" onPress={() => openGrade(submission)} />}
          </> : <Txt variant="caption" color={c.muted}>Belum ada pengumpulan dari akun ini.</Txt>}
        </Card>)}
      </View> : null}
    </>}
  </AppScreen>;
}
