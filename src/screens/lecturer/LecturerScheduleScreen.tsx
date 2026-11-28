import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { itemService, type ScheduleInput } from '@/services/itemService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppSelect } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { DAYS } from '@/constants/config';
import { errorMessage, formatTime } from '@/utils/format';
import type { Course, Schedule } from '@/types';

const schema = z.object({
  courseId: z.coerce.number().int().positive('Pilih mata kuliah.'),
  moduleNo: z.coerce.number().int().min(1),
  moduleTitle: z.string().trim().min(2, 'Minimal 2 karakter.').max(180),
  dayOfWeek: z.enum(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format HH:mm'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format HH:mm'),
  room: z.string().trim().min(1, 'Ruangan wajib diisi.').max(100),
  targetClass: z.string().trim().max(40).optional(),
});
type FormValues = z.infer<typeof schema>;

export function LecturerScheduleScreen() {
  const queryClient = useQueryClient();
  const query = useQuery<Schedule[]>({ queryKey: ['lecturer-schedules'], queryFn: () => itemService.schedules() });
  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Schedule | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { courseId: 0, moduleNo: 1, moduleTitle: '', dayOfWeek: 'Senin', startTime: '08:00', endTime: '09:40', room: '', targetClass: '' },
  });

  const refresh = () => ['lecturer-schedules', 'schedules', 'dashboard'].forEach((key) => void queryClient.invalidateQueries({ queryKey: [key] }));
  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (values.endTime <= values.startTime) throw new Error('Jam selesai harus setelah jam mulai.');
      const body: ScheduleInput = {
        courseId: Number(values.courseId),
        moduleNo: Number(values.moduleNo),
        moduleTitle: values.moduleTitle,
        dayOfWeek: values.dayOfWeek,
        startTime: values.startTime,
        endTime: values.endTime,
        room: values.room,
        targetClass: values.targetClass || null,
      };
      if (editing) await itemService.updateSchedule(editing.id, body); else await itemService.createSchedule(body);
    },
    onSuccess: () => { toast.success('Jadwal tersimpan.'); setEditing(null); setCreating(false); refresh(); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => itemService.deleteSchedule(id),
    onSuccess: () => { toast.success('Jadwal dihapus.'); setDeleting(null); refresh(); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <>
      <div className="page__header">
        <div><h1 className="page__title">Kelola Jadwal Kuliah</h1><p className="page__subtitle">Atur pertemuan, hari, waktu, dan ruang kelas.</p></div>
        <AppButton icon={<Plus size={16} />} onClick={() => { reset({ courseId: coursesQuery.data?.[0]?.id ?? 0, moduleNo: 1, moduleTitle: '', dayOfWeek: 'Senin', startTime: '08:00', endTime: '09:40', room: '', targetClass: '' }); setCreating(true); }}>Tambah Jadwal</AppButton>
      </div>

      <Card>
        <CardHeader title={`Daftar jadwal (${query.data?.length ?? 0})`} />
        <CardBody>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Pertemuan</th><th>Mata kuliah</th><th>Hari</th><th>Jam</th><th>Ruang</th><th>Kelas</th><th>Aksi</th></tr></thead>
              <tbody>
                {query.data?.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.moduleTitle}</strong><div className="muted tiny">Pertemuan {item.moduleNo}</div></td>
                    <td>{item.courseName}</td><td>{item.dayOfWeek}</td>
                    <td className="nowrap">{formatTime(item.startTime)}–{formatTime(item.endTime)}</td>
                    <td>{item.room}</td><td>{item.targetClass ?? 'Semua'}</td>
                    <td><div className="table__actions"><AppButton variant="ghost" size="sm" onClick={() => { setEditing(item); reset({ courseId: item.courseId, moduleNo: item.moduleNo, moduleTitle: item.moduleTitle, dayOfWeek: item.dayOfWeek, startTime: item.startTime.slice(0, 5), endTime: item.endTime.slice(0, 5), room: item.room, targetClass: item.targetClass ?? '' }); }}>Edit</AppButton><AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(item)} aria-label="Hapus" /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <Modal
        open={creating || Boolean(editing)}
        onClose={() => { setCreating(false); setEditing(null); }}
        title={editing ? 'Edit jadwal' : 'Tambah jadwal'}
        footer={<><AppButton variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Batal</AppButton><AppButton type="submit" form="schedule-form" loading={mutation.isPending}>Simpan</AppButton></>}
      >
        <form id="schedule-form" className="form-grid" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <AppSelect label="Mata kuliah" options={(coursesQuery.data ?? []).map((course) => ({ value: course.id, label: course.courseName }))} error={errors.courseId?.message} {...register('courseId')} />
          <AppInput label="Nomor pertemuan" type="number" min={1} error={errors.moduleNo?.message} {...register('moduleNo')} />
          <div style={{ gridColumn: '1 / -1' }}><AppInput label="Judul pertemuan" error={errors.moduleTitle?.message} {...register('moduleTitle')} /></div>
          <AppSelect label="Hari" options={DAYS.map((day) => ({ value: day, label: day }))} error={errors.dayOfWeek?.message} {...register('dayOfWeek')} />
          <AppInput label="Target kelas" placeholder="mis. 3TIMA" error={errors.targetClass?.message} {...register('targetClass')} />
          <AppInput label="Jam mulai" type="time" error={errors.startTime?.message} {...register('startTime')} />
          <AppInput label="Jam selesai" type="time" error={errors.endTime?.message} {...register('endTime')} />
          <div style={{ gridColumn: '1 / -1' }}><AppInput label="Ruang kelas" placeholder="mis. R-204" error={errors.room?.message} {...register('room')} /></div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} message={`Pertemuan ${deleting?.moduleNo ?? ''} akan dihapus.`} loading={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => deleting && deleteMutation.mutate(deleting.id)} />
    </>
  );
}
