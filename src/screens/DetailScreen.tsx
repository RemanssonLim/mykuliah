import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, BookOpen, CalendarClock, CheckCircle2, Clock3, ExternalLink,
  FileText, Link2, Send, Users,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { itemService } from '@/services/itemService';
import { authService } from '@/services/authService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppTextarea } from '@/components/AppInput';
import { StatusBadge } from '@/components/StatusBadge';
import { FileDropzone } from '@/components/FileDropzone';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { MAX_FILE_LABEL, TASK_CATEGORY_LABELS } from '@/constants/config';
import { ROUTES } from '@/navigation/routes';
import { deadlineLabel, errorMessage, formatDateTime, formatFileSize } from '@/utils/format';
import type { AuthUser, SubmissionForGrade, Task } from '@/types';

export function DetailScreen() {
  const { id } = useParams();
  const taskId = Number(id);
  const queryClient = useQueryClient();
  const { data: user } = useQuery<AuthUser>({ queryKey: ['me'], queryFn: authService.me, staleTime: Infinity });

  const taskQuery = useQuery<Task>({
    queryKey: ['task', taskId],
    queryFn: () => itemService.task(taskId),
    enabled: Number.isFinite(taskId),
  });
  const gradingQuery = useQuery<SubmissionForGrade[]>({
    queryKey: ['for-grade', taskId],
    queryFn: () => itemService.forGrade(taskId),
    enabled: Boolean(user?.permissions.includes('task.grade')) && Number.isFinite(taskId),
  });

  const [mode, setMode] = useState<'file' | 'url'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<number | null>(null);
  const [timelineReplay, setTimelineReplay] = useState(0);

  const { register: registerUrl, handleSubmit: handleUrlSubmit, formState: { errors: urlErrors }, reset: resetUrl } = useForm<{ url: string }>({
    defaultValues: { url: '' },
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['task', taskId] });
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['for-grade', taskId] });
  };

  const fileMutation = useMutation({
    mutationFn: (picked: File) => itemService.submitFile(taskId, picked),
    onSuccess: () => { toast.success('Berkas berhasil dikumpulkan.'); setFile(null); setReplacing(false); invalidate(); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const urlMutation = useMutation({
    mutationFn: (link: string) => itemService.submitUrl(taskId, link),
    onSuccess: () => { toast.success('Tautan berhasil dikumpulkan.'); resetUrl(); setReplacing(false); invalidate(); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onPickFile = (picked: File | null) => {
    if (!picked) { setFile(null); return; }
    if (picked.size > 25 * 1024 * 1024) { toast.error(`Ukuran maksimal ${MAX_FILE_LABEL}.`); return; }
    setFile(picked);
  };

  const submitFileNow = () => {
    if (!file) { toast.error('Pilih berkas terlebih dahulu.'); return; }
    fileMutation.mutate(file);
  };

  if (taskQuery.isLoading) return <LoadingState rows={4} />;
  if (taskQuery.isError || !taskQuery.data) return <ErrorState message={errorMessage(taskQuery.error)} onRetry={() => void taskQuery.refetch()} />;

  const task = taskQuery.data;
  const due = deadlineLabel(task.deadline);
  const canGrade = Boolean(user?.permissions.includes('task.grade'));
  const canSubmit = Boolean(user?.permissions.includes('task.submit'));
  const isBusy = fileMutation.isPending || urlMutation.isPending;
  const activeSubmission = gradingQuery.data?.find((item) => item.id === selectedSubmission) ?? gradingQuery.data?.[0];

  const submitted = ['submitted', 'revision_needed', 'completed'].includes(task.status);
  const waitingForGrade = task.status === 'submitted' || task.status === 'revision_needed';
  const steps: Array<{ label: string; done: boolean; current: boolean }> = [
    { label: 'Tugas dibuka', done: true, current: false },
    { label: 'Dikerjakan', done: submitted, current: !submitted },
    { label: 'Dikumpulkan', done: submitted, current: false },
    { label: 'Selesai / dinilai', done: task.status === 'completed', current: waitingForGrade },
  ];
  const currentStep = steps.findIndex((step) => step.current);
  const progressPercent = Math.round(
    (steps.filter((step) => step.done).length + (currentStep >= 0 ? 0.5 : 0)) / steps.length * 100,
  );

  return (
    <>
      <div className="page__header detail-header">
        <div className="detail-header__main">
          <Link to={ROUTES.tasks} className="btn btn--ghost btn--sm mb-md"><ArrowLeft size={15} /> Kembali ke daftar</Link>
          <h1 className="page__title detail-header__title" title={task.title}>{task.title}</h1>
          <p className="page__subtitle detail-header__subtitle" title={`${task.courseName} · ${task.semesterCode} · ${TASK_CATEGORY_LABELS[task.category]}`}>
            {task.courseName} · {task.semesterCode} · {TASK_CATEGORY_LABELS[task.category]}
          </p>
        </div>
        <StatusBadge status={task.status} />
      </div>

      <div className="detail-layout">
        <div className="col" style={{ gap: 18 }}>
          <Card>
            <CardHeader title="Instruksi tugas" action={<span className={`badge ${due.overdue ? 'badge--danger' : due.urgent ? 'badge--warning' : 'badge--outline'}`}><Clock3 size={13} /> {due.text}</span>} />
            <CardBody>
              <p className="detail-body">{task.description}</p>
              {task.attachments && task.attachments.length > 0 && (
                <div className="mt-md">
                  <h3 className="small">Jadwal kuliah terkait</h3>
                  {task.attachments.map((attachment) => (
                    <div key={attachment.id} className="file-chip mb-sm">
                      <div className="file-chip__icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><BookOpen size={17} /></div>
                      <div style={{ flex: 1 }}>
                        <div className="bold small">Pertemuan {attachment.moduleNo}: {attachment.moduleTitle}</div>
                        <div className="muted tiny">{attachment.dayOfWeek} · {attachment.startTime?.slice(0, 5)}–{attachment.endTime?.slice(0, 5)} · {attachment.room}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {task.fileAttachments && task.fileAttachments.length > 0 && (
                <div className="mt-md">
                  <h3 className="small">Lampiran dosen</h3>
                  <div className="col" style={{ gap: 8 }}>
                    {task.fileAttachments.map((attachment) => (
                      <div key={attachment.id} className="file-chip">
                        <div className="file-chip__icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><FileText size={17} /></div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="bold small ellipsis">{attachment.fileName}</div>
                          <div className="muted tiny">{formatFileSize(attachment.fileSizeBytes)}</div>
                        </div>
                        <a className="btn btn--ghost btn--sm" href={itemService.taskAttachmentUrl(task.id, attachment.id)}><FileText size={14} /> Unduh</a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {canSubmit && (
            <Card>
              <CardHeader title="Pengumpulan" subtitle="Kirim berkas atau tautan pekerjaan Anda." />
              <CardBody>
                {task.submissionId && task.status !== 'revision_needed' && !replacing ? (
                  <div className="col">
                    <div className="file-chip">
                      <div className="file-chip__icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}><CheckCircle2 size={18} /></div>
                      <div style={{ flex: 1 }}>
                        <div className="bold small">{task.fileName ?? 'Tautan pengumpulan'}</div>
                        <div className="muted tiny">Dikumpulkan {formatDateTime(task.submittedAt)}</div>
                      </div>
                      {task.submissionUrl && <a className="btn btn--ghost btn--sm" href={task.submissionUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Buka</a>}
                      {task.fileName && <a className="btn btn--ghost btn--sm" href={itemService.submissionFileUrl(task.submissionId)}><FileText size={14} /> Unduh</a>}
                    </div>
                    {task.fileExt && <div className="muted tiny">Format: {task.fileExt.toUpperCase()}</div>}
                    <AppButton variant="ghost" size="sm" onClick={() => { setReplacing(true); setMode('file'); }}>Ganti pengumpulan</AppButton>
                  </div>
                ) : (
                  <div className="col">
                    {task.status === 'revision_needed' && <div className="note-box">Dosen meminta revisi. Silakan kirim ulang pekerjaan Anda.</div>}
                    {replacing && <AppButton variant="ghost" size="sm" onClick={() => { setReplacing(false); setFile(null); }}>Batal ganti pengumpulan</AppButton>}
                    <div className="pills" role="group" aria-label="Metode pengumpulan">
                      <button className={`pill ${mode === 'file' ? 'pill--active' : ''}`} onClick={() => setMode('file')}><FileText size={14} /> Kirim berkas</button>
                      <button className={`pill ${mode === 'url' ? 'pill--active' : ''}`} onClick={() => setMode('url')}><Link2 size={14} /> Kirim tautan</button>
                    </div>
                    {mode === 'file' ? (
                      <div className="col">
                        <FileDropzone file={file} onFile={onPickFile} disabled={isBusy} />
                        <AppButton onClick={submitFileNow} loading={fileMutation.isPending} disabled={!file || isBusy} icon={<Send size={16} />}>
                          Kirim / Submit
                        </AppButton>
                      </div>
                    ) : (
                      <form className="col" onSubmit={handleUrlSubmit((values) => urlMutation.mutate(values.url.trim()))}>
                        <AppInput
                          label="URL pengumpulan"
                          placeholder="https://drive.google.com/… atau https://github.com/…"
                          error={urlErrors.url?.message}
                          disabled={isBusy}
                          {...registerUrl('url', {
                            required: 'URL wajib diisi.',
                            validate: (value) => /^https?:\/\/[^\s]+$/i.test(value) || 'Gunakan URL http/https yang valid.',
                          })}
                        />
                        <AppButton type="submit" loading={urlMutation.isPending} disabled={isBusy} icon={<Send size={16} />}>Kirim / Submit</AppButton>
                      </form>
                    )}
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {canGrade && (
            <Card>
              <CardHeader title="Penilaian mahasiswa" action={<span className="badge badge--primary"><Users size={13} /> {gradingQuery.data?.length ?? 0} submit</span>} />
              <CardBody>
                {gradingQuery.isLoading && <LoadingState rows={2} />}
                {gradingQuery.data && gradingQuery.data.length === 0 && <p className="muted small mb-0">Belum ada mahasiswa yang mengumpulkan.</p>}
                {gradingQuery.data && gradingQuery.data.length > 0 && (
                  <div className="col">
                    <div className="table-wrap">
                      <table className="table">
                        <thead><tr><th>Mahasiswa</th><th>Status</th><th>Waktu</th><th>Aksi</th></tr></thead>
                        <tbody>
                          {gradingQuery.data.map((submission) => (
                            <tr key={submission.id}>
                              <td><strong>{submission.studentName}</strong><div className="muted tiny">{submission.nim ?? 'NIM perlu validasi'}</div></td>
                              <td><StatusBadge status={submission.status} /></td>
                              <td className="muted">{formatDateTime(submission.submittedAt)}</td>
                              <td><AppButton variant="ghost" size="sm" onClick={() => setSelectedSubmission(submission.id)}>Nilai</AppButton></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {activeSubmission && <GradeForm key={activeSubmission.id} submission={activeSubmission} onDone={invalidate} />}
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>

        <div className="col" style={{ gap: 18 }}>
          <Card>
            <CardHeader title="Informasi" />
            <CardBody>
              <div className="info-list">
                <div className="info-row"><CalendarClock size={16} /><span className="info-row__label">Deadline</span><span>{formatDateTime(task.deadline)}</span></div>
                <div className="info-row"><BookOpen size={16} /><span className="info-row__label">Mata kuliah</span><span>{task.courseName}</span></div>
                <div className="info-row"><Users size={16} /><span className="info-row__label">Kelas</span><span>{task.targetClass ?? 'Semua kelas'}</span></div>
                {task.score !== null && <div className="info-row"><CheckCircle2 size={16} /><span className="info-row__label">Nilai</span><strong>{task.score}</strong></div>}
              </div>
              {task.score !== null && <div className="score-box mt-md"><div className="muted tiny">Nilai Anda</div><div className="score-box__value">{task.score}</div></div>}
              {task.feedback && <div className="note-box mt-md"><strong>Catatan dosen:</strong><br />{task.feedback}</div>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Alur pengerjaan" />
            <CardBody>
              <div className="timeline__sequence">
                {timelineReplay > 0 && <span className="timeline__pulse" key={`pulse-${timelineReplay}`} aria-hidden />}
                <div className="timeline">
                  {steps.map((step, index) => (
                    <button
                      type="button"
                      className={`timeline__item${step.done ? ' timeline__item--done' : ''}${step.current ? ' timeline__item--current' : ''}`}
                      key={step.label}
                      onClick={() => setTimelineReplay((value) => value + 1)}
                      aria-label={`Ulangi animasi progres: ${index + 1}. ${step.label}`}
                      title="Ulangi animasi progres"
                    >
                      <span className={`timeline__dot ${step.done ? 'timeline__dot--done' : step.current ? 'timeline__dot--current' : ''}`} />
                      <span className="timeline__copy">
                        <span className="timeline__title">{index + 1}. {step.label}</span>
                        <span className="timeline__time">{step.done ? 'Selesai' : step.current ? 'Sedang berjalan' : 'Menunggu'}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div
                  className="timeline__progress"
                  role="progressbar"
                  aria-label="Progres alur pengerjaan"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercent}
                >
                  <span
                    className="timeline__progress-fill"
                    key={`fill-${timelineReplay}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

function GradeForm({ submission, onDone }: { submission: SubmissionForGrade; onDone: () => void }) {
  const [status, setStatus] = useState<'completed' | 'revision_needed'>('completed');
  const [score, setScore] = useState(submission.score ?? '');
  const [feedback, setFeedback] = useState(submission.feedback ?? '');

  const mutation = useMutation({
    mutationFn: () => itemService.grade(submission.id, {
      status,
      score: status === 'completed' && score !== '' ? Number(score) : null,
      feedback: feedback || null,
    }),
    onSuccess: () => { toast.success(status === 'revision_needed' ? 'Permintaan revisi dikirim.' : 'Nilai tersimpan.'); onDone(); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <div className="card" style={{ padding: 16, background: 'var(--surface-alt)' }}>
      <h3 className="small mb-md">Nilai: {submission.studentName}</h3>
      {submission.submissionUrl && <a className="btn btn--ghost btn--sm mb-md" href={submission.submissionUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Buka tautan</a>}
      {submission.fileName && <a className="btn btn--ghost btn--sm mb-md" href={itemService.submissionFileUrl(submission.id)}><FileText size={14} /> Unduh berkas</a>}
      <div className="form-grid">
        <div className="field">
          <label className="field__label" htmlFor="grade-status">Keputusan</label>
          <select id="grade-status" className="select" value={status} onChange={(event) => setStatus(event.target.value as 'completed' | 'revision_needed')}>
            <option value="completed">Selesai / terima</option>
            <option value="revision_needed">Minta revisi</option>
          </select>
        </div>
        <AppInput label="Nilai (0–100)" type="number" min={0} max={100} value={score} onChange={(event) => setScore(event.target.value)} disabled={status === 'revision_needed'} />
      </div>
      <div className="mt-md"><AppTextarea label="Catatan untuk mahasiswa" rows={3} value={feedback} onChange={(event) => setFeedback(event.target.value)} /></div>
      <AppButton className="mt-md" loading={mutation.isPending} onClick={() => mutation.mutate()}>Simpan Penilaian</AppButton>
    </div>
  );
}
