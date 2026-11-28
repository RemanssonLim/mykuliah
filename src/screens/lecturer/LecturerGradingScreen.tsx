import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ClipboardCheck, ExternalLink, FileText } from 'lucide-react';
import { itemService } from '@/services/itemService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppTextarea, AppSelect } from '@/components/AppInput';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { errorMessage, formatDateTime } from '@/utils/format';
import type { Course, CourseReadiness, ReadinessStatus, SubmissionForGrade } from '@/types';

const READINESS_STATUS: Record<ReadinessStatus, { label: string; tone: string }> = {
  not_assigned: { label: '—', tone: '' },
  not_started: { label: 'Belum', tone: 'badge--outline' },
  in_progress: { label: 'Dikerjakan', tone: 'badge--info' },
  submitted: { label: 'Terkumpul', tone: 'badge--primary' },
  revision_needed: { label: 'Perlu revisi', tone: 'badge--warning' },
  completed: { label: 'Dinilai', tone: 'badge--success' },
};

const COLLECTED_STATUSES = new Set<ReadinessStatus>(['submitted', 'revision_needed', 'completed']);

export function LecturerGradingScreen() {
  const queryClient = useQueryClient();
  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [courseId, setCourseId] = useState<number | null>(null);
  const [taskId, setTaskId] = useState<number | null>(null);

  useEffect(() => {
    const courses = coursesQuery.data;
    if (!courses) return;
    const categoryIds = new Set(courses.map((course) => course.categoryId));
    setCategoryId((current) => current !== null && categoryIds.has(current)
      ? current
      : courses[0]?.categoryId ?? null);
  }, [coursesQuery.data]);

  const courseCategories = Array.from(new Map((coursesQuery.data ?? []).map((course) => [
    course.categoryId,
    { id: course.categoryId, name: course.categoryName },
  ])).values()).sort((left, right) => left.name.localeCompare(right.name));
  const coursesInCategory = (coursesQuery.data ?? []).filter((course) => course.categoryId === categoryId);
  const selectedCourse = coursesInCategory.find((course) => course.id === courseId);

  useEffect(() => {
    if (categoryId === null) return;
    setCourseId((current) => current !== null && coursesInCategory.some((course) => course.id === current)
      ? current
      : coursesInCategory[0]?.id ?? null);
  }, [categoryId, coursesQuery.data]);

  const readinessQuery = useQuery<CourseReadiness>({
    queryKey: ['course-readiness', courseId],
    queryFn: () => itemService.courseReadiness(courseId ?? 0),
    enabled: courseId !== null,
  });
  const submissionQuery = useQuery<SubmissionForGrade[]>({
    queryKey: ['for-grade', taskId],
    queryFn: () => itemService.forGrade(taskId ?? undefined),
    enabled: taskId !== null,
  });

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<'completed' | 'revision_needed'>('completed');
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!readinessQuery.data) return;
    const trackedTaskIds = new Set(readinessQuery.data.tasks.map((task) => task.id));
    setTaskId((current) => current !== null && trackedTaskIds.has(current)
      ? current
      : readinessQuery.data.tasks[0]?.id ?? null);
    setSelectedId(null);
  }, [courseId, readinessQuery.data]);

  const mutation = useMutation({
    mutationFn: () => itemService.grade(selectedId!, {
      status,
      score: status === 'completed' && score !== '' ? Number(score) : null,
      feedback: feedback || null,
    }),
    onSuccess: () => {
      toast.success(status === 'revision_needed' ? 'Permintaan revisi dikirim.' : 'Nilai tersimpan.');
      setSelectedId(null);
      void queryClient.invalidateQueries({ queryKey: ['for-grade', taskId] });
      void queryClient.invalidateQueries({ queryKey: ['course-readiness', courseId] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (coursesQuery.isLoading) return <LoadingState rows={3} />;
  if (coursesQuery.isError) return <ErrorState message={errorMessage(coursesQuery.error)} onRetry={() => void coursesQuery.refetch()} />;

  const submissions = (submissionQuery.data ?? []).filter((item) => item.taskId === taskId);
  const selected = submissions.find((item) => item.id === selectedId);
  return (
    <>
      <div className="page__header grading-page__header">
        <div>
          <h1 className="page__title">Penilaian</h1>
          <p className="page__subtitle">Pilih jurusan dan mata kuliah untuk melacak progres serta pengumpulan mahasiswa.</p>
        </div>
        <div className="grading-filters">
          <AppSelect
            aria-label="Pilih jurusan"
            value={categoryId ?? ''}
            onChange={(event) => {
              setCategoryId(event.target.value ? Number(event.target.value) : null);
              setCourseId(null);
              setTaskId(null);
              setSelectedId(null);
            }}
            options={[
              { value: '', label: 'Pilih jurusan' },
              ...courseCategories.map((category) => ({
                value: category.id,
                label: category.name,
              })),
            ]}
          />
          <AppSelect
            aria-label="Pilih mata kuliah"
            value={courseId ?? ''}
            disabled={coursesInCategory.length === 0}
            onChange={(event) => {
              setCourseId(event.target.value ? Number(event.target.value) : null);
              setTaskId(null);
              setSelectedId(null);
            }}
            options={[
              { value: '', label: 'Pilih mata kuliah' },
              ...coursesInCategory.map((course) => ({
                value: course.id,
                label: `${course.courseName} · ${course.semesterCode}`,
              })),
            ]}
          />
        </div>
      </div>

      <Card className="mb-lg">
        <CardHeader
          title="Tracking tugas"
          subtitle={selectedCourse ? `Mahasiswa aktif jurusan ${selectedCourse.categoryName}` : 'Pilih mata kuliah untuk melihat kesiapan tugas.'}
        />
        <CardBody>
          {courseId === null && <EmptyState title="Belum ada mata kuliah" description="Tambahkan mata kuliah untuk melihat kesiapan pengumpulan mahasiswa." />}
          {courseId !== null && readinessQuery.isLoading && <LoadingState rows={3} />}
          {readinessQuery.isError && <ErrorState message={errorMessage(readinessQuery.error)} onRetry={() => void readinessQuery.refetch()} />}
          {readinessQuery.data && (
            <CourseReadinessReport
              data={readinessQuery.data}
              selectedTaskId={taskId}
              submissions={submissions}
              submissionsLoading={submissionQuery.isLoading}
              submissionsError={submissionQuery.isError ? errorMessage(submissionQuery.error) : null}
              onRetrySubmissions={() => void submissionQuery.refetch()}
              onSelectTask={(id) => { setTaskId(id); setSelectedId(null); }}
              onGrade={(submission) => {
                setSelectedId(submission.id);
                setStatus(submission.status === 'revision_needed' ? 'revision_needed' : 'completed');
                setScore(submission.score ?? '');
                setFeedback(submission.feedback ?? '');
              }}
            />
          )}
        </CardBody>
      </Card>

      {selected && (
        <Card className="mt-lg">
          <CardHeader title={`Penilaian · ${selected.studentName}`} action={<StatusBadge status={selected.status} />} />
          <CardBody>
            <div className="note-box mb-md"><ClipboardCheck size={15} /> {selected.taskTitle}</div>
            <div className="form-grid">
              <AppSelect label="Keputusan" value={status} onChange={(event) => setStatus(event.target.value as 'completed' | 'revision_needed')} options={[{ value: 'completed', label: 'Selesai / terima' }, { value: 'revision_needed', label: 'Minta revisi' }]} />
              <AppInput label="Nilai (0–100)" type="number" min={0} max={100} value={score} onChange={(event) => setScore(event.target.value)} disabled={status === 'revision_needed'} />
              <div style={{ gridColumn: '1 / -1' }}><AppTextarea label="Catatan untuk mahasiswa" rows={3} value={feedback} onChange={(event) => setFeedback(event.target.value)} /></div>
            </div>
            <div className="row gap-sm mt-md">
              <AppButton loading={mutation.isPending} onClick={() => mutation.mutate()}>Simpan Penilaian</AppButton>
              <AppButton variant="ghost" onClick={() => setSelectedId(null)}>Batal</AppButton>
            </div>
          </CardBody>
        </Card>
      )}
    </>
  );
}

function CourseReadinessReport({
  data,
  selectedTaskId,
  submissions,
  submissionsLoading,
  submissionsError,
  onRetrySubmissions,
  onSelectTask,
  onGrade,
}: {
  data: CourseReadiness;
  selectedTaskId: number | null;
  submissions: SubmissionForGrade[];
  submissionsLoading: boolean;
  submissionsError: string | null;
  onRetrySubmissions: () => void;
  onSelectTask: (taskId: number) => void;
  onGrade: (submission: SubmissionForGrade) => void;
}) {
  const taskSummary = data.tasks.map((task) => {
    const students = data.students.map((student) => {
      const entry = student.tasks.find((item) => item.taskId === task.id);
      return { student, entry, status: entry?.status ?? 'not_assigned' as ReadinessStatus };
    });
    const assigned = students.filter(({ status }) => status !== 'not_assigned');
    const collected = assigned.filter(({ status }) => COLLECTED_STATUSES.has(status)).length;
    return { task, students, assigned: assigned.length, collected };
  });
  const totalAssignments = taskSummary.reduce((total, task) => total + task.assigned, 0);
  const totalCollected = taskSummary.reduce((total, task) => total + task.collected, 0);
  const selectedSummary = taskSummary.find(({ task }) => task.id === selectedTaskId);
  const submissionByStudent = new Map(submissions.map((submission) => [submission.studentId, submission]));

  if (data.tasks.length === 0) {
    return <EmptyState title="Belum ada tugas" description="Tugas yang dibuat untuk mata kuliah ini akan muncul di sini." />;
  }
  if (data.students.length === 0) {
    return <EmptyState title="Belum ada mahasiswa aktif" description={`Belum ada mahasiswa aktif pada jurusan ${data.course.categoryName}.`} />;
  }

  return (
    <>
      <div className="readiness-summary">
        <div className="readiness-summary__item">
          <strong>{data.students.length}</strong><span>Mahasiswa</span>
        </div>
        <div className="readiness-summary__item">
          <strong>{data.tasks.length}{data.totalTaskCount > data.tasks.length ? ` dari ${data.totalTaskCount}` : ''}</strong>
          <span>Tugas dipantau</span>
        </div>
        <div className="readiness-summary__item">
          <strong>{totalCollected} / {totalAssignments}</strong><span>Total pengumpulan</span>
        </div>
      </div>
      {data.totalTaskCount > data.tasks.length && (
        <p className="muted tiny mb-md">Menampilkan lima tugas pertama sesuai urutan pembuatan.</p>
      )}
      <div className="readiness-task-list" role="group" aria-label="Pilih tugas untuk dilacak">
        {taskSummary.map(({ task, assigned, collected }, index) => (
          <button
            type="button"
            className={`readiness-task-option${task.id === selectedTaskId ? ' is-active' : ''}`}
            key={task.id}
            aria-pressed={task.id === selectedTaskId}
            onClick={() => onSelectTask(task.id)}
          >
            <span className="readiness-task-option__main">
              <span className="readiness-task__number">Tugas {index + 1}</span>
              <strong>{task.title}</strong>
              <small>{task.targetClass ? `Kelas ${task.targetClass}` : 'Semua kelas'}</small>
            </span>
            <span className="readiness-task-option__progress">
              <strong>{collected}<small>/{assigned}</small></strong>
              <span>terkumpul</span>
            </span>
          </button>
        ))}
      </div>

      {selectedSummary && (
        <section className="readiness-roster" aria-labelledby="readiness-roster-title">
          <div className="readiness-roster__header">
            <div>
              <h3 id="readiness-roster-title">Progres mahasiswa</h3>
              <p>{selectedSummary.task.title} · {selectedSummary.collected} dari {selectedSummary.assigned} mengumpulkan</p>
            </div>
            <span className="badge badge--outline">
              {selectedSummary.task.targetClass ? `Kelas ${selectedSummary.task.targetClass}` : 'Semua kelas'}
            </span>
          </div>
          {submissionsError && <ErrorState message={submissionsError} onRetry={onRetrySubmissions} />}
          <div className="readiness-roster__list">
            {selectedSummary.students.map(({ student, entry, status }) => {
              const submission = submissionByStudent.get(student.id);
              const submittedAt = entry?.submittedAt && COLLECTED_STATUSES.has(status)
                ? formatDateTime(entry.submittedAt)
                : null;
              const statusLabel = status === 'not_assigned'
                ? 'Tidak ditugaskan'
                : status === 'not_started'
                  ? 'Belum mengumpulkan'
                  : READINESS_STATUS[status].label;
              return (
                <div className="readiness-student" key={student.id}>
                  <span className="readiness-student__identity">
                    <strong>{student.fullName}</strong>
                    <small>{student.nimOrNidn ?? 'NIM belum diisi'} · {student.className ?? 'Kelas belum diisi'}</small>
                  </span>
                  <span className="readiness-student__status">
                    <span className={`badge ${READINESS_STATUS[status].tone}`}>{statusLabel}</span>
                    {submittedAt && <small>{submittedAt}</small>}
                  </span>
                  {submission && (
                    <span className="readiness-student__actions">
                      {submission.submissionUrl && (
                        <a className="btn btn--ghost btn--sm" href={submission.submissionUrl} target="_blank" rel="noreferrer" aria-label={`Buka tautan ${student.fullName}`}>
                          <ExternalLink size={14} />
                        </a>
                      )}
                      {submission.fileName && (
                        <a className="btn btn--ghost btn--sm" href={itemService.submissionFileUrl(submission.id)} aria-label={`Unduh berkas ${student.fullName}`}>
                          <FileText size={14} />
                        </a>
                      )}
                      <AppButton variant="soft" size="sm" onClick={() => onGrade(submission)}>Nilai</AppButton>
                    </span>
                  )}
                  {!submission && submissionsLoading && <span className="muted tiny">Memuat pengumpulan…</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
