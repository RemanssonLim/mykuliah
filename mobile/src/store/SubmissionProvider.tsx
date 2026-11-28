import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useActivity } from '@/store/ActivityProvider';
import type { StudentProfile } from '@/store/ProfileProvider';

export type SubmissionStatus = 'submitted' | 'revision_needed' | 'completed';
export type AssignmentSubmission = {
  id: string;
  taskId: string;
  studentId: string;
  studentName: string;
  studentNpm: string;
  submittedAt: string;
  status: SubmissionStatus;
  url?: string;
  uri?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  score?: string;
  feedback?: string;
};
const STORAGE_KEY = '@kuliahku/submissions/v1';
type SubmissionDraft = Pick<AssignmentSubmission, 'url' | 'uri' | 'fileName' | 'fileSize' | 'mimeType'>;
type ContextValue = {
  submissions: AssignmentSubmission[];
  forTask: (taskId: string) => AssignmentSubmission[];
  forStudent: (taskId: string, studentId: string) => AssignmentSubmission | undefined;
  submit: (taskId: string, student: Pick<StudentProfile, 'id' | 'name' | 'npm'>, draft: SubmissionDraft) => void;
  grade: (id: string, status: SubmissionStatus, score: string, feedback: string) => void;
  deleteForTask: (taskId: string) => void;
};
const Context = createContext<ContextValue | null>(null);

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const { addActivity } = useActivity();
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active || !raw) return;
      try { const parsed: unknown = JSON.parse(raw); if (Array.isArray(parsed)) setSubmissions(parsed as AssignmentSubmission[]); } catch { /* Ignore unreadable old local data. */ }
    }).catch(() => undefined).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(submissions)); }, [submissions, hydrated]);
  const forTask = useCallback((taskId: string) => submissions.filter((item) => item.taskId === taskId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)), [submissions]);
  const forStudent = useCallback((taskId: string, studentId: string) => submissions.find((item) => item.taskId === taskId && item.studentId === studentId), [submissions]);
  const submit = useCallback((taskId: string, student: Pick<StudentProfile, 'id' | 'name' | 'npm'>, draft: SubmissionDraft) => {
    const existing = submissions.find((item) => item.taskId === taskId && item.studentId === student.id);
    const item: AssignmentSubmission = { id: existing?.id ?? `submission-${Date.now().toString(36)}`, taskId, studentId: student.id, studentName: student.name, studentNpm: student.npm, submittedAt: new Date().toISOString(), status: 'submitted', ...draft };
    setSubmissions((items) => [item, ...items.filter((entry) => entry.id !== existing?.id)]);
    addActivity(existing ? 'Pengumpulan diperbarui' : 'Tugas dikumpulkan', `${student.name} · ${draft.fileName ?? draft.url ?? taskId}`);
  }, [submissions, addActivity]);
  const grade = useCallback((id: string, status: SubmissionStatus, score: string, feedback: string) => {
    const item = submissions.find((entry) => entry.id === id);
    setSubmissions((items) => items.map((entry) => entry.id === id ? { ...entry, status, score: status === 'completed' ? score : '', feedback, submittedAt: entry.submittedAt } : entry));
    if (item) addActivity(status === 'revision_needed' ? 'Revisi diminta' : 'Pengumpulan dinilai', `${item.studentName} · ${item.studentNpm}`);
  }, [submissions, addActivity]);
  const deleteForTask = useCallback((taskId: string) => {
    setSubmissions((items) => items.filter((item) => item.taskId !== taskId));
  }, []);
  const value = useMemo(() => ({ submissions, forTask, forStudent, submit, grade, deleteForTask }), [submissions, forTask, forStudent, submit, grade, deleteForTask]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useSubmissions() {
  const value = useContext(Context); if (!value) throw new Error('useSubmissions harus dipakai di dalam SubmissionProvider.'); return value;
}
