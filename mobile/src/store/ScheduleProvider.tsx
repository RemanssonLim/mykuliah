import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useActivity } from '@/store/ActivityProvider';
import { useCourseStore } from '@/store/CourseProvider';
import type { Schedule } from '@/types';

const STORAGE_KEY = '@kuliahku/schedules/v2';
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function splitCourseTime(value: string): [string, string] {
  const parts = value.split(/[–—-]/).map((part) => part.trim().replace('.', ':'));
  const valid = (part?: string) => Boolean(part && /^([01]\d|2[0-3]):[0-5]\d$/.test(part));
  return [valid(parts[0]) ? parts[0] : '08:00', valid(parts[1]) ? parts[1] : '09:40'];
}

function buildSeedSchedules(courses: ReturnType<typeof useCourseStore>['courses']): Schedule[] {
  const slotTimes: { start: string; end: string }[] = [
    { start: '06:00', end: '08:00' },
    { start: '08:15', end: '10:15' },
  ];
  return courses.flatMap((course, index) => {
    const dayIndex = Math.floor(index / slotTimes.length) % DAYS.length;
    const slotIndex = index % slotTimes.length;
    return {
      id: `schedule-seed-${course.id}`,
      courseId: course.id,
      moduleNo: 1,
      moduleTitle: course.name,
      dayOfWeek: DAYS[dayIndex],
      startTime: slotTimes[slotIndex].start,
      endTime: slotTimes[slotIndex].end,
      room: course.room || 'Belum ditentukan',
    };
  });
}

type ScheduleDraft = Omit<Schedule, 'id'>;
type ScheduleContextValue = {
  schedules: Schedule[];
  hydrated: boolean;
  addSchedule: (draft: ScheduleDraft) => string;
  updateSchedule: (id: string, changes: Partial<ScheduleDraft>) => void;
  deleteSchedule: (id: string) => void;
  schedulesForCourse: (courseId: string) => Schedule[];
};
const Context = createContext<ScheduleContextValue | null>(null);

export function ScheduleProvider({ children }: { children: ReactNode }) {
  const { courses, hydrated: coursesHydrated, updateCourse } = useCourseStore();
  const { addActivity } = useActivity();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [seedPending, setSeedPending] = useState(false);
  const [readyToPersist, setReadyToPersist] = useState(false);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active) return;
      if (raw !== null) {
        try {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSchedules(parsed as Schedule[]);
            setReadyToPersist(true);
          } else setSeedPending(true);
        } catch { setSeedPending(true); }
      } else setSeedPending(true);
    }).catch(() => { if (active) setSeedPending(true); }).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!loaded || !coursesHydrated || !seedPending) return;
    setSchedules(buildSeedSchedules(courses));
    setSeedPending(false);
    setReadyToPersist(true);
  }, [loaded, coursesHydrated, seedPending, courses]);

  useEffect(() => {
    if (readyToPersist) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
  }, [schedules, readyToPersist]);

  const addSchedule = useCallback((draft: ScheduleDraft) => {
    const id = `schedule-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setSchedules((items) => [...items, { ...draft, id }]);
    updateCourse(draft.courseId, { day: draft.dayOfWeek, time: `${draft.startTime}–${draft.endTime}`, room: draft.room });
    const courseName = courses.find((course) => course.id === draft.courseId)?.name ?? draft.courseId;
    addActivity('Jadwal ditambahkan', `${courseName} · Pertemuan ${draft.moduleNo}: ${draft.moduleTitle}`);
    return id;
  }, [courses, updateCourse, addActivity]);

  const updateSchedule = useCallback((id: string, changes: Partial<ScheduleDraft>) => {
    const existing = schedules.find((item) => item.id === id);
    if (!existing) return;
    const next = { ...existing, ...changes, id };
    setSchedules((items) => items.map((item) => item.id === id ? next : item));
    updateCourse(next.courseId, { day: next.dayOfWeek, time: `${next.startTime}–${next.endTime}`, room: next.room });
    addActivity('Jadwal diperbarui', `${next.moduleTitle} · Pertemuan ${next.moduleNo}`);
  }, [schedules, updateCourse, addActivity]);

  const deleteSchedule = useCallback((id: string) => {
    const item = schedules.find((schedule) => schedule.id === id);
    if (!item) return;
    setSchedules((items) => items.filter((schedule) => schedule.id !== id));
    const courseName = courses.find((course) => course.id === item.courseId)?.name ?? item.courseId;
    addActivity('Jadwal dihapus', `${courseName} · Pertemuan ${item.moduleNo}`);
  }, [schedules, courses, addActivity]);

  const schedulesForCourse = useCallback((courseId: string) => schedules
    .filter((item) => item.courseId === courseId)
    .sort((a, b) => a.moduleNo - b.moduleNo || a.startTime.localeCompare(b.startTime)), [schedules]);

  const value = useMemo(() => ({ schedules, hydrated: readyToPersist, addSchedule, updateSchedule, deleteSchedule, schedulesForCourse }), [schedules, readyToPersist, addSchedule, updateSchedule, deleteSchedule, schedulesForCourse]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useScheduleStore() {
  const value = useContext(Context);
  if (!value) throw new Error('useScheduleStore harus dipakai di dalam ScheduleProvider.');
  return value;
}
