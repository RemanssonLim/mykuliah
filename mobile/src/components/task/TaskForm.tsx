import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { COURSES } from '@/data/courses';
import { categoryMeta, colors, fonts, radius, spacing, statusMeta } from '@/theme';
import type { Task, TaskCategory, TaskDraft, TaskStatus } from '@/types';
import { formatDateLong, formatTime } from '@/utils/date';

type Mode = 'create' | 'edit';

interface TaskFormProps {
  mode: Mode;
  initial?: Task;
  onSubmit: (draft: TaskDraft) => void;
}

const CATEGORIES: TaskCategory[] = ['harian', 'pr', 'proyek', 'jobsheet'];
const STATUSES: TaskStatus[] = ['belum', 'proses', 'selesai'];

function defaultDeadline(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(23, 59, 0, 0);
  return date;
}

function withTime(base: Date, hour: number, minute: number): Date {
  const next = new Date(base);
  next.setHours(hour, minute, 0, 0);
  return next;
}

export function TaskForm({ mode, initial, onSubmit }: TaskFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [courseId, setCourseId] = useState(initial?.courseId ?? 'pemweb');
  const [category, setCategory] = useState<TaskCategory>(initial?.category ?? 'harian');
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? 'belum');
  const [deadline, setDeadline] = useState<Date>(
    initial ? new Date(initial.deadline) : defaultDeadline(),
  );
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [focused, setFocused] = useState<'title' | 'description' | null>(null);
  const [errors, setErrors] = useState<{ title?: string; deadline?: string }>({});

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    setShowDate(false);
    if (event.type !== 'set' || !selected) return;
    setDeadline((current) => {
      const next = new Date(current);
      next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      return next;
    });
    setErrors((current) => ({ ...current, deadline: undefined }));
  };

  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    setShowTime(false);
    if (event.type !== 'set' || !selected) return;
    setDeadline((current) => withTime(current, selected.getHours(), selected.getMinutes()));
  };

  const quickDate = (days: number) => {
    const next = new Date();
    next.setDate(next.getDate() + days);
    next.setHours(23, 59, 0, 0);
    setDeadline(next);
    setErrors((current) => ({ ...current, deadline: undefined }));
  };

  const handleSubmit = () => {
    const nextErrors: { title?: string; deadline?: string } = {};
    if (title.trim().length < 3) {
      nextErrors.title = 'Judul tugas minimal 3 karakter.';
    }
    if (mode === 'create' && deadline.getTime() < Date.now()) {
      nextErrors.deadline = 'Deadline tidak boleh di masa lalu.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      courseId,
      category,
      deadline: deadline.toISOString(),
      status,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <ScreenHeader
        title={mode === 'create' ? 'Tambah Tugas' : 'Edit Tugas'}
        subtitle={mode === 'create' ? 'Buat tugas baru untuk daftar kuliahmu' : 'Perbarui detail tugas'}
        close={mode === 'create'}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <Card style={styles.formCard}>
            <FormField
              label="Judul tugas"
              required
              error={errors.title}
              hint="Contoh: PR: Halaman Profil"
            >
              <TextInput
                value={title}
                onChangeText={(value) => {
                  setTitle(value);
                  if (errors.title) setErrors((current) => ({ ...current, title: undefined }));
                }}
                onFocus={() => setFocused('title')}
                onBlur={() => setFocused(null)}
                placeholder="Tulis judul tugas..."
                placeholderTextColor={colors.mutedLight}
                style={[
                  styles.input,
                  focused === 'title' && styles.inputFocused,
                  Boolean(errors.title) && styles.inputError,
                ]}
                maxLength={120}
              />
            </FormField>

            <FormField label="Mata kuliah" required>
              <View style={styles.courseGrid}>
                {COURSES.map((item) => {
                  const active = item.id === courseId;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setCourseId(item.id)}
                      style={[
                        styles.courseOption,
                        active && {
                          borderColor: item.color,
                          backgroundColor: item.softColor,
                        },
                      ]}
                    >
                      <View style={[styles.courseDot, { backgroundColor: item.color }]} />
                      <Txt
                        variant="tiny"
                        color={active ? item.color : colors.textSoft}
                        numberOfLines={2}
                        style={styles.courseOptionText}
                      >
                        {item.name}
                      </Txt>
                      {active ? (
                        <Ionicons name="checkmark-circle" size={15} color={item.color} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </FormField>

            <FormField label="Kategori" required>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((item) => {
                  const meta = categoryMeta[item];
                  const active = item === category;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setCategory(item)}
                      style={[
                        styles.categoryOption,
                        active && { borderColor: meta.color, backgroundColor: meta.soft },
                      ]}
                    >
                      <View
                        style={[
                          styles.categoryIcon,
                          { backgroundColor: active ? colors.surface : meta.soft },
                        ]}
                      >
                        <Ionicons
                          name={meta.icon as ComponentProps<typeof Ionicons>['name']}
                          size={17}
                          color={meta.color}
                        />
                      </View>
                      <View style={styles.categoryText}>
                        <Txt variant="tiny" color={active ? meta.color : colors.textSoft}>
                          {meta.label}
                        </Txt>
                      </View>
                      {active ? (
                        <Ionicons name="checkmark" size={14} color={meta.color} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </FormField>

            <FormField label="Deadline" required error={errors.deadline}>
              <View style={styles.deadlineRow}>
                <Pressable
                  onPress={() => setShowDate(true)}
                  style={({ pressed }) => [styles.deadlineField, pressed && styles.fieldPressed]}
                >
                  <Ionicons name="calendar-outline" size={17} color={colors.primary} />
                  <View style={styles.deadlineText}>
                    <Txt variant="tiny" color={colors.muted}>
                      Tanggal
                    </Txt>
                    <Txt variant="bodySemibold" numberOfLines={1} style={styles.deadlineValue}>
                      {formatDateLong(deadline)}
                    </Txt>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => setShowTime(true)}
                  style={({ pressed }) => [styles.timeField, pressed && styles.fieldPressed]}
                >
                  <Ionicons name="time-outline" size={17} color={colors.primary} />
                  <Txt variant="bodySemibold" style={styles.timeValue}>
                    {formatTime(deadline)}
                  </Txt>
                </Pressable>
              </View>

              <View style={styles.quickRow}>
                {[
                  { label: 'Hari ini', days: 0 },
                  { label: 'Besok', days: 1 },
                  { label: '3 hari', days: 3 },
                  { label: '1 minggu', days: 7 },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => quickDate(item.days)}
                    style={({ pressed }) => [styles.quickChip, pressed && { opacity: 0.8 }]}
                  >
                    <Txt variant="tiny" color={colors.primary}>
                      {item.label}
                    </Txt>
                  </Pressable>
                ))}
              </View>

              {showDate ? (
                <DateTimePicker
                  value={deadline}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={new Date()}
                  onChange={handleDateChange}
                />
              ) : null}
              {showTime ? (
                <DateTimePicker
                  value={deadline}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleTimeChange}
                />
              ) : null}
            </FormField>

            <FormField
              label="Catatan / deskripsi"
              hint="Tulis instruksi, tautan referensi, atau detail pengerjaan."
            >
              <TextInput
                value={description}
                onChangeText={setDescription}
                onFocus={() => setFocused('description')}
                onBlur={() => setFocused(null)}
                placeholder="Tulis detail tugas di sini..."
                placeholderTextColor={colors.mutedLight}
                style={[
                  styles.input,
                  styles.textarea,
                  focused === 'description' && styles.inputFocused,
                ]}
                multiline
                textAlignVertical="top"
                maxLength={600}
              />
            </FormField>

            {mode === 'edit' ? (
              <FormField label="Status pengerjaan">
                <View style={styles.statusRow}>
                  {STATUSES.map((item) => {
                    const meta = statusMeta[item];
                    const active = item === status;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setStatus(item)}
                        style={[
                          styles.statusOption,
                          active && { borderColor: meta.dot, backgroundColor: meta.soft },
                        ]}
                      >
                        <View style={[styles.statusDot, { backgroundColor: meta.dot }]} />
                        <Txt variant="tiny" color={active ? meta.color : colors.muted}>
                          {meta.label}
                        </Txt>
                      </Pressable>
                    );
                  })}
                </View>
              </FormField>
            ) : null}
          </Card>

          <View style={styles.preview}>
            <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
            <Txt variant="tiny" color={colors.muted} style={styles.previewText}>
              Tugas akan disimpan di perangkat ini dan langsung tampil di Beranda serta daftar Tugas.
            </Txt>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label={mode === 'create' ? 'Simpan Tugas' : 'Simpan Perubahan'}
            icon={mode === 'create' ? 'add-circle-outline' : 'save-outline'}
            onPress={handleSubmit}
            fullWidth
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  formCard: {
    gap: spacing.xl,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  textarea: {
    minHeight: 112,
    paddingTop: 12,
  },
  courseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  courseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '48.5%',
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  courseDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  courseOptionText: {
    flex: 1,
    lineHeight: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    width: '48.5%',
    minHeight: 46,
    padding: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  categoryIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    flex: 1,
  },
  deadlineRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  deadlineField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
    backgroundColor: colors.surface,
  },
  timeField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  fieldPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  deadlineText: {
    flex: 1,
    gap: 1,
  },
  deadlineValue: {
    fontSize: 12.5,
  },
  timeValue: {
    fontSize: 13,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingHorizontal: 2,
  },
  previewText: {
    flex: 1,
    lineHeight: 17,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
