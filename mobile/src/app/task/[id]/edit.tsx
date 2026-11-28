import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { TaskForm } from '@/components/task/TaskForm';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, spacing } from '@/theme';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getTask, updateTask } = useTaskStore();
  const { showToast } = useToast();
  const task = getTask(id);

  if (!task) {
    return (
      <View style={styles.missing}>
        <Txt variant="h2">Tugas tidak ditemukan</Txt>
        <Txt variant="caption" color={colors.muted}>
          Data tugas mungkin sudah dihapus.
        </Txt>
        <Button label="Kembali" variant="soft" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <TaskForm
      mode="edit"
      initial={task}
      onSubmit={(draft) => {
        updateTask(id, draft);
        showToast('Perubahan tugas berhasil disimpan.', 'success');
        router.back();
      }}
    />
  );
}

const styles = StyleSheet.create({
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.bg,
    padding: spacing.xl,
  },
});
