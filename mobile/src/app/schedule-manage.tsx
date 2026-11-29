import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import type { Schedule } from '@/types';
import { courseIcon } from '@/utils/courseIcon';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
type Draft = Omit<Schedule, 'id' | 'moduleNo'> & { moduleNo: string };

export default function ScheduleManageScreen() {
  const router = useRouter();
  const { courses } = useCourseStore();
  const { schedules, addSchedule, updateSchedule, deleteSchedule } = useScheduleStore();
  const { showToast } = useToast();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [draft, setDraft] = useState<Draft>(() => ({ courseId: courses[0]?.id ?? '', moduleNo: '1', moduleTitle: '', dayOfWeek: 'Senin', startTime: '08:00', endTime: '09:40', room: '', targetClass: '' }));
  const [editing, setEditing] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Schedule | null>(null);
  const orderedSchedules = useMemo(() => [...schedules].sort((a, b) => DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek) || a.startTime.localeCompare(b.startTime) || a.moduleNo - b.moduleNo), [schedules]);

  const styles = useMemo(() => StyleSheet.create({
    heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    form: { gap: spacing.md, marginBottom: spacing.lg },
    field: { flex: 1, gap: 6 },
    row: { flexDirection: 'row', gap: spacing.sm },
    choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    choice: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 5, justifyContent: 'center', paddingHorizontal: 10, borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, backgroundColor: c.surface },
    choiceActive: { borderColor: c.primaryBorder, backgroundColor: c.primarySoft },
    input: { minHeight: 43, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 11, color: c.text, backgroundColor: c.surface },
    actions: { flexDirection: 'row', gap: spacing.sm },
    actionButton: { flex: 1 },
    scheduleCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
    courseIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    timeBlock: { minWidth: 48, alignItems: 'center', gap: 2 },
    rule: { width: 3, alignSelf: 'stretch', borderRadius: radius.pill, backgroundColor: c.primary },
    copy: { flex: 1, gap: 3 },
    iconActions: { gap: 3 },
    iconButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  }), [c]);

  const openNew = () => {
    setDraft({ courseId: courses[0]?.id ?? '', moduleNo: '1', moduleTitle: '', dayOfWeek: 'Senin', startTime: '08:00', endTime: '09:40', room: '', targetClass: '' });
    setEditing(null);
    setFormOpen(true);
  };
  const edit = (item: Schedule) => {
    setDraft({ courseId: item.courseId, moduleNo: String(item.moduleNo), moduleTitle: item.moduleTitle, dayOfWeek: item.dayOfWeek, startTime: item.startTime, endTime: item.endTime, room: item.room, targetClass: item.targetClass ?? '' });
    setEditing(item.id);
    setFormOpen(true);
  };
  const save = () => {
    const moduleNo = Number(draft.moduleNo);
    if (!draft.courseId || !courses.some((course) => course.id === draft.courseId)) { showToast('Pilih mata kuliah.', 'error'); return; }
    if (!Number.isInteger(moduleNo) || moduleNo < 1) { showToast('Nomor pertemuan minimal 1.', 'error'); return; }
    if (draft.moduleTitle.trim().length < 2) { showToast('Judul pertemuan minimal 2 karakter.', 'error'); return; }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.endTime) || draft.endTime <= draft.startTime) { showToast('Periksa jam mulai dan selesai (HH:mm).', 'error'); return; }
    if (!draft.room.trim()) { showToast('Ruang kelas wajib diisi.', 'error'); return; }
    const values = { ...draft, moduleNo, moduleTitle: draft.moduleTitle.trim(), room: draft.room.trim(), targetClass: (draft.targetClass ?? '').trim() || undefined };
    if (editing) updateSchedule(editing, values); else addSchedule(values);
    setFormOpen(false); setEditing(null);
    showToast(editing ? 'Jadwal diperbarui di perangkat.' : 'Jadwal ditambahkan di perangkat.', 'success');
  };
  const confirmDelete = () => {
    if (!deleting) return;
    deleteSchedule(deleting.id);
    showToast('Jadwal dihapus dari perangkat.', 'success');
    setDeleting(null);
  };

  return <AppScreen header={<ScreenHeader title="Kelola jadwal" subtitle="Pertemuan, hari, jam, ruang, dan kelas" onBack={() => router.back()} />}>
    <View style={styles.heading}><View><Txt variant="h3">Daftar jadwal</Txt><Txt variant="tiny" color={c.muted}>{schedules.length} pertemuan tersimpan</Txt></View><Button label={formOpen ? 'Tutup' : 'Tambah'} icon={formOpen ? 'close-outline' : 'add-outline'} size="sm" onPress={() => formOpen ? setFormOpen(false) : openNew()} /></View>

    {formOpen ? <Card style={styles.form}>
      <Txt variant="bodySemibold">{editing ? 'Ubah jadwal' : 'Tambah jadwal'}</Txt>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Mata kuliah</Txt><View style={styles.choices}>{courses.map((course) => <Pressable key={course.id} onPress={() => setDraft((current) => ({ ...current, courseId: course.id }))} style={[styles.choice, draft.courseId === course.id && styles.choiceActive]}><Ionicons name={courseIcon(course)} size={12} color={draft.courseId === course.id ? c.primary : course.color} /><Txt variant="tiny" color={draft.courseId === course.id ? c.primary : c.textSoft} numberOfLines={1}>{course.short || course.name}</Txt></Pressable>)}</View></View>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nomor pertemuan</Txt><TextInput value={draft.moduleNo} onChangeText={(moduleNo) => setDraft((current) => ({ ...current, moduleNo }))} keyboardType="number-pad" style={styles.input} placeholder="1" placeholderTextColor={c.mutedLight} /></View>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Judul pertemuan</Txt><TextInput value={draft.moduleTitle} onChangeText={(moduleTitle) => setDraft((current) => ({ ...current, moduleTitle }))} style={styles.input} placeholder="Contoh: Pengenalan Flexbox" placeholderTextColor={c.mutedLight} maxLength={180} /></View>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Hari</Txt><View style={styles.choices}>{DAYS.map((day) => <Pressable key={day} onPress={() => setDraft((current) => ({ ...current, dayOfWeek: day }))} style={[styles.choice, draft.dayOfWeek === day && styles.choiceActive]}><Txt variant="tiny" color={draft.dayOfWeek === day ? c.primary : c.textSoft}>{day}</Txt></Pressable>)}</View></View>
      <View style={styles.row}>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Jam mulai</Txt><TextInput value={draft.startTime} onChangeText={(startTime) => setDraft((current) => ({ ...current, startTime }))} keyboardType="numbers-and-punctuation" style={styles.input} placeholder="08:00" /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Jam selesai</Txt><TextInput value={draft.endTime} onChangeText={(endTime) => setDraft((current) => ({ ...current, endTime }))} keyboardType="numbers-and-punctuation" style={styles.input} placeholder="09:40" /></View>
      </View>
      <View style={styles.row}>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Ruang kelas</Txt><TextInput value={draft.room} onChangeText={(room) => setDraft((current) => ({ ...current, room }))} style={styles.input} placeholder="R-204" maxLength={100} /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Target kelas · opsional</Txt><TextInput value={draft.targetClass ?? ''} onChangeText={(targetClass) => setDraft((current) => ({ ...current, targetClass }))} style={styles.input} placeholder="3TIMA" maxLength={40} /></View>
      </View>
      <View style={styles.actions}><Button label="Batal" variant="secondary" onPress={() => { setFormOpen(false); setEditing(null); }} style={styles.actionButton} /><Button label={editing ? 'Simpan perubahan' : 'Simpan jadwal'} icon="save-outline" onPress={save} style={styles.actionButton} /></View>
    </Card> : null}

    {orderedSchedules.map((item) => {
      const course = courses.find((value) => value.id === item.courseId);
      return <Card key={item.id} style={styles.scheduleCard}>
        <View style={[styles.courseIcon, { backgroundColor: course?.softColor ?? c.primarySoft }]}><Ionicons name={course ? courseIcon(course) : 'book-outline'} size={17} color={course?.color ?? c.primary} /></View>
        <View style={styles.timeBlock}><Txt variant="captionMedium" color={c.primary}>{item.startTime}</Txt><Txt variant="tiny" color={c.muted}>{item.endTime}</Txt></View>
        <View style={[styles.rule, { backgroundColor: course?.color ?? c.primary }]} />
        <View style={styles.copy}><Txt variant="bodySemibold" numberOfLines={2}>Pertemuan {item.moduleNo}: {item.moduleTitle}</Txt><Txt variant="caption" color={c.muted}>{course?.name ?? 'Mata kuliah dihapus'}</Txt><Txt variant="tiny" color={c.muted}>{item.dayOfWeek} · {item.room} · {item.targetClass || 'Semua kelas'}</Txt></View>
        <View style={styles.iconActions}><Pressable accessibilityLabel={`Ubah jadwal pertemuan ${item.moduleNo}`} onPress={() => edit(item)} style={styles.iconButton}><Ionicons name="create-outline" size={17} color={c.textSoft} /></Pressable><Pressable accessibilityLabel={`Hapus jadwal pertemuan ${item.moduleNo}`} onPress={() => setDeleting(item)} style={styles.iconButton}><Ionicons name="trash-outline" size={17} color={c.danger} /></Pressable></View>
      </Card>;
    })}
    {orderedSchedules.length === 0 && !formOpen ? <Card><EmptyState icon="calendar-clear-outline" title="Belum ada jadwal kuliah" description="Tambahkan pertemuan agar jadwal tampil di kalender." actionLabel="Tambah jadwal" onAction={openNew} /></Card> : null}
    <ConfirmDialog visible={Boolean(deleting)} title="Hapus jadwal?" message={`Pertemuan ${deleting?.moduleNo ?? ''}: ${deleting?.moduleTitle ?? ''} akan dihapus dari perangkat.`} confirmLabel="Hapus" onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
  </AppScreen>;
}
