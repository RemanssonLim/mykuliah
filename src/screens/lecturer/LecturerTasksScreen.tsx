import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  CalendarClock, FileText, Megaphone, Paperclip, Plus, Send, Trash2, X,
} from 'lucide-react';
import { itemService, type TaskInput } from '@/services/itemService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppSelect, AppTextarea } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { MultiFileDropzone } from '@/components/MultiFileDropzone';
import { TASK_CATEGORY_LABELS } from '@/constants/config';
import { errorMessage, formatDateTime, formatFileSize } from '@/utils/format';
import type { Course, Schedule, Task } from '@/types';

const schema = z.object({
  courseId: z.coerce.number().int().positive('Pilih mata kuliah.'),
  labScheduleId: z.string().optional(),
  title: z.string().trim().min(3, 'Minimal 3 karakter.').max(200),
  description: z.string().trim().min(1, 'Instruksi wajib diisi.'),
  category: z.enum(['daily_task', 'homework', 'project', 'jobsheet']),
  targetClass: z.string().trim().max(40).optional(),
  deadline: z.string().min(1, 'Deadline wajib diisi.'),
});
type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  courseId: 0,
  labScheduleId: '',
  title: '',
  description: '',
  category: 'homework',
  targetClass: '',
  deadline: '',
};

export function LecturerTasksScreen() {
  const queryClient = useQueryClient();
  const query = useQuery<Task[]>({ queryKey: ['lecturer-tasks'], queryFn: () => itemService.tasks() });
  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const schedulesQuery = useQuery<Schedule[]>({ queryKey: ['schedules'], queryFn: () => itemService.schedules() });
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [attachments, setAttachments] = useState<File[]>([]);

  const detailQuery = useQuery<Task>({
    queryKey: ['task', editing?.id],
    queryFn: () => itemService.task(editing!.id),
    enabled: Boolean(editing),
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  const watchedCourseId = Number(watch('courseId')) || 0;
  const watchedCategory = watch('category');
  const watchedDeadline = watch('deadline');
  const watchedClass = watch('targetClass');
  const selectedCourse = coursesQuery.data?.find((course) => course.id === watchedCourseId) ?? null;
  const existingAttachments = detailQuery.data?.fileAttachments ?? [];

  const refresh = () => ['lecturer-tasks', 'tasks', 'dashboard'].forEach((key) => void queryClient.invalidateQueries({ queryKey: [key] }));

  const openCreate = () => {
    reset({ ...emptyValues, courseId: coursesQuery.data?.[0]?.id ?? 0 });
    setAttachments([]);
    setEditing(null);
    setCreating(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setCreating(false);
    setAttachments([]);
    reset({
      courseId: task.courseId,
      labScheduleId: task.labScheduleId ? String(task.labScheduleId) : '',
      title: task.title,
      description: task.description,
      category: task.category,
      targetClass: task.targetClass ?? '',
      deadline: new Date(task.deadline).toISOString().slice(0, 16),
    });
  };

  const closeModal = () => {
    setCreating(false);
    setEditing(null);
    setAttachments([]);
  };

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const body: TaskInput = {
        courseId: Number(values.courseId),
        labScheduleId: values.labScheduleId ? Number(values.labScheduleId) : null,
        title: values.title,
        description: values.description,
        category: values.category,
        targetClass: values.targetClass || null,
        deadline: new Date(values.deadline).toISOString(),
      };
      if (editing) await itemService.updateTask(editing.id, body, attachments);
      else await itemService.createTask(body, attachments);
    },
    onSuccess: () => {
      toast.success(editing ? 'Tugas diperbarui.' : 'Tugas berhasil dibroadcast.');
      closeModal();
      refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => itemService.deleteTask(id),
    onSuccess: () => { toast.success('Tugas dihapus.'); setDeleting(null); refresh(); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const deleteAttachmentMutation = useMutation({
    mutationFn: ({ taskId, attachmentId }: { taskId: number; attachmentId: number }) =>
      itemService.deleteTaskAttachment(taskId, attachmentId),
    onSuccess: () => {
      toast.success('Lampiran dihapus.');
      void queryClient.invalidateQueries({ queryKey: ['task', editing?.id] });
      refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  const tasks = query.data ?? [];
  const attachmentCount = tasks.reduce((total, task) => total + Number(task.attachmentCount ?? 0), 0);

  return (
    <>
      <section className="broadcast-hero">
        <div>
          <span className="broadcast-hero__eyebrow"><Megaphone size={13} aria-hidden /> Pengajar</span>
          <h1 className="broadcast-hero__title">Broadcast Tugas</h1>
          <p className="broadcast-hero__lead">Buat tugas, lampiran, dan tenggat untuk kelas yang Anda ampu.</p>
        </div>
        <div className="broadcast-hero__side">
          <div className="broadcast-hero__stat">
            <strong>{tasks.length}</strong>
            <span>Tugas aktif</span>
          </div>
          <div className="broadcast-hero__stat">
            <strong>{attachmentCount}</strong>
            <span>Lampiran</span>
          </div>
          <AppButton icon={<Plus size={16} />} onClick={openCreate}>Buat Tugas</AppButton>
        </div>
      </section>

      <Card>
        <CardHeader title={`Daftar tugas (${tasks.length})`} subtitle="Semua tugas yang pernah Anda broadcast." />
        <CardBody>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Judul</th><th>Mata kuliah</th><th>Jenis</th><th>Deadline</th><th>Kelas</th><th>Lampiran</th><th>Aksi</th></tr></thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td><strong>{task.title}</strong></td>
                    <td>{task.courseName}</td>
                    <td><span className="badge badge--outline">{TASK_CATEGORY_LABELS[task.category]}</span></td>
                    <td className="muted nowrap">{formatDateTime(task.deadline)}</td>
                    <td>{task.targetClass ?? 'Semua'}</td>
                    <td>{task.attachmentCount ? <span className="badge badge--outline"><Paperclip size={12} /> {task.attachmentCount} berkas</span> : <span className="muted tiny">—</span>}</td>
                    <td><div className="table__actions"><AppButton variant="ghost" size="sm" onClick={() => openEdit(task)}>Edit</AppButton><AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(task)} aria-label="Hapus" /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <Modal
        open={creating || Boolean(editing)}
        onClose={closeModal}
        title={editing ? 'Edit tugas' : 'Broadcast tugas baru'}
        subtitle="Lengkapi detail tugas dan lampirkan berkas pendukung. Semua format diterima."
        wide
        footer={<><AppButton variant="ghost" onClick={closeModal}>Batal</AppButton><AppButton type="submit" form="task-form" icon={<Send size={15} />} loading={mutation.isPending}>{editing ? 'Simpan perubahan' : 'Broadcast tugas'}</AppButton></>}
      >
        <form id="task-form" className="broadcast-form" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <div className="broadcast-form__main">
            <section className="broadcast-section">
              <div className="broadcast-section__head">
                <span className="broadcast-section__index">01</span>
                <div><strong>Informasi tugas</strong><small>Judul, mata kuliah, dan tenggat pengumpulan.</small></div>
              </div>
              <div className="form-grid">
                <div className="form-grid__full"><AppInput label="Judul tugas" placeholder="mis. Laporan praktikum modul 3" error={errors.title?.message} {...register('title')} /></div>
                <AppSelect label="Mata kuliah" options={(coursesQuery.data ?? []).map((course) => ({ value: course.id, label: `${course.courseName} · ${course.semesterCode}` }))} error={errors.courseId?.message} {...register('courseId')} />
                <AppSelect label="Jenis" options={Object.entries(TASK_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))} error={errors.category?.message} {...register('category')} />
                <AppSelect label="Jadwal kuliah terkait (opsional)" options={[{ value: '', label: 'Tidak ada' }, ...(schedulesQuery.data ?? []).map((item) => ({ value: item.id, label: `Pertemuan ${item.moduleNo}: ${item.moduleTitle}` }))]} {...register('labScheduleId')} />
                <AppInput label="Target kelas" placeholder="mis. 3TIMA (kosong = semua)" error={errors.targetClass?.message} {...register('targetClass')} />
                <div className="form-grid__full"><AppInput label="Deadline" type="datetime-local" error={errors.deadline?.message} {...register('deadline')} /></div>
              </div>
            </section>

            <section className="broadcast-section">
              <div className="broadcast-section__head">
                <span className="broadcast-section__index">02</span>
                <div><strong>Instruksi pengerjaan</strong><small>Jelaskan langkah, format, dan kriteria penilaian.</small></div>
              </div>
              <AppTextarea label="Instruksi" rows={7} placeholder="Tuliskan instruksi tugas secara jelas…" error={errors.description?.message} {...register('description')} />
            </section>
          </div>

          <aside className="broadcast-form__side">
            <div className="broadcast-summary">
              <div className="broadcast-summary__head"><span className="broadcast-summary__icon"><CalendarClock size={16} /></span><span>Ringkasan</span></div>
              <div className="broadcast-summary__course">
                <span className="muted tiny">Mata kuliah</span>
                <strong>{selectedCourse?.courseName ?? 'Belum dipilih'}</strong>
                {selectedCourse && <small>{selectedCourse.categoryName} · {selectedCourse.credits} SKS · {selectedCourse.semesterCode}</small>}
              </div>
              <div className="broadcast-summary__rows">
                <div><span>Jenis</span><strong>{TASK_CATEGORY_LABELS[watchedCategory] ?? '—'}</strong></div>
                <div><span>Kelas</span><strong>{watchedClass?.trim() || 'Semua kelas'}</strong></div>
                <div><span>Deadline</span><strong>{watchedDeadline ? formatDateTime(new Date(watchedDeadline).toISOString()) : 'Belum diisi'}</strong></div>
              </div>
            </div>

            <section className="broadcast-section broadcast-section--upload">
              <div className="broadcast-section__head">
                <span className="broadcast-section__index">03</span>
                <div><strong>Lampiran</strong><small>Opsional · semua format berkas.</small></div>
              </div>
              <MultiFileDropzone files={attachments} onChange={setAttachments} disabled={mutation.isPending} />
            </section>

            {editing && existingAttachments.length > 0 && (
              <section className="broadcast-section">
                <div className="broadcast-section__head">
                  <span className="broadcast-section__index"><FileText size={13} /></span>
                  <div><strong>Lampiran tersimpan</strong><small>Klik hapus untuk membuang lampiran lama.</small></div>
                </div>
                <ul className="upload-list">
                  {existingAttachments.map((attachment) => (
                    <li key={attachment.id} className="upload-list__item">
                      <span className="upload-list__icon"><FileText size={15} /></span>
                      <span className="upload-list__body">
                        <a className="upload-list__name" href={itemService.taskAttachmentUrl(editing.id, attachment.id)}>{attachment.fileName}</a>
                        <span className="upload-list__meta">{formatFileSize(attachment.fileSizeBytes)} · tersimpan</span>
                      </span>
                      <button
                        type="button"
                        className="upload-list__remove"
                        aria-label={`Hapus ${attachment.fileName}`}
                        disabled={deleteAttachmentMutation.isPending}
                        onClick={() => {
                          if (!window.confirm(`Hapus lampiran "${attachment.fileName}"?`)) return;
                          deleteAttachmentMutation.mutate({ taskId: editing.id, attachmentId: attachment.id });
                        }}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p className="broadcast-note">Mahasiswa dapat mengunduh lampiran dari halaman detail tugas.</p>
          </aside>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} message={`Tugas "${deleting?.title ?? ''}" akan dihapus (soft delete).`} loading={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => deleting && deleteMutation.mutate(deleting.id)} />
    </>
  );
}
