import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle, BookOpen, ClipboardList, FlaskConical, GraduationCap,
  Layers, Search, SlidersHorizontal, X,
} from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { itemService } from '@/services/itemService';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProgressBar } from '@/components/ProgressBar';
import { useMe } from '@/hooks/useMe';
import { cx, errorMessage } from '@/utils/format';
import { matchesMajor } from '@/utils/major';
import type { Category, Course, DashboardData } from '@/types';

gsap.registerPlugin(ScrollTrigger);

export function CoursesScreen() {
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [ownMajorOnly, setOwnMajorOnly] = useState(true);
  const [search, setSearch] = useState('');

  const pageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const categoriesQuery = useQuery<Category[]>({ queryKey: ['categories'], queryFn: itemService.categories });
  const coursesQuery = useQuery<Course[]>({
    queryKey: ['courses', includeArchived],
    queryFn: () => itemService.courses({ includeArchived }),
  });
  const dashboardQuery = useQuery<DashboardData>({ queryKey: ['dashboard'], queryFn: itemService.dashboard });
  const meQuery = useMe();

  const courses = coursesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const major = meQuery.data?.major?.trim() ?? '';
  const hasMajor = major.length > 0;
  const scopeActive = ownMajorOnly && hasMajor;

  const ownCourses = useMemo(
    () => (hasMajor ? courses.filter((course) => matchesMajor(course.categoryName, major)) : []),
    [courses, hasMajor, major],
  );

  const scopedCourses = useMemo(
    () => (scopeActive ? ownCourses : courses),
    [scopeActive, ownCourses, courses],
  );

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    scopedCourses.forEach((course) => map.set(course.categoryId, (map.get(course.categoryId) ?? 0) + 1));
    return map;
  }, [scopedCourses]);

  const term = search.trim().toLowerCase();

  const filtered = useMemo(
    () => scopedCourses.filter((course) => {
      const inCategory = categoryId === null || course.categoryId === categoryId;
      const matchesSearch = !term
        || course.courseName.toLowerCase().includes(term)
        || course.categoryName.toLowerCase().includes(term);
      return inCategory && matchesSearch;
    }),
    [scopedCourses, categoryId, term],
  );

  const progress = useMemo(
    () => new Map((dashboardQuery.data?.courseProgress ?? []).map((item) => [item.courseId, item])),
    [dashboardQuery.data],
  );

  const activeCategory = categories.find((category) => category.id === categoryId) ?? null;
  const majorFilterLabel = scopeActive ? 'Mata kuliah saya' : 'Semua jurusan';
  const labCount = filtered.filter((course) => Number(course.isLab) === 1).length;
  const totalCredits = filtered.reduce((total, course) => total + Number(course.credits || 0), 0);
  const visibleKey = filtered.map((course) => course.id).join('|');

  // Fade halus tanpa menggeser posisi konten.
  useLayoutEffect(() => {
    const scope = pageRef.current;
    if (!scope) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-anim="hero-copy"], [data-anim="hero-panel"], [data-anim="toolbar"], [data-anim="rail"]', {
        opacity: 0,
        duration: .35,
        stagger: .05,
        ease: 'power1.out',
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  // Kartu hanya fade-in singkat, tanpa translate/scale.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-course-card]', grid);
      if (!cards.length) return;

      gsap.fromTo(cards,
        { opacity: 0 },
        {
          opacity: 1,
          duration: .3,
          ease: 'power1.out',
          stagger: .015,
          overwrite: true,
          clearProps: 'opacity',
          scrollTrigger: { trigger: grid, start: 'top 96%', once: true },
        },
      );
    }, grid);

    return () => ctx.revert();
  }, [visibleKey, scopeActive, categoryId]);

  if (coursesQuery.isError) {
    return <ErrorState message={errorMessage(coursesQuery.error)} onRetry={() => void coursesQuery.refetch()} />;
  }

  const isLoading = coursesQuery.isLoading;
  const emptyAction = (
    <div className="row gap-sm wrap" style={{ justifyContent: 'center' }}>
      {scopeActive && (
        <button
          type="button"
          className="btn btn--soft btn--sm"
          onClick={() => { setOwnMajorOnly(false); setCategoryId(null); }}
        >
          Tampilkan semua jurusan
        </button>
      )}
      {(categoryId !== null || search) && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setCategoryId(null); setSearch(''); }}>
          Hapus filter
        </button>
      )}
    </div>
  );

  return (
    <div className="courses-page" ref={pageRef}>
      <section className="courses-hero" aria-labelledby="courses-title">
        <div className="courses-hero__copy" data-anim="hero-copy">
          <span className="courses-eyebrow">
            <span className="courses-eyebrow__dot" aria-hidden />
            Katalog akademik
          </span>
          <h1 className="courses-hero__title" id="courses-title">Mata Kuliah</h1>
          <p className="courses-hero__lead">
            Seluruh mata kuliah lintas jurusan. Centang “Mata kuliah saya” untuk hanya menampilkan jurusan Anda.
          </p>
          <div className="courses-hero__stats">
            <div className="courses-stat">
              <span className="courses-stat__value">{filtered.length}</span>
              <span className="courses-stat__label">Mata kuliah</span>
            </div>
            <div className="courses-stat">
              <span className="courses-stat__value">{labCount}</span>
              <span className="courses-stat__label">Praktikum</span>
            </div>
            <div className="courses-stat">
              <span className="courses-stat__value">{totalCredits}</span>
              <span className="courses-stat__label">Total SKS</span>
            </div>
          </div>
        </div>

        <div className="courses-hero__panel" data-anim="hero-panel">
          <div className="courses-panel__head">
            <div>
              <div className="courses-panel__title">Cakupan katalog</div>
              <div className="courses-panel__sub">{scopeActive ? major : hasMajor ? 'Seluruh jurusan' : 'Jurusan belum diisi'}</div>
            </div>
          </div>

          <label className={cx('major-switch', !hasMajor && 'is-disabled')}>
            <input
              type="checkbox"
              checked={scopeActive}
              disabled={!hasMajor}
              onChange={(event) => {
                setOwnMajorOnly(event.target.checked);
                setCategoryId(null);
              }}
            />
            <span className="major-switch__text">
              <strong>{scopeActive ? 'Mata kuliah saya' : 'Semua jurusan'}</strong>
              <small>{scopeActive ? `${ownCourses.length} mata kuliah` : `${courses.length} mata kuliah`}</small>
            </span>
            <span className="major-switch__track" aria-hidden><span className="major-switch__thumb" /></span>
          </label>
        </div>
      </section>

      <div className="courses-toolbar" data-anim="toolbar">
        <div className="courses-search">
          <Search size={16} aria-hidden />
          <label className="sr-only" htmlFor="course-search">Cari mata kuliah</label>
          <input
            id="course-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari mata kuliah atau jurusan…"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Hapus keyword">
              <X size={14} />
            </button>
          )}
        </div>

        <label className="mini-check">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) => setIncludeArchived(event.target.checked)}
          />
          <Layers size={14} aria-hidden />
          Tampilkan arsip
        </label>

        <span className="courses-toolbar__count"><strong>{filtered.length}</strong> hasil</span>
      </div>

      <div className="category-layout category-layout--premium">
        <Card className="category-rail category-rail--premium" data-anim="rail">
          <div className="rail-head">
            <span><SlidersHorizontal size={13} aria-hidden /> Jurusan</span>
            <span>{categories.length}</span>
          </div>

          <button
            type="button"
            className={cx('category-rail__item', categoryId === null && 'is-active')}
            onClick={() => setCategoryId(null)}
          >
            <span className="ellipsis">Semua jurusan</span>
            <span className="category-rail__count">{scopedCourses.length}</span>
          </button>

          {categories.map((category) => {
            const count = counts.get(category.id) ?? 0;
            return (
              <button
                key={category.id}
                type="button"
                className={cx('category-rail__item', categoryId === category.id && 'is-active', count === 0 && 'is-empty')}
                onClick={() => { setOwnMajorOnly(false); setCategoryId(category.id); }}
                title={category.isArchiveOrNonProdi ? 'Kategori arsip / non-prodi' : undefined}
              >
                <span className="ellipsis">{category.name}</span>
                <span className="category-rail__count">{count}</span>
              </button>
            );
          })}

        </Card>

        <div>
          <div className="courses-result">
            <div>
              <div className="courses-result__eyebrow">{majorFilterLabel}</div>
              <h2 className="courses-result__title">
                {filtered.length} mata kuliah{activeCategory ? ` · ${activeCategory.name}` : ''}
              </h2>
            </div>
            <div className="courses-result__chips">
              {activeCategory && (
                <span className="courses-chip">
                  {activeCategory.name}
                  <button type="button" onClick={() => setCategoryId(null)} aria-label="Hapus filter jurusan">
                    <X size={12} />
                  </button>
                </span>
              )}
              {term && (
                <span className="courses-chip">
                  “{search.trim()}”
                  <button type="button" onClick={() => setSearch('')} aria-label="Hapus pencarian">
                    <X size={12} />
                  </button>
                </span>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid--courses" aria-busy="true" aria-label="Memuat mata kuliah">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="course-card course-card--premium course-skeleton" key={index}>
                  <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 11 }} />
                  <div className="skeleton" style={{ height: 10, width: '42%' }} />
                  <div className="skeleton" style={{ height: 16, width: '86%' }} />
                  <div className="skeleton" style={{ height: 10, width: '62%' }} />
                  <div className="skeleton" style={{ height: 7, width: '100%', marginTop: 'auto' }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <EmptyState
                title="Tidak ada mata kuliah"
                description={scopeActive
                  ? 'Jurusanmu belum punya mata kuliah pada filter ini. Coba tampilkan semua jurusan.'
                  : 'Coba pilih jurusan lain atau hapus kata kunci pencarian.'}
                action={emptyAction}
              />
            </Card>
          ) : (
            <div className="grid grid--courses" ref={gridRef}>
              {filtered.map((course) => {
                const item = progress.get(course.id);
                const percent = item?.percent ?? 0;
                const isLab = Number(course.isLab) === 1;
                const isOwn = hasMajor && matchesMajor(course.categoryName, major);

                return (
                  <Card
                    key={course.id}
                    className={cx('course-card', 'course-card--premium', 'card--hover', isOwn && 'course-card--own')}
                    data-course-card
                  >
                    <div className="course-card__top">
                      <div className="course-card__icon">
                        {isLab ? <FlaskConical size={20} aria-hidden /> : <BookOpen size={20} aria-hidden />}
                      </div>
                      <div className="course-card__badges">
                        <span className="badge badge--primary">Semester {course.semesterCode}</span>
                        {isLab && <span className="badge badge--info">Lab.</span>}
                        {isOwn && !scopeActive && <span className="badge badge--success">Jurusanmu</span>}
                      </div>
                    </div>

                    <div className="course-card__body">
                      <div className="course-card__code">
                        <span>{course.categoryName}</span>
                        <span className="course-card__dot" aria-hidden />
                        <span>{course.credits} SKS</span>
                      </div>
                      <h3 className="course-card__name">{course.courseName}</h3>
                      <div className="course-card__lecturer">
                        <GraduationCap size={13} aria-hidden />
                        <span className="ellipsis">{course.lecturerName ?? 'Pengampu belum diisi'}</span>
                      </div>
                    </div>

                    {Number(course.needsValidation) === 1 && (
                      <div className="badge badge--warning course-card__validation">
                        <AlertCircle size={12} aria-hidden /> Perlu validasi
                      </div>
                    )}

                    <div className="course-card__foot">
                      <div className="spread small muted mb-sm">
                        <span className="row gap-sm"><ClipboardList size={13} aria-hidden /> {course.taskCount ?? 0} tugas</span>
                        <span className={cx('course-card__percent', percent >= 100 && 'is-done')}>
                          {item ? `${percent}% selesai` : 'Belum ada progres'}
                        </span>
                      </div>
                      <ProgressBar value={percent} />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
