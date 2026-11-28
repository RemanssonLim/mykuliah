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

const STARTER_ACCOUNTS = [
  { label: 'Administrator', email: 'admin@kuliahku.local', note: 'Pengelola' },
  { label: 'Budi Santoso', email: 'dosen@kuliahku.local', note: 'Pengajar' },
  { label: 'Aulia Rahma', email: 'mahasiswa@kuliahku.local', note: 'Mahasiswa' },
  { label: 'Remansson Lim', email: '2532001.dummy@kuliahku.local', note: 'Data dari Anda' },
];

export function LoginScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginValues>({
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
        <small style={{ opacity: .65 }}>Pilih akun sesuai peran untuk melanjutkan.</small>
      </aside>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div style={{ marginBottom: 22 }}><BrandMark size={44} /></div>
          <h2>Masuk ke {APP_NAME}</h2>
          <p className="muted mb-lg">Masuk untuk membuka jadwal, tugas, dan mata kuliah Anda.</p>

          <div className="col">
            <AppInput
              label="Email"
              type="email"
              autoComplete="username"
              placeholder="nama@kuliahku.local"
              error={errors.email?.message}
              {...register('email')}
            />
            <div style={{ position: 'relative' }}>
              <AppInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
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

          <div className="access-box">
            <div className="access-box__title">Akun awal · password: Demo12345!</div>
            {STARTER_ACCOUNTS.map((account) => (
              <div className="access-account" key={account.email}>
                <span>{account.label} <span className="muted tiny">({account.note})</span></span>
                <code
                  role="button"
                  tabIndex={0}
                  title="Klik untuk mengisi email"
                  onClick={() => setValue('email', account.email, { shouldValidate: true })}
                  onKeyDown={(event) => { if (event.key === 'Enter') setValue('email', account.email, { shouldValidate: true }); }}
                >
                  pakai
                </code>
              </div>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
