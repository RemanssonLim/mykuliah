import { useRouter } from 'expo-router';

import { TaskForm } from '@/components/task/TaskForm';
import { useToast } from '@/components/ToastProvider';
import { useTaskStore } from '@/store/TaskProvider';

export default function NewTaskScreen() {
  const router = useRouter();
  const { addTask } = useTaskStore();
  const { showToast } = useToast();

  return (
    <TaskForm
      mode="create"
      onSubmit={(draft) => {
        addTask(draft);
        showToast('Tugas berhasil ditambahkan.', 'success');
        router.back();
      }}
    />
  );
}
