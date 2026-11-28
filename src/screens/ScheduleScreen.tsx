import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock3, DoorOpen, Users } from 'lucide-react';
import { itemService } from '@/services/itemService';
import { Card } from '@/components/Card';
import { AppSelect } from '@/components/AppInput';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { DAYS } from '@/constants/config';
import { errorMessage, formatTime } from '@/utils/format';
import type { Course, Schedule } from '@/types';

export function ScheduleScreen() {
  const [courseId, setCourseId] = useState('');
  const coursesQuery = useQuery<Course[]>({ queryKey: ['courses'], queryFn: () => itemService.courses() });
  const scheduleQuery = useQuery<Schedule[]>({
    queryKey: ['schedules', courseId],
    queryFn: () => itemService.schedules(courseId ? { courseId } : undefined),
  });

  if (scheduleQuery.isLoading) return <LoadingState rows={4} />;
  if (scheduleQuery.isError) return <ErrorState message={errorMessage(scheduleQuery.error)} onRetry={() => void scheduleQuery.refetch()} />;

  const schedules = scheduleQuery.data ?? [];
  const grouped = DAYS.map((day) => ({ day, items: schedules.filter((item) => item.dayOfWeek === day) })).filter((group) => group.items.length > 0);

  return (
    <>
      <div className="page__header">
        <div>
          <h1 className="page__title">Jadwal Kuliah</h1>
          <p className="page__subtitle">Lihat mata kuliah, waktu, ruang, dan kelas.</p>
        </div>
        <AppSelect
          aria-label="Filter mata kuliah"
          value={courseId}
          onChange={(event) => setCourseId(event.target.value)}
          options={[{ value: '', label: 'Semua mata kuliah' }, ...(coursesQuery.data ?? []).map((course) => ({ value: course.id, label: course.courseName }))]}
        />
      </div>

      {grouped.length === 0 ? (
        <Card><EmptyState title="Belum ada jadwal kuliah" description="Jadwal yang dibuat pengajar akan muncul di sini." /></Card>
      ) : grouped.map((group) => (
        <section className="day-group" key={group.day}>
          <h2 className="day-group__title"><CalendarDays size={16} className="muted" /> {group.day}<span className="day-group__line" /><span className="muted tiny">{group.items.length} sesi</span></h2>
          {group.items.map((item) => (
            <Card className="schedule-card" key={item.id}>
              <div className="schedule-card__time"><Clock3 size={14} className="muted" /> {formatTime(item.startTime)}–{formatTime(item.endTime)}</div>
              <div className="schedule-card__body">
                <div className="row gap-sm" style={{ flexWrap: 'wrap' }}>
                  <strong>Pertemuan {item.moduleNo}: {item.moduleTitle}</strong>
                </div>
                <div className="muted small">{item.courseName} · {item.semesterCode}</div>
                <div className="schedule-card__meta">
                  <span className="row gap-sm"><DoorOpen size={13} /> {item.room}</span>
                  <span className="row gap-sm"><Users size={13} /> {item.targetClass ?? 'Semua kelas'}</span>
                </div>
              </div>
            </Card>
          ))}
        </section>
      ))}
    </>
  );
}
