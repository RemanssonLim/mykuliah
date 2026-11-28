import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { COURSES } from '@/data/courses';
import type { Course } from '@/types';
import { useActivity } from '@/store/ActivityProvider';

const STORAGE_KEY = '@kuliahku/courses/v1';
const COURSE_COLORS: Array<[string, string]> = [
  ['#46515D', '#F0F2F4'], ['#65786A', '#EFF3EF'], ['#8A7047', '#F4F0E8'],
  ['#586F87', '#EFF2F5'], ['#705F70', '#F3F0F3'], ['#68717B', '#F1F2F4'],
];
function normalizeCourses(items: Course[]): Course[] {
  return items.map((course, index) => {
    const [color, softColor] = COURSE_COLORS[index % COURSE_COLORS.length];
    const isLab = course.isLab ?? /^lab\./i.test(course.name);
    return { ...course, category: course.category ?? 'Teknologi Informasi', semesterCode: course.semesterCode ?? '20261', credits: course.credits ?? (isLab ? 1 : 3), isLab, needsValidation: course.needsValidation ?? false, color, softColor };
  });
}
type CourseContextValue = { courses: Course[]; hydrated: boolean; addCourse: (draft: Omit<Course, 'id'>) => void; updateCourse: (id: string, changes: Partial<Course>) => void; deleteCourse: (id: string) => void };
const Context = createContext<CourseContextValue | null>(null);
export function CourseProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>(normalizeCourses(COURSES));
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active) return;
      if (raw) { try { const value: unknown = JSON.parse(raw); if (Array.isArray(value)) setCourses(normalizeCourses(value as Course[])); } catch { /* Use bundled courses if local data is malformed. */ } }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(courses)); }, [courses, hydrated]);
  const addCourse = useCallback((draft: Omit<Course, 'id'>) => { setCourses((items) => { const [color, softColor] = COURSE_COLORS[items.length % COURSE_COLORS.length]; return [...items, { ...draft, color, softColor, id: `course-${Date.now().toString(36)}` }]; }); addActivity('Mata kuliah ditambahkan', draft.name); }, [addActivity]);
  const updateCourse = useCallback((id: string, changes: Partial<Course>) => { setCourses((items) => items.map((item) => item.id === id ? { ...item, ...changes, id } : item)); addActivity('Mata kuliah diperbarui', changes.name ?? id); }, [addActivity]);
  const deleteCourse = useCallback((id: string) => { const name = courses.find((course) => course.id === id)?.name ?? id; setCourses((items) => items.filter((item) => item.id !== id)); addActivity('Mata kuliah dihapus', name); }, [courses, addActivity]);
  const value = useMemo(() => ({ courses, hydrated, addCourse, updateCourse, deleteCourse }), [courses, hydrated, addCourse, updateCourse, deleteCourse]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useCourseStore() { const value = useContext(Context); if (!value) throw new Error('useCourseStore harus dipakai di dalam CourseProvider.'); return value; }
