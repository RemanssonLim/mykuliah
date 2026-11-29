import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AlertCircle, ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Clock3,
  ListTodo, Megaphone, PlusCircle, ShieldCheck, UserRound, Users,
} from 'lucide-react';
import { itemService } from '@/services/itemService';
import { Card, CardHeader } from '@/components/Card';
import { AgendaCalendar } from '@/components/AgendaCalendar';
import { ProgressBar } from '@/components/ProgressBar';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { deadlineLabel, errorMessage, formatDateTime } from '@/utils/format';
import { ROUTES } from '@/navigation/routes';
import type { DashboardData } from '@/types';

export function HomeScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: itemService.dashboard,
  });

  if (isLoading) return <LoadingState rows={5} />;
  if (isError || !data) return <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />;

  const { user, taskCounts, courses, upcoming, agenda, courseProgress, roleStats } = data;
  const firstName = user.fullName.split(' ')[0];
  const isStudent = user.role === 'mahasiswa';
  const hasRoleStats = Object.keys(roleStats).length > 0;
  const stats = [
    { label: 'Mata kuliah', value: courses, icon: BookOpen, tone: 'primary' },
    { label: 'Belum dimulai', value: taskCounts.belum, icon: Clock3, tone: 'warning' },
    { label: 'Sedang dikerjakan', value: taskCounts.proses, icon: ListTodo, tone: 'info' },
    { label: 'Selesai', value: taskCounts.selesai, icon: CheckCircle2, tone: 'success' },
  ];

  return (
    <>
      <div className="page__header">
        <div>
          <h1 className="page__title">Halo, {firstName}</h1>
          <p className="page__subtitle">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {' · '}Semester {user.semesterCode ?? '—'}
          </p>
        </div>
        <div className="row gap-sm">
          {user.role === 'mahasiswa' && <Link to={ROUTES.tasks} className="btn btn--soft"><ListTodo size={16} /> Lihat Tugas</Link>}
          {user.role !== 'mahasiswa' && <Link to={ROUTES.lecturerTasks} className="btn btn--primary"><PlusCircle size={16} /> Broadcast Tugas</Link>}
        </div>
      </div>

      {user.needsValidation && (
        <div className="note-box mb-lg row" style={{ alignItems: 'flex-start' }}>
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Data perlu validasi</strong>
            <div>Jurusan atau kelas Anda belum lengkap. Hubungi admin untuk melengkapi data profil.</div>
          </div>
        </div>
      )}

      {!isStudent && hasRoleStats ? (
        <Card className="dashboard-summary mb-lg">
          <CardHeader title={user.role === 'admin' ? 'Ringkasan kampus' : 'Ringkasan pengajaran'} />
          <div className="dashboard-summary__grid">
            {[
              { label: 'Perlu dinilai', value: roleStats.perluDinilai ?? 0, icon: ClipboardCheck, tone: 'warning' },
              { label: 'Mahasiswa', value: roleStats.mahasiswa ?? 0, icon: Users, tone: 'primary' },
              { label: 'Pengumuman', value: roleStats.pengumuman ?? 0, icon: Megaphone, tone: 'info' },
              { label: 'Mata kuliah', value: courses, icon: BookOpen, tone: 'success' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div className="dashboard-summary__item" key={stat.label}>
                  <span className={`stat-card__icon stat-card__icon--${stat.tone}`}><Icon size={17} /></span>
                  <div>
                    <div className="dashboard-summary__label">{stat.label}</div>
                    <div className="dashboard-summary__value">{stat.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <div className="grid grid--stats mb-lg">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card className="stat-card" key={stat.label}>
                <span className={`stat-card__icon stat-card__icon--${stat.tone}`}><Icon size={20} /></span>
                <div>
                  <div className="stat-card__label">{stat.label}</div>
                  <div className="stat-card__value">{stat.value}</div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="grid grid--main">
        <div className="col" style={{ gap: 18 }}>
          <Card>
            <CardHeader
              title="Tugas mendekati deadline"
              action={<Link to={ROUTES.tasks} className="btn btn--ghost btn--sm">Semua tugas <ArrowRight size={14} /></Link>}
            />
            <div className="card__body">
              {upcoming.length === 0 ? (
                <EmptyState title="Tidak ada deadline terdekat" description="Tugas yang akan datang akan tampil di sini setelah diterbitkan." />
              ) : (
                <div className="task-list">
                  {upcoming.map((task) => {
                    const due = deadlineLabel(task.deadline);
                    return (
                      <Link to={ROUTES.taskDetail(task.id)} key={task.id} className="task-row">
                        <span className={`task-row__icon stat-card__icon--${due.overdue ? 'danger' : 'primary'}`} style={{ background: due.overdue ? 'var(--danger-soft)' : undefined }}>
                          <Clock3 size={19} color={due.overdue ? 'var(--danger)' : 'var(--primary)'} />
                        </span>
                        <div className="task-row__main">
                          <p className="task-row__title">{task.title}</p>
                          <div className="task-row__meta"><span>{task.courseName}</span><span>·</span><span>{formatDateTime(task.deadline)}</span></div>
                        </div>
                        <span className={`badge home-task-row__deadline ${due.overdue ? 'badge--danger' : due.urgent ? 'badge--warning' : 'badge--outline'}`}>{due.text}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title={isStudent ? 'Progres mata kuliah' : 'Tugas per mata kuliah'} action={<Link to={ROUTES.courses} className="btn btn--ghost btn--sm">Lihat semua</Link>} />
            <div className="card__body">
              {courseProgress.length === 0 ? (
                <EmptyState title="Belum ada progres" description="Progres muncul setelah dosen membroadcast tugas." />
              ) : (
                <div className="home-course-progress">
                  {courseProgress.slice(0, 4).map((course) => (
                    <div className="home-course-progress__item" key={course.courseId}>
                      <div className="home-course-progress__head">
                        <div className="home-course-progress__course">
                          <span className="bold ellipsis">{course.courseName}</span>
                          <span className="muted tiny">{course.semesterCode}</span>
                        </div>
                        {isStudent
                          ? <span className="muted small">{course.done} dari {course.total} tugas selesai</span>
                          : <span className="badge badge--outline">{course.total} tugas</span>}
                      </div>
                      {isStudent && <ProgressBar value={course.percent} />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title="Pengaturan" action={<Link to={ROUTES.settings} className="btn btn--ghost btn--sm">Buka pengaturan <ArrowRight size={14} /></Link>} />
            <div className="card__body">
              <div className="col" style={{ gap: 10 }}>
                <div className="row gap-sm">
                  <ShieldCheck size={15} />
                  <div>
                    <div className="bold small">Tema tampilan</div>
                    <div className="muted tiny">Ganti mode terang / gelap di pengaturan.</div>
                  </div>
                </div>
                <div className="row gap-sm">
                  <UserRound size={15} />
                  <div>
                    <div className="bold small">Akun &amp; kontak</div>
                    <div className="muted tiny">Kelola profil dan nomor telepon Anda.</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <AgendaCalendar agenda={agenda} upcoming={upcoming} />
      </div>
    </>
  );
}
