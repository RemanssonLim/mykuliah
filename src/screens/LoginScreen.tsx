import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BookOpenCheck, CalendarCheck2, ClipboardList, Eye, EyeOff, LogIn } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/constants/config';
import { authService } from '@/services/authService';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { BrandMark } from '@/components/BrandMark';
import { errorMessage } from '@/utils/format';

const schema = z.object({
  email: z.string().trim().email('Masukkan email yang valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
});
type LoginValues = z.infer<typeof schema>;

export function LoginScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const result = await authService.login(values.email, values.password);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success(`Selamat datang, ${result.fullName}!`);
      navigate('/beranda', { replace: true });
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
          <h1>Semua tugas kuliah, rapi dalam satu tempat.</h1>
          <p style={{ fontSize: 15 }}>{APP_TAGLINE}</p>
          <div className="col gap-lg" style={{ marginTop: 32, maxWidth: 380 }}>
            <div className="login-feature"><span className="login-feature__icon"><ClipboardList size={19} /></span><div><strong>Tugas & PR</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Filter status, detail instruksi, dan submit berkas atau tautan.</div></div></div>
            <div className="login-feature"><span className="login-feature__icon"><CalendarCheck2 size={19} /></span><div><strong>Jadwal kuliah</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Mata kuliah, hari, waktu, dan ruang kelas.</div></div></div>
            <div className="login-feature"><span className="login-feature__icon"><BookOpenCheck size={19} /></span><div><strong>Progres terlihat</strong><div style={{ opacity: .8, fontSize: 12.5 }}>Pantau penyelesaian tiap mata kuliah dan deadline.</div></div></div>
          </div>
        </div>
        <small style={{ opacity: .72 }}>Akses ruang belajar Anda dengan satu akun kampus.</small>
      </aside>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="login-form__brand"><BrandMark size={44} /></div>
          <h2>Masuk ke {APP_NAME}</h2>
          <p className="muted mb-lg">Gunakan akun kampus Anda untuk membuka jadwal, tugas, dan mata kuliah.</p>

          <div className="col">
            <AppInput
              label="Email"
              type="email"
              autoComplete="username"
              placeholder="nama@kampus.ac.id"
              error={errors.email?.message}
              {...register('email')}
            />
            <div style={{ position: 'relative' }}>
              <AppInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                style={{ position: 'absolute', right: 10, top: 32, border: 0, background: 'transparent', color: 'var(--muted)', padding: 6 }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <AppButton type="submit" block loading={submitting} icon={<LogIn size={17} />} className="mt-lg">
            Masuk
          </AppButton>

          <p className="login-help">Butuh bantuan masuk? Hubungi administrator kampus.</p>
        </form>
      </section>
    </div>
  );
}
