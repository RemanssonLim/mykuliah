import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  AlertCircle, AtSign, BookOpen, Building2, CalendarDays, GraduationCap,
  MapPin, Phone, School, UserRound,
} from 'lucide-react';
import { itemService } from '@/services/itemService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { errorMessage, initials } from '@/utils/format';
import type { ProfileData } from '@/types';

const contactSchema = z.object({
  phone: z.string().trim().max(30, 'Maksimal 30 karakter.').nullable().optional(),
});
type ContactValues = z.infer<typeof contactSchema>;

export function ProfileScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery<ProfileData>({
    queryKey: ['profile'],
    queryFn: itemService.profile,
  });
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { phone: '' },
  });

  if (isLoading) return <LoadingState rows={4} />;
  if (isError || !data) return <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />;

  const isAdmin = data.role === 'admin';
  const formatDate = (value: string | null) => value
    ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric',
    })
    : '—';
  const fields = [
    { icon: GraduationCap, label: 'NIM / NIDN', value: data.nimOrNidn ?? '—' },
    { icon: Building2, label: 'Fakultas', value: data.faculty ?? '—' },
    { icon: School, label: 'Jurusan', value: data.major ?? '—' },
    { icon: UserRound, label: 'Kelas', value: data.className ?? '—' },
    { icon: BookOpen, label: 'Semester', value: data.semesterCode ?? '—' },
    { icon: CalendarDays, label: 'Tahun masuk', value: data.academicYear?.toString() ?? '—' },
    { icon: MapPin, label: 'Tempat lahir', value: data.birthPlace ?? '—' },
    { icon: CalendarDays, label: 'Tanggal lahir', value: formatDate(data.birthDate) },
    { icon: UserRound, label: 'Jenis kelamin', value: data.gender === 'male' ? 'Laki-laki' : data.gender === 'female' ? 'Perempuan' : data.gender === 'other' ? 'Lainnya' : '—' },
    { icon: MapPin, label: 'Alamat', value: data.address ?? '—', className: 'profile-field--wide' },
    { icon: AtSign, label: 'Email', value: data.email },
    { icon: Phone, label: 'Telepon', value: data.phone ?? '—' },
    { icon: UserRound, label: 'Status akun', value: data.status === 'active' ? 'Aktif' : 'Nonaktif' },
    { icon: CalendarDays, label: 'Bergabung sejak', value: formatDate(data.createdAt) },
  ];

  const openEditor = () => {
    reset({ phone: data.phone ?? '' });
    setOpen(true);
  };

  return (
    <>
      <div className="page__header">
        <div><h1 className="page__title">Profil</h1><p className="page__subtitle">Informasi akademik dan kontak.</p></div>
        {!isAdmin && <AppButton variant="ghost" onClick={openEditor}>Ubah Kontak</AppButton>}
      </div>

      {!isAdmin && data.needsValidation && (
        <div className="note-box mb-lg row" style={{ alignItems: 'flex-start' }}>
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div><strong>Data perlu validasi</strong><div>Informasi akademik belum lengkap. Hubungi admin agar data dilengkapi.</div></div>
        </div>
      )}

      <div className={`grid profile-layout ${isAdmin ? 'profile-layout--admin' : ''}`}>
        <Card>
          <CardBody>
            <div className="row gap-lg" style={{ alignItems: 'flex-start' }}>
              <span className="avatar avatar--lg">{initials(data.fullName)}</span>
              <div>
                <h2 className="mb-sm">{data.fullName}</h2>
                <div className="row gap-sm wrap">
                  <span className="badge badge--primary" style={{ textTransform: 'capitalize' }}>{data.role}</span>
                  {data.semesterCode && <span className="badge badge--outline">Semester {data.semesterCode}</span>}
                </div>
              </div>
            </div>
            <div className="grid profile-fields mt-lg">
              {fields.map((field) => {
                const Icon = field.icon;
                return (
                  <div className={`info-row ${'className' in field ? field.className : ''}`} key={field.label}>
                    <Icon size={16} className="muted" />
                    <div><div className="muted tiny">{field.label}</div><div className="bold small">{field.value}</div></div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        {!isAdmin && <div className="col" style={{ gap: 18 }}>
          <Card>
            <CardHeader title="Statistik tugas" />
            <CardBody>
              <div className="grid grid--two" style={{ gap: 12 }}>
                <div><div className="stat-card__label">Total tugas</div><div className="stat-card__value">{data.taskStats.total}</div></div>
                <div><div className="stat-card__label">Selesai</div><div className="stat-card__value">{data.taskStats.done}</div></div>
              </div>
              <div className="mt-md"><ProgressBar value={data.taskStats.percent} label="Tingkat penyelesaian" /></div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Hak akses" />
            <CardBody>
              <div className="row gap-sm wrap">
                {data.permissions.map((permission) => <span key={permission} className="badge badge--outline tiny">{permission}</span>)}
              </div>
            </CardBody>
          </Card>
        </div>}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ubah kontak"
        subtitle="Hanya nomor telepon yang dapat diubah langsung. Perubahan email melalui admin."
        footer={<><AppButton variant="ghost" onClick={() => setOpen(false)}>Batal</AppButton><AppButton form="contact-form" type="submit">Simpan</AppButton></>}
      >
        <form id="contact-form" className="col" onSubmit={handleSubmit(async (values) => {
          try {
            await itemService.updateContact(values.phone ?? '');
            toast.success('Kontak diperbarui.');
            await refetch();
            setOpen(false);
          } catch (submitError) {
            toast.error(errorMessage(submitError));
          }
        })}>
          <AppInput label="Nomor telepon" placeholder="0812-xxxx-xxxx" error={errors.phone?.message} {...register('phone')} />
          <p className="muted tiny mb-0">Email saat ini: {data.email}</p>
        </form>
      </Modal>
    </>
  );
}
