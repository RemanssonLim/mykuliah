import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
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
import { useToast } from '@/components/ToastProvider';
import { COURSES } from '@/data/courses';
import { useCourseStore } from '@/store/CourseProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { categoryMeta, colors, fonts, radius, spacing } from '@/theme';
import type { Task, TaskAttachment, TaskCategory, TaskDraft } from '@/types';
import { courseIcon } from '@/utils/courseIcon';
import { formatDateLong, formatTime } from '@/utils/date';

type Mode = 'create' | 'edit';

interface TaskFormProps {
  mode: Mode;
  initial?: Task;
  onSubmit: (draft: TaskDraft) => void;
}

const CATEGORIES: TaskCategory[] = ['harian', 'pr', 'proyek', 'jobsheet'];
const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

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
  const { courses } = useCourseStore();
  const { schedules } = useScheduleStore();
  const { showToast } = useToast();
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [targetClass, setTargetClass] = useState(initial?.targetClass ?? '');
  const [attachments, setAttachments] = useState<TaskAttachment[]>(initial?.attachments ?? []);
  const [courseId, setCourseId] = useState(initial?.courseId ?? 'pemweb');
  const [labScheduleId, setLabScheduleId] = useState(initial?.labScheduleId ?? '');
  const [category, setCategory] = useState<TaskCategory>(initial?.category ?? 'harian');
  const [deadline, setDeadline] = useState<Date>(
    initial ? new Date(initial.deadline) : defaultDeadline(),
  );
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [focused, setFocused] = useState<'title' | 'description' | null>(null);
  const [errors, setErrors] = useState<{ title?: string; deadline?: string }>({});
  const relatedSchedules = schedules.filter((schedule) => schedule.courseId === courseId).sort((a, b) => a.moduleNo - b.moduleNo || a.startTime.localeCompare(b.startTime));
  const [courseSearch, setCourseSearch] = useState('');
  const allCourses = courses.length ? courses : COURSES;
  const filteredCourses = allCourses.filter((item) => item.name.toLowerCase().includes(courseSearch.toLowerCase()));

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

  const pickAttachments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: true, copyToCacheDirectory: true });
      if (result.canceled) return;
      const accepted: TaskAttachment[] = [];
      const tooLarge: string[] = [];
      for (const asset of result.assets) {
        if ((asset.size ?? 0) > MAX_ATTACHMENT_BYTES) { tooLarge.push(asset.name); continue; }
        if (attachments.some((item) => item.uri === asset.uri) || accepted.some((item) => item.uri === asset.uri)) continue;
        accepted.push({ id: `attachment-${Date.now().toString(36)}-${accepted.length}`, name: asset.name, uri: asset.uri, size: asset.size, mimeType: asset.mimeType });
      }
      if (tooLarge.length) showToast(`${tooLarge.length} berkas melebihi batas ukuran 25 MB.`, 'error');
      setAttachments((current) => [...current, ...accepted]);
    } catch { showToast('Berkas tidak dapat dibuka.', 'error'); }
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

    const selectedCourse = allCourses.find((item) => item.id === courseId);

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      targetClass: targetClass.trim() || undefined,
      targetMajor: selectedCourse?.category,
      attachments,
      courseId,
      labScheduleId: labScheduleId || undefined,
      category,
      deadline: deadline.toISOString(),
      status: initial?.status ?? 'belum',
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
              <TextInput
                value={courseSearch}
                onChangeText={setCourseSearch}
                placeholder="Cari mata kuliah..."
                placeholderTextColor={colors.mutedLight}
                style={styles.courseSearchInput}
                returnKeyType="search"
              />
              <View style={styles.courseGrid}>
                {filteredCourses.map((item) => {
                  const active = item.id === courseId;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => { setCourseId(item.id); if (!schedules.some((schedule) => schedule.id === labScheduleId && schedule.courseId === item.id)) setLabScheduleId(''); }}
                      style={[
                        styles.courseOption,
                        active && {
                          borderColor: item.color,
                          backgroundColor: item.softColor,
                        },
                      ]}
                    >
                      <Ionicons name={courseIcon(item)} size={14} color={active ? item.color : colors.muted} />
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

            <FormField label="Pertemuan terkait (opsional)" hint="Pilih sesi jadwal yang menjadi acuan tugas ini.">
              <View style={styles.scheduleChoices}>
                <Pressable onPress={() => setLabScheduleId('')} style={[styles.scheduleChoice, !labScheduleId && styles.scheduleChoiceActive]}>
                  <Txt variant="tiny" color={!labScheduleId ? colors.primary : colors.textSoft}>Tanpa pertemuan</Txt>
                </Pressable>
                {relatedSchedules.map((schedule) => <Pressable key={schedule.id} onPress={() => setLabScheduleId(schedule.id)} style={[styles.scheduleChoice, labScheduleId === schedule.id && styles.scheduleChoiceActive]}>
                  <Txt variant="tiny" color={labScheduleId === schedule.id ? colors.primary : colors.textSoft} numberOfLines={2}>Pertemuan {schedule.moduleNo}: {schedule.moduleTitle}</Txt>
                  <Txt variant="tiny" color={colors.muted}>{schedule.dayOfWeek} · {schedule.startTime}</Txt>
                </Pressable>)}
                {relatedSchedules.length === 0 ? <Txt variant="tiny" color={colors.muted}>Belum ada jadwal untuk mata kuliah ini.</Txt> : null}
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

            <FormField label="Target kelas (opsional)" hint="Kosongkan jika tugas berlaku untuk semua kelas.">
              <TextInput value={targetClass} onChangeText={setTargetClass} placeholder="Contoh: 3TIMA" placeholderTextColor={colors.mutedLight} style={styles.input} maxLength={40} />
            </FormField>

            <FormField label="Lampiran dosen" hint="Pilih berkas instruksi atau bahan ajar, maksimal 25 MB per berkas.">
              <Button label="Pilih berkas" variant="soft" icon="attach-outline" onPress={() => void pickAttachments()} />
              {attachments.map((attachment) => <View key={attachment.id} style={styles.attachment}>
                <Ionicons name="document-text-outline" size={17} color={colors.primary} />
                <View style={styles.attachmentCopy}><Txt variant="captionMedium" numberOfLines={1}>{attachment.name}</Txt><Txt variant="tiny" color={colors.muted}>{attachment.size ? `${(attachment.size / 1024 / 1024).toFixed(1)} MB` : 'Berkas lokal'}</Txt></View>
                <Pressable accessibilityLabel={`Hapus lampiran ${attachment.name}`} onPress={() => setAttachments((items) => items.filter((item) => item.id !== attachment.id))} style={styles.removeAttachment}><Ionicons name="close" size={16} color={colors.muted} /></Pressable>
              </View>)}
            </FormField>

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
  courseSearchInput: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.sm,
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
  scheduleChoices: { gap: 6 },
  scheduleChoice: { gap: 2, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
  scheduleChoiceActive: { borderColor: colors.primaryBorder, backgroundColor: colors.primarySoft },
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
  attachment: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 50, paddingHorizontal: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  attachmentCopy: { flex: 1, gap: 2 },
  removeAttachment: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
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
