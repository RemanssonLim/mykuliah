import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  BookOpenCheck, CalendarCheck2, ClipboardList, Eye, EyeOff, User,
} from 'lucide-react';
import { APP_NAME, APP_TAGLINE, ROLES } from '@/constants/config';
import { authService } from '@/services/authService';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppSelect } from '@/components/AppInput';
import { BrandMark } from '@/components/BrandMark';
import { errorMessage } from '@/utils/format';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/navigation/routes';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(120),
  email: z.string().trim().email('Masukkan email yang valid.').max(160),
  password: z.string().min(8, 'Password minimal 8 karakter.').max(128),
  role: z.enum(['mahasiswa', 'dosen']),
  nimOrNidn: z.string().trim().max(40).optional().or(z.literal('')),
  major: z.string().trim().max(120).optional().or(z.literal('')),
  className: z.string().trim().max(40).optional().or(z.literal('')),
  semesterCode: z.string().trim().regex(/^$|^((19|20)\d{2}[12])$/, 'Format: 20261 atau 20252.').optional(),
});
type RegisterValues = z.infer<typeof schema>;

export function RegisterScreen() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '', email: '', password: '', role: 'mahasiswa',
      nimOrNidn: '', major: '', className: '', semesterCode: '',
    },
  });

  const onSubmit = async (values: RegisterValues) => {
    setSubmitting(true);
    try {
      const result = await authService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        role: values.role,
        nimOrNidn: values.nimOrNidn || undefined,
        major: values.major || undefined,
        className: values.className || undefined,
        semesterCode: values.semesterCode || undefined,
      });
      toast.success(`Akun ${result.fullName} berhasil dibuat.`);
      reset();
      navigate(ROUTES.login, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-aside">
        <div className="row">
          <BrandMark size={38} />
          <span style={{ fontSize: 19, fontWeight: 700 }}>{APP_NAME}</span>
        </div>
        <div>
          <h1>Buat akun kampus Anda</h1>
          <p style={{ fontSize: 15 }}>{APP_TAGLINE}</p>
          <div className="col gap-lg" style={{ marginTop: 32, maxWidth: 380 }}>
            <div className="login-feature"><span className="login-feature__icon"><ClipboardList size={19} /></span><div><strong>Tugas & PR</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Terima tugas dari dosen dan kumpulkan pekerjaan Anda.</div></div></div>
            <div className="login-feature"><span className="login-feature__icon"><CalendarCheck2 size={19} /></span><div><strong>Jadwal kuliah</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Mata kuliah, hari, waktu, dan ruang kelas.</div></div></div>
            <div className="login-feature"><span className="login-feature__icon"><BookOpenCheck size={19} /></span><div><strong>Progres terlihat</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Pantau penyelesaian tiap mata kuliah dan deadline.</div></div></div>
          </div>
        </div>
        <small style={{ opacity: .72 }}>Daftar dengan NIM/NIDN dan email kampus Anda.</small>
      </aside>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="login-form__brand"><BrandMark size={44} /></div>
          <h2>Daftar akun baru</h2>
          <p className="muted mb-lg">Isi data diri Anda. Peran yang dipilih menentukan akses fitur di aplikasi.</p>

          <div className="col">
            <AppInput
              label="Nama lengkap"
              placeholder="Mis. Budi Santoso"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <AppInput
              label="Email kampus"
              type="email"
              autoComplete="username"
              placeholder="nama@kampus.ac.id"
              error={errors.email?.message}
              {...register('email')}
            />
            <AppSelect
              label="Peran"
              options={ROLES.map((r) => ({ value: r, label: r.charAt(0).toUpperCase() + r.slice(1) }))}
              error={errors.role?.message}
              {...register('role')}
            />
            <div style={{ position: 'relative' }}>
              <AppInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                style={{ position: 'absolute', right: 10, top: 34, border: 0, background: 'transparent', color: 'var(--muted)', padding: 6 }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <div className="separator mt-md mb-sm">Data tambahan (opsional)</div>

            <AppInput label="NIM / NIDN" placeholder="Mis. 2024100123" error={errors.nimOrNidn?.message} {...register('nimOrNidn')} />
            <AppInput label="Jurusan" placeholder="Mis. Teknik Informatika" error={errors.major?.message} {...register('major')} />
            <AppInput label="Kelas" placeholder="Mis. 3TIMA" error={errors.className?.message} {...register('className')} />
            <AppInput label="Semester" placeholder="20261" error={errors.semesterCode?.message} {...register('semesterCode')} />
          </div>

          <AppButton type="submit" block loading={submitting} icon={<User size={17} />} className="mt-lg">
            Buat Akun
          </AppButton>

          <p className="login-help">Sudah punya akun? <Link to={ROUTES.login} className="btn btn--soft btn--sm">Masuk di sini</Link></p>
        </form>
      </section>
    </div>
  );
}
