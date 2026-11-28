import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, MapPin,
} from 'lucide-react';
import { addMonths, format, isSameDay, isSameMonth, startOfMonth, startOfToday } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { DAYS } from '@/constants/config';
import type { Schedule, Task } from '@/types';
import { cx, deadlineLabel, formatTime } from '@/utils/format';
import { Card } from './Card';

const weekdayOf = (day: string): number => DAYS.indexOf(day as (typeof DAYS)[number]) + 1;

interface CalendarEvent {
  id: string;
  date: Date;
  kind: 'lab' | 'task';
  title: string;
  meta: string;
  href: string;
}

const dateKey = (date: Date): string => format(date, 'yyyy-MM-dd');

export function AgendaCalendar({ agenda, upcoming }: { agenda: Schedule[]; upcoming: Task[] }) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date>(() => startOfToday());
  const [hovered, setHovered] = useState<Date | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerView, setPickerView] = useState<'months' | 'years'>('months');
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setPickerOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [pickerOpen]);

  const events = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const labEvents: CalendarEvent[] = [];

    // Tampilkan semua kemunculan jadwal lab pada bulan ini, bukan hanya yang pertama.
    for (const item of agenda) {
      const weekday = weekdayOf(item.dayOfWeek);
      if (!weekday) continue;
      for (let day = 1; day <= daysInMonth; day += 1) {
        const date = new Date(year, month, day);
        if ((date.getDay() || 7) === weekday) {
          labEvents.push({
            id: `lab-${item.id}-${day}`,
            date,
            kind: 'lab',
            title: item.moduleTitle,
            meta: `${formatTime(item.startTime)}–${formatTime(item.endTime)} · ${item.room}`,
            href: '/praktikum',
          });
        }
      }
    }

    const taskEvents: CalendarEvent[] = upcoming
      .filter((task) => {
        const date = new Date(task.deadline);
        return date.getMonth() === month && date.getFullYear() === year;
      })
      .map((task) => ({
        id: `task-${task.id}`,
        date: new Date(task.deadline),
        kind: 'task',
        title: task.title,
        meta: `Deadline ${deadlineLabel(task.deadline).text} · ${task.courseName}`,
        href: `/tugas/${task.id}`,
      }));

    return [...labEvents, ...taskEvents].sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [agenda, upcoming, cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((event) => {
      const key = dateKey(event.date);
      map.set(key, [...(map.get(key) ?? []), event]);
    });
    return map;
  }, [events]);

  const first = startOfMonth(cursor);
  const offset = (first.getDay() || 7) - 1;
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(cursor.getFullYear(), cursor.getMonth(), index + 1)),
  ];
  const today = new Date();
  const detailDate = hovered ?? selected;
  const detailEvents = eventsByDay.get(dateKey(detailDate)) ?? [];

  const goToMonth = (date: Date) => {
    const next = startOfMonth(date);
    setCursor(next);
    setSelected((current) => (isSameMonth(current, next) ? current : next));
    setHovered(null);
    setPickerOpen(false);
  };

  const goToday = () => {
    const now = startOfToday();
    setCursor(startOfMonth(now));
    setSelected(now);
    setPickerYear(now.getFullYear());
    setHovered(null);
    setPickerOpen(false);
  };

  const togglePicker = () => {
    setPickerYear(cursor.getFullYear());
    setPickerView('months');
    setPickerOpen((value) => !value);
  };

  const shiftPickerYear = (delta: number) => {
    setPickerYear((year) => year + delta);
  };

  const yearGridStart = pickerYear - 5;
  const yearGrid = Array.from({ length: 12 }, (_, index) => yearGridStart + index);

  return (
    <div className="grid" style={{ gap: 18 }}>
      <Card className="calendar">
        <div className="calendar__head">
          <div className="calendar__heading">
            <span className="calendar__eyebrow"><CalendarDays size={13} aria-hidden /> Kalender</span>
            <div className="calendar__month-field" ref={pickerRef}>
              <button
                type="button"
                className="calendar__month-btn"
                onClick={togglePicker}
                aria-expanded={pickerOpen}
                aria-haspopup="dialog"
              >
                {format(cursor, 'MMMM yyyy', { locale: localeId })}
                <ChevronDown size={15} className={cx('calendar__month-chevron', pickerOpen && 'is-open')} aria-hidden />
              </button>

              {pickerOpen && (
                <div className="calendar__picker" role="dialog" aria-label="Pilih bulan dan tahun">
                  <div className="calendar__picker-bar">
                    <button
                      type="button"
                      onClick={() => shiftPickerYear(pickerView === 'years' ? -12 : -1)}
                      aria-label={pickerView === 'years' ? 'Rentang tahun sebelumnya' : 'Tahun sebelumnya'}
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="calendar__picker-year"
                      onClick={() => setPickerView((view) => (view === 'months' ? 'years' : 'months'))}
                      aria-label={pickerView === 'months' ? 'Pilih tahun' : 'Kembali ke pilihan bulan'}
                    >
                      {pickerYear}
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftPickerYear(pickerView === 'years' ? 12 : 1)}
                      aria-label={pickerView === 'years' ? 'Rentang tahun berikutnya' : 'Tahun berikutnya'}
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>

                  {pickerView === 'months' ? (
                    <div className="calendar__picker-grid">
                      {Array.from({ length: 12 }, (_, month) => {
                        const active = pickerYear === cursor.getFullYear() && month === cursor.getMonth();
                        return (
                          <button
                            type="button"
                            key={month}
                            className={cx('calendar__picker-item', active && 'is-active')}
                            onClick={() => goToMonth(new Date(pickerYear, month, 1))}
                          >
                            {format(new Date(pickerYear, month, 1), 'MMM', { locale: localeId })}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="calendar__picker-grid calendar__picker-grid--years">
                      {yearGrid.map((year) => (
                        <button
                          type="button"
                          key={year}
                          className={cx('calendar__picker-item', year === pickerYear && 'is-active')}
                          onClick={() => {
                            setPickerYear(year);
                            setPickerView('months');
                          }}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="row gap-sm">
            <button type="button" className="calendar__today" onClick={goToday}>Hari ini</button>
            <button type="button" className="icon-btn" onClick={() => goToMonth(addMonths(cursor, -1))} aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
            <button type="button" className="icon-btn" onClick={() => goToMonth(addMonths(cursor, 1))} aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
          </div>
        </div>

        <div className="calendar__grid">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => <div key={day} className="calendar__dow">{day}</div>)}
          {cells.map((date, index) => {
            if (!date) return <div key={`empty-${index}`} className="calendar__day calendar__day--muted" />;
            const dayEvents = eventsByDay.get(dateKey(date)) ?? [];
            const isSelected = isSameDay(date, selected);
            const isToday = isSameDay(date, today);
            return (
              <button
                type="button"
                key={dateKey(date)}
                className={cx(
                  'calendar__day',
                  dayEvents.length > 0 && 'calendar__day--has-event',
                  isSelected && 'calendar__day--selected',
                  isToday && 'calendar__day--today',
                )}
                onClick={() => setSelected(date)}
                onMouseEnter={() => setHovered(date)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(date)}
                onBlur={() => setHovered(null)}
                aria-pressed={isSelected}
                aria-label={`${format(date, 'd MMMM yyyy', { locale: localeId })}${dayEvents.length ? `, ${dayEvents.length} agenda` : ''}`}
              >
                <span className="calendar__day-num">{date.getDate()}</span>
                {dayEvents.length > 0 && (
                  <span className="calendar__dots" aria-hidden>
                    {dayEvents.slice(0, 3).map((event) => <span key={event.id} className={cx('calendar__dot', `calendar__dot--${event.kind}`)} />)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="calendar__legend">
          <span><span className="calendar__dot calendar__dot--lab" aria-hidden /> Praktikum</span>
          <span><span className="calendar__dot calendar__dot--task" aria-hidden /> Deadline</span>
        </div>

        <div className="calendar__details">
          <div className="calendar__details-head">
            <div>
              <div className="calendar__details-eyebrow">
                {isSameDay(detailDate, today) ? 'Hari ini' : format(detailDate, 'EEEE', { locale: localeId })}
              </div>
              <div className="calendar__details-date">{format(detailDate, 'd MMMM yyyy', { locale: localeId })}</div>
            </div>
            <span className={cx('badge', detailEvents.length ? 'badge--primary' : 'badge--outline')}>
              {detailEvents.length} agenda
            </span>
          </div>

          {detailEvents.length === 0 ? (
            <div className="calendar__empty">
              <CalendarDays size={15} aria-hidden />
              <span>Tidak ada agenda pada tanggal ini.</span>
            </div>
          ) : (
            <ul className="calendar__event-list">
              {detailEvents.map((event) => (
                <li key={event.id}>
                  <Link to={event.href} className={cx('calendar__event', `calendar__event--${event.kind}`)}>
                    <span className="calendar__event-icon">
                      {event.kind === 'lab' ? <MapPin size={14} aria-hidden /> : <Clock3 size={14} aria-hidden />}
                    </span>
                    <span className="calendar__event-body">
                      <span className="calendar__event-title">{event.title}</span>
                      <span className="calendar__event-meta">{event.meta}</span>
                    </span>
                    <ChevronRight size={14} className="calendar__event-arrow" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <Card>
        <div className="card__header"><h2 className="card__title">Agenda bulan ini</h2><CalendarDays size={17} className="muted" /></div>
        <div className="card__body">
          {events.length === 0 ? <p className="muted small mb-0">Tidak ada agenda pada bulan ini.</p> : (
            <div className="agenda-list">
              {events.slice(0, 6).map((event) => (
                <Link
                  to={event.href}
                  className="agenda-item agenda-item--link"
                  key={event.id}
                  onMouseEnter={() => setHovered(event.date)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="agenda-item__date">
                    <div className="agenda-item__day">{format(event.date, 'd')}</div>
                    <div className="agenda-item__month">{format(event.date, 'MMM', { locale: localeId })}</div>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="bold" style={{ fontSize: 12.5 }}>{event.title}</div>
                    <div className="muted tiny row gap-sm" style={{ marginTop: 3 }}>
                      {event.kind === 'lab' ? <MapPin size={13} aria-hidden /> : <Clock3 size={13} aria-hidden />}
                      <span>{event.meta}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
