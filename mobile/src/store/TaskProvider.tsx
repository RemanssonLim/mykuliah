import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { buildSeedTasks } from '@/data/seedTasks';
import type { Task, TaskDraft, TaskStats, TaskStatus } from '@/types';
import { isSameDay } from '@/utils/date';
import { useActivity } from '@/store/ActivityProvider';
import { useSubmissions } from '@/store/SubmissionProvider';

const STORAGE_KEY = '@kuliahku/tasks/v1';

interface TaskContextValue {
  tasks: Task[];
  hydrated: boolean;
  stats: TaskStats;
  upcoming: Task[];
  todayTasks: Task[];
  addTask: (draft: TaskDraft) => string;
  updateTask: (id: string, patch: Partial<TaskDraft>) => void;
  gradeTask: (id: string, score: string, feedback: string) => void;
  setStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
  tasksForCourse: (courseId: string) => Task[];
}

const TaskContext = createContext<TaskContextValue | null>(null);

function sortByDeadline(a: Task, b: Task): number {
  return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
}

function makeId(): string {
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();
  const { deleteForTask } = useSubmissions();

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTasks(parsed as Task[]);
            return;
          }
        }
        setTasks(buildSeedTasks());
      } catch {
        if (mounted) setTasks(buildSeedTasks());
      } finally {
        if (mounted) setHydrated(true);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hydrated]);

  const addTask = useCallback((draft: TaskDraft) => {
    const now = new Date().toISOString();
    const task: Task = {
      ...draft,
      id: makeId(),
      createdAt: now,
      updatedAt: now,
    };
    setTasks((current) => [task, ...current]);
    addActivity('Tugas dibuat', task.title);
    return task.id;
  }, [addActivity]);

  const updateTask = useCallback((id: string, patch: Partial<TaskDraft>) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, ...patch, updatedAt: new Date().toISOString() } : task,
      ),
    );
    addActivity('Tugas diperbarui', id);
  }, [addActivity]);

  const gradeTask = useCallback((id: string, score: string, feedback: string) => {
    setTasks((current) => current.map((task) => task.id === id
      ? { ...task, score, feedback, updatedAt: new Date().toISOString() }
      : task));
    addActivity('Penilaian disimpan', id);
  }, [addActivity]);

  const setStatus = useCallback((id: string, status: TaskStatus) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, status, updatedAt: new Date().toISOString() } : task,
      ),
    );
    addActivity('Status tugas berubah', `${id} · ${status}`);
  }, [addActivity]);

  const deleteTask = useCallback((id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id));
    deleteForTask(id);
    addActivity('Tugas dihapus', id);
  }, [addActivity, deleteForTask]);

  const getTask = useCallback((id: string) => tasks.find((task) => task.id === id), [tasks]);

  const tasksForCourse = useCallback(
    (courseId: string) => tasks.filter((task) => task.courseId === courseId).sort(sortByDeadline),
    [tasks],
  );

  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    const belum = tasks.filter((task) => task.status === 'belum').length;
    const proses = tasks.filter((task) => task.status === 'proses').length;
    const selesai = tasks.filter((task) => task.status === 'selesai').length;
    const now = new Date();
    const dueToday = tasks.filter(
      (task) => task.status !== 'selesai' && isSameDay(task.deadline, now),
    ).length;
    const overdue = tasks.filter(
      (task) => task.status !== 'selesai' && new Date(task.deadline).getTime() < now.getTime(),
    ).length;
    return {
      total,
      belum,
      proses,
      selesai,
      percent: total === 0 ? 0 : Math.round((selesai / total) * 100),
      dueToday,
      overdue,
    };
  }, [tasks]);

  const upcoming = useMemo(
    () => tasks.filter((task) => task.status !== 'selesai').sort(sortByDeadline).slice(0, 4),
    [tasks],
  );

  const todayTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.status !== 'selesai' && isSameDay(task.deadline, new Date()))
        .sort(sortByDeadline),
    [tasks],
  );

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      hydrated,
      stats,
      upcoming,
      todayTasks,
      addTask,
      updateTask,
      gradeTask,
      setStatus,
      deleteTask,
      getTask,
      tasksForCourse,
    }),
    [
      tasks,
      hydrated,
      stats,
      upcoming,
      todayTasks,
      addTask,
      updateTask,
      gradeTask,
      setStatus,
      deleteTask,
      getTask,
      tasksForCourse,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTaskStore(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskStore harus dipakai di dalam TaskProvider.');
  }
  return context;
}
