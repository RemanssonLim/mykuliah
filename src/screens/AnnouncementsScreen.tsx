import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import { itemService } from '@/services/itemService';
import { authService } from '@/services/authService';
import { Card, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppTextarea, AppSelect } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { errorMessage, formatDateTime } from '@/utils/format';
import type { Announcement, AuthUser, Course } from '@/types';

const schema = z.object({
  title: z.string().trim().min(3, 'Minimal 3 karakter.').max(200),
  message: z.string().trim().min(1, 'Pesan wajib diisi.'),
  courseId: z.string().optional(),
  targetClass: z.string().optional(),
});
type AnnouncementValues = z.infer<typeof schema>;

export function AnnouncementsScreen() {
  const queryClient = useQueryClient();
  const { data: user } = useQuery<AuthUser>({ queryKey: ['me'], queryFn: authService.me, staleTime: Infinity });
  const query = useQuery<Announcement[]>({ queryKey: ['announcements'], queryFn: itemService.announcements });
  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AnnouncementValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', message: '', courseId: '', targetClass: '' },
  });

  const canCreate = Boolean(user?.permissions.includes('announcement.create'));
  const canDelete = Boolean(user?.permissions.includes('announcement.delete'));

  // Hooks harus dipanggil sebelum return bersyarat apa pun.
  const createMutation = useMutationLike(async (values: AnnouncementValues) => {
    await itemService.createAnnouncement({
      title: values.title,
      message: values.message,
      courseId: values.courseId ? Number(values.courseId) : null,
      targetClass: values.targetClass || null,
    });
  }, () => {
    toast.success('Pengumuman terkirim.');
    setOpen(false);
    reset();
    void queryClient.invalidateQueries({ queryKey: ['announcements'] });
  });

  const deleteMutation = useMutationLike(async (id: number) => {
    await itemService.deleteAnnouncement(id);
  }, () => {
    toast.success('Pengumuman dihapus.');
    setDeleting(null);
    void queryClient.invalidateQueries({ queryKey: ['announcements'] });
  });

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <>
      <div className="page__header">
        <div><h1 className="page__title">Pengumuman</h1><p className="page__subtitle">Informasi kelas dan mata kuliah terbaru.</p></div>
        {canCreate && <AppButton icon={<Plus size={16} />} onClick={() => setOpen(true)}>Buat Pengumuman</AppButton>}
      </div>

      {(query.data ?? []).length === 0 ? (
        <Card><EmptyState title="Belum ada pengumuman" description="Pengumuman dari dosen dan admin akan tampil di sini." /></Card>
      ) : (
        <div className="col" style={{ gap: 14 }}>
          {query.data?.map((item) => (
            <Card key={item.id}>
              <CardBody>
                <div className="spread" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="row gap-sm wrap mb-sm"><h3 className="mb-0">{item.title}</h3><span className="badge badge--primary"><Megaphone size={12} /> Pengumuman</span></div>
                    <p className="muted small mb-sm" style={{ whiteSpace: 'pre-wrap' }}>{item.message}</p>
                    <div className="muted tiny row gap-sm wrap">
                      <span>{item.authorName ?? 'Sistem'}</span><span>·</span><span>{formatDateTime(item.createdAt)}</span>
                      {item.courseName && <><span>·</span><span>{item.courseName}</span></>}
                      {item.targetClass && <><span>·</span><span>Kelas {item.targetClass}</span></>}
                    </div>
                  </div>
                  {canDelete && <AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(item)} aria-label="Hapus pengumuman" />}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Buat pengumuman"
        subtitle="Kosongkan mata kuliah/kelas untuk pengumuman umum."
        footer={<><AppButton variant="ghost" onClick={() => setOpen(false)}>Batal</AppButton><AppButton type="submit" form="announcement-form" loading={createMutation.isPending}>Kirim</AppButton></>}
      >
        <form id="announcement-form" className="col" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <AppInput label="Judul" placeholder="Judul pengumuman" error={errors.title?.message} {...register('title')} />
          <AppTextarea label="Pesan" rows={4} error={errors.message?.message} {...register('message')} />
          <div className="form-grid">
            <AppSelect label="Mata kuliah (opsional)" options={[{ value: '', label: 'Umum' }, ...(coursesQuery.data ?? []).map((course) => ({ value: course.id, label: course.courseName }))]} {...register('courseId')} />
            <AppInput label="Kelas (opsional)" placeholder="mis. 3TIMA" error={errors.targetClass?.message} {...register('targetClass')} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus pengumuman?"
        message={`Pengumuman "${deleting?.title ?? ''}" akan dihapus permanen.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  );
}

/** Pembungkus useMutation kecil supaya file ini tetap ringkas. */
function useMutationLike<T>(mutationFn: (input: T) => Promise<void>, onSuccess: () => void) {
  return useMutation({ mutationFn, onSuccess, onError: (error) => toast.error(errorMessage(error)) });
}
