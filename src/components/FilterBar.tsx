import { useEffect, useState } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
import { STATUS_FILTERS } from '@/constants/config';
import type { Course, StatusFilter } from '@/types';
import { cx } from '@/utils/format';

export function FilterBar({
  search,
  onSearch,
  status,
  onStatus,
  courseId,
  onCourse,
  courses,
  view = 'list',
  onView,
}: {
  search: string;
  onSearch: (value: string) => void;
  status: StatusFilter;
  onStatus: (value: StatusFilter) => void;
  courseId: string;
  onCourse: (value: string) => void;
  courses: Course[];
  view?: 'list' | 'grid';
  onView?: (value: 'list' | 'grid') => void;
}) {
  const [term, setTerm] = useState(search);

  useEffect(() => { setTerm(search); }, [search]);
  useEffect(() => {
    if (term === search) return;
    const timer = window.setTimeout(() => onSearch(term), 300);
    return () => window.clearTimeout(timer);
  }, [term, search, onSearch]);

  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <Search size={17} aria-hidden />
        <label className="sr-only" htmlFor="task-search">Cari tugas</label>
        <input
          id="task-search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Cari tugas, PR, atau jobsheet…"
        />
        {term && (
          <button type="button" onClick={() => { setTerm(''); onSearch(''); }} aria-label="Hapus keyword">
            <X size={15} />
          </button>
        )}
      </div>
      <div className="pills" role="group" aria-label="Filter status">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={cx('pill', status === item.value && 'pill--active')}
            aria-pressed={status === item.value}
            onClick={() => onStatus(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <select className="select" value={courseId} onChange={(event) => onCourse(event.target.value)} aria-label="Filter mata kuliah">
        <option value="">Semua mata kuliah</option>
        {courses.map((course) => (
          <option key={course.id} value={course.id}>{course.courseName} · {course.semesterCode}</option>
        ))}
      </select>
      {onView && (
        <div className="view-toggle" role="group" aria-label="Tampilan">
          <button type="button" className={cx(view === 'list' && 'is-active')} onClick={() => onView('list')} aria-label="Tampilan daftar" aria-pressed={view === 'list'}><List size={17} /></button>
          <button type="button" className={cx(view === 'grid' && 'is-active')} onClick={() => onView('grid')} aria-label="Tampilan kartu" aria-pressed={view === 'grid'}><LayoutGrid size={17} /></button>
        </div>
      )}
    </div>
  );
}
