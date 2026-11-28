import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ChevronRight, ClipboardList, FlaskConical, FolderKanban, Paperclip } from 'lucide-react';
import { itemService } from '@/services/itemService';
import { FilterBar } from '@/components/FilterBar';
import { Card } from '@/components/Card';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { ROUTES } from '@/navigation/routes';
import { TASK_CATEGORY_LABELS } from '@/constants/config';
import { deadlineLabel, errorMessage, formatDateTime } from '@/utils/format';
import type { Course, StatusFilter, Task } from '@/types';

const CATEGORY_ICONS: Record<string, typeof BookOpen> = {
  daily_task: ClipboardList,
  homework: BookOpen,
  project: FolderKanban,
  jobsheet: FlaskConical,
};

export function TasksScreen() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [courseId, setCourseId] = useState('');
  const [view, setView] = useState<'list' | 'grid'>('list');

  useEffect(() => { setSearch(searchParams.get('q') ?? ''); }, [searchParams]);

  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const tasksQuery = useQuery<Task[]>({
    queryKey: ['tasks', status, courseId, search],
    queryFn: () => itemService.tasks({
      status,
      courseId: courseId || undefined,
      search: search || undefined,
    }),
  });

  return (
    <>
      <div className="page__header">
        <div>
          <h1 className="page__title">Tugas & PR</h1>
          <p className="page__subtitle">Lihat instruksi, pantau status, dan kumpulkan hasil pekerjaan Anda.</p>
        </div>
      </div>

      <FilterBar
        search={search}
        onSearch={setSearch}
        status={status}
        onStatus={setStatus}
        courseId={courseId}
        onCourse={setCourseId}
        courses={coursesQuery.data ?? []}
        view={view}
        onView={setView}
      />

      {tasksQuery.isLoading && <LoadingState rows={5} />}
      {tasksQuery.isError && <ErrorState message={errorMessage(tasksQuery.error)} onRetry={() => void tasksQuery.refetch()} />}
      {tasksQuery.isSuccess && tasksQuery.data.length === 0 && (
        <Card>
          <EmptyState
            title="Tidak ada tugas yang cocok"
            description="Coba ubah filter status, mata kuliah, atau kata kunci pencarian."
            action={
              <button className="btn btn--ghost btn--sm" onClick={() => { setStatus('all'); setCourseId(''); setSearch(''); }}>
                Reset filter
              </button>
            }
          />
        </Card>
      )}

      {tasksQuery.isSuccess && tasksQuery.data.length > 0 && view === 'list' && (
        <div className="task-list">
          {tasksQuery.data.map((task) => {
            const Icon = CATEGORY_ICONS[task.category] ?? ClipboardList;
            return (
              <Card className="task-row" key={task.id}>
                <span className="task-row__icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><Icon size={19} /></span>
                <div className="task-row__main">
                  <p className="task-row__title">{task.title}</p>
                  <div className="task-row__meta">
                    <span>{task.courseName}</span><span>·</span><span>{task.semesterCode}</span><span>·</span>
                    <span>{TASK_CATEGORY_LABELS[task.category]}</span><span>·</span>
                    {Boolean(task.attachmentCount) && <><span>·</span><span className="row gap-sm"><Paperclip size={12} /> {task.attachmentCount} lampiran</span></>}
                  </div>
                  <DeadlineHighlight deadline={task.deadline} />
                </div>
                <div className="task-row__side">
                  <StatusBadge status={task.status} />
                  <Link to={ROUTES.taskDetail(task.id)} className="btn btn--soft btn--sm">Lihat Detail… <ChevronRight size={14} /></Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tasksQuery.isSuccess && tasksQuery.data.length > 0 && view === 'grid' && (
        <div className="task-grid">
          {tasksQuery.data.map((task) => {
            const Icon = CATEGORY_ICONS[task.category] ?? ClipboardList;
            return (
              <Card className="task-card card--hover" key={task.id}>
                <div className="task-card__top">
                  <span className="task-row__icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><Icon size={19} /></span>
                  <StatusBadge status={task.status} />
                </div>
                <div>
                  <p className="task-card__title">{task.title}</p>
                  <p className="muted tiny mb-0 mt-sm">{task.courseName} · {task.semesterCode}</p>
                </div>
                <DeadlineHighlight deadline={task.deadline} />
                <div className="row wrap gap-sm tiny muted">
                  <span>{TASK_CATEGORY_LABELS[task.category]}</span>
                  {Boolean(task.attachmentCount) && <span className="row gap-sm"><Paperclip size={12} /> {task.attachmentCount} lampiran</span>}
                </div>
                <Link to={ROUTES.taskDetail(task.id)} className="btn btn--soft btn--sm btn--block">Lihat Detail…</Link>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

function DeadlineHighlight({ deadline }: { deadline: string }) {
  const due = deadlineLabel(deadline);
  const tone = due.overdue ? 'overdue' : due.urgent ? 'urgent' : 'upcoming';

  return (
    <div className={`deadline-highlight deadline-highlight--${tone}`}>
      <span className="deadline-highlight__label">Tenggat</span>
      <span className="deadline-highlight__content">
        <strong>{formatDateTime(deadline)}</strong>
      </span>
      <span className="deadline-highlight__status">{due.text}</span>
    </div>
  );
}
