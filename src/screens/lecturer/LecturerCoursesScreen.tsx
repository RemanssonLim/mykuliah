import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { itemService, type CourseInput } from '@/services/itemService';
import { Card, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppSelect } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { errorMessage } from '@/utils/format';
import type { Category, Course } from '@/types';

const schema = z.object({
  courseName: z.string().trim().min(3, 'Minimal 3 karakter.').max(200),
  categoryId: z.coerce.number().int().positive('Pilih kategori.'),
  semesterCode: z.string().regex(/^(19|20)\d{2}[12]$/, 'Contoh: 20261 atau 20252.'),
  credits: z.coerce.number().int().min(1).max(12),
  needsValidation: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

export function LecturerCoursesScreen() {
  const queryClient = useQueryClient();
  const query = useQuery<Course[]>({ queryKey: ['lecturer-courses'], queryFn: () => itemService.courses({ includeArchived: true }) });
  const categoriesQuery = useQuery<Category[]>({ queryKey: ['categories'], queryFn: itemService.categories });
  const [editing, setEditing] = useState<Course | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Course | null>(null);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { courseName: '', categoryId: 0, semesterCode: '20261', credits: 3, needsValidation: true },
  });
  const name = watch('courseName');
  const autoLab = /^lab\./i.test(name.trim());
  const effectiveLab = autoLab || Boolean(editing?.isLab);

  const refresh = () => {
    ['lecturer-courses', 'courses', 'dashboard', 'admin-courses'].forEach((key) => void queryClient.invalidateQueries({ queryKey: [key] }));
  };
  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const body: CourseInput = {
        courseName: values.courseName,
        categoryId: Number(values.categoryId),
        semesterCode: values.semesterCode,
        credits: Number(values.credits),
        isLab: effectiveLab,
        needsValidation: Boolean(values.needsValidation),
      };
      if (editing) await itemService.updateCourse(editing.id, body); else await itemService.createCourse(body);
    },
    onSuccess: () => { toast.success('Mata kuliah tersimpan.'); setEditing(null); setCreating(false); refresh(); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => itemService.deleteCourse(id),
    onSuccess: () => { toast.success('Mata kuliah dihapus.'); setDeleting(null); refresh(); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <>
      <div className="page__header">
        <div><h1 className="page__title">Kelola Mata Kuliah</h1><p className="page__subtitle">Nama berawalan <code>Lab.</code> otomatis ditandai sebagai praktikum.</p></div>
        <AppButton icon={<Plus size={16} />} onClick={() => { reset({ courseName: '', categoryId: categoriesQuery.data?.[0]?.id ?? 0, semesterCode: '20261', credits: 3, needsValidation: true }); setCreating(true); }}>Tambah Matkul</AppButton>
      </div>

      <Card>
        <CardBody>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Mata kuliah</th><th>Kategori</th><th>Semester</th><th>SKS</th><th>Penandaan</th><th>Aksi</th></tr></thead>
              <tbody>
                {query.data?.map((course) => (
                  <tr key={course.id}>
                    <td><strong>{course.courseName}</strong></td>
                    <td>{course.categoryName}</td><td>{course.semesterCode}</td><td>{course.credits}</td>
                    <td><div className="row gap-sm wrap">{Number(course.isLab) === 1 && <span className="badge badge--info">Lab.</span>}{Number(course.needsValidation) === 1 && <span className="badge badge--warning">Perlu validasi</span>}</div></td>
                    <td><div className="table__actions"><AppButton variant="ghost" size="sm" onClick={() => { setEditing(course); reset({ courseName: course.courseName, categoryId: course.categoryId, semesterCode: course.semesterCode, credits: course.credits, needsValidation: Boolean(course.needsValidation) }); }}>Edit</AppButton><AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(course)} aria-label="Hapus" /></div></td>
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
        title={editing ? 'Edit mata kuliah' : 'Tambah mata kuliah'}
        footer={<><AppButton variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Batal</AppButton><AppButton type="submit" form="course-form" loading={mutation.isPending}>Simpan</AppButton></>}
      >
        <form id="course-form" className="form-grid" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <AppInput label="Nama mata kuliah" placeholder="mis. Lab. Pemrograman Web" error={errors.courseName?.message} {...register('courseName')} />
          <AppSelect label="Kategori" options={(categoriesQuery.data ?? []).map((category) => ({ value: category.id, label: category.name }))} error={errors.categoryId?.message} {...register('categoryId')} />
          <AppInput label="Kode semester" placeholder="20261" error={errors.semesterCode?.message} {...register('semesterCode')} />
          <AppInput label="SKS" type="number" min={1} max={12} error={errors.credits?.message} {...register('credits')} />
          <label className="checkbox-row"><input type="checkbox" {...register('needsValidation')} /> Tandai perlu validasi</label>
          <div className="row gap-sm small muted"><AlertCircle size={15} /> {effectiveLab ? 'Akan disimpan sebagai mata kuliah Lab.' : 'Mata kuliah reguler.'}</div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} message={`Mata kuliah "${deleting?.courseName ?? ''}" akan dihapus (soft delete).`} loading={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => deleting && deleteMutation.mutate(deleting.id)} />
    </>
  );
}
