import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useCategories } from '@/store/CategoryProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import type { Course } from '@/types';
import { courseIcon } from '@/utils/courseIcon';

type Draft = Omit<Course, 'id'>;
const EMPTY: Draft = { name: '', short: '', lecturer: '', category: 'Teknologi Informasi', semesterCode: '20261', credits: 3, needsValidation: false, room: '', day: 'Senin', time: '08.00–09.40', color: '#46515D', softColor: '#F0F2F4' };
export default function CourseManageScreen() {
  const router = useRouter();
  const { courses, addCourse, updateCourse, deleteCourse } = useCourseStore();
  const { categories } = useCategories();
  const { showToast } = useToast();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const save = () => {
    if (draft.name.trim().length < 3) { showToast('Nama mata kuliah minimal 3 karakter.', 'error'); return; }
    if (!/^\d{5}$/.test(draft.semesterCode ?? '')) { showToast('Kode semester gunakan format, misalnya 20261.', 'error'); return; }
    if (!draft.credits || draft.credits < 1 || draft.credits > 12) { showToast('SKS harus antara 1 dan 12.', 'error'); return; }
    const values = { ...draft, isLab: /^lab\./i.test(draft.name.trim()), name: draft.name.trim() };
    if (editing) updateCourse(editing, values); else addCourse(values);
    setDraft(EMPTY);
    setEditing(null);
    showToast('Mata kuliah tersimpan lokal.', 'success');
  };
  const edit = (course: Course) => { const { id: _, ...values } = course; setDraft(values); setEditing(course.id); };

  const styles = useMemo(() => StyleSheet.create({
    form: { gap: spacing.md, marginBottom: spacing.xl },
    field: { flex: 1, gap: 6 },
    fieldsRow: { flexDirection: 'row', gap: spacing.sm },
    input: { minHeight: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, color: c.text, backgroundColor: c.surface },
    categoryChoices: { flexDirection: 'row', gap: 6, marginTop: 3, paddingRight: spacing.md },
    categoryChip: { paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, backgroundColor: c.surface },
    categoryChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    validationToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
    button: { flex: 1 },
    listTitle: { marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
    courseIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, gap: 3 },
    action: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surfaceAlt },
  }), [c]);

  return <AppScreen header={<ScreenHeader title="Kelola mata kuliah" subtitle="Perubahan hanya tersimpan di perangkat ini" onBack={() => router.back()} />}>
    <Card style={styles.form}><Txt variant="h3">{editing ? 'Ubah mata kuliah' : 'Tambah mata kuliah'}</Txt>{([['name', 'Nama mata kuliah'], ['short', 'Singkatan'], ['lecturer', 'Nama pengajar']] as const).map(([key, label]) => <View key={key} style={styles.field}><Txt variant="captionMedium">{label}</Txt><TextInput value={draft[key]} onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))} placeholder={label} placeholderTextColor={c.mutedLight} style={styles.input} /></View>)}<View style={styles.field}><Txt variant="captionMedium">Program studi / kategori</Txt><TextInput value={draft.category ?? ''} onChangeText={(category) => setDraft((current) => ({ ...current, category }))} placeholder="Teknologi Informasi" placeholderTextColor={c.mutedLight} style={styles.input} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryChoices}>{categories.filter((category) => !category.archived).map((category) => <Pressable key={category.id} onPress={() => setDraft((current) => ({ ...current, category: category.name }))} style={[styles.categoryChip, draft.category === category.name && styles.categoryChipActive]}><Txt variant="tiny" color={draft.category === category.name ? c.primary : c.textSoft}>{category.name}</Txt></Pressable>)}</ScrollView></View><View style={styles.fieldsRow}><View style={styles.field}><Txt variant="captionMedium">Kode semester</Txt><TextInput value={draft.semesterCode ?? '20261'} onChangeText={(semesterCode) => setDraft((current) => ({ ...current, semesterCode }))} keyboardType="number-pad" placeholder="20261" placeholderTextColor={c.mutedLight} style={styles.input} /></View><View style={styles.field}><Txt variant="captionMedium">SKS</Txt><TextInput value={String(draft.credits ?? 3)} onChangeText={(value) => setDraft((current) => ({ ...current, credits: Number(value) || 0 }))} keyboardType="number-pad" placeholder="3" placeholderTextColor={c.mutedLight} style={styles.input} /></View></View>{([['day', 'Hari kuliah'], ['time', 'Jam kuliah'], ['room', 'Ruang kelas']] as const).map(([key, label]) => <View key={key} style={styles.field}><Txt variant="captionMedium">{label}</Txt><TextInput value={draft[key]} onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))} placeholder={label} placeholderTextColor={c.mutedLight} style={styles.input} /></View>)}<View style={styles.validationToggle}><Pressable onPress={() => setDraft((current) => ({ ...current, needsValidation: !current.needsValidation }))} style={styles.validationToggle}><Ionicons name={draft.needsValidation ? 'checkbox' : 'square-outline'} size={19} color={draft.needsValidation ? c.primary : c.muted} /><Txt variant="caption" color={draft.needsValidation ? c.primary : c.textSoft}>Butuh validasi pengajar</Txt></Pressable></View><View style={styles.actions}><Button label="Batal" variant="secondary" onPress={() => { setDraft(EMPTY); setEditing(null); }} style={styles.button} /><Button label={editing ? 'Simpan perubahan' : 'Simpan mata kuliah'} icon="save-outline" onPress={save} style={styles.button} /></View></Card>
    <Txt variant="h3" style={styles.listTitle}>Daftar mata kuliah · {courses.length}</Txt>
    {courses.map((course) => <Card key={course.id} style={styles.row}><View style={[styles.courseIcon, { backgroundColor: course.softColor }]}><Ionicons name={courseIcon(course)} size={17} color={course.color} /></View><View style={styles.copy}><Txt variant="bodySemibold">{course.name}</Txt><Txt variant="caption" color={c.muted}>{course.category} · Semester {course.semesterCode} · {course.credits} SKS</Txt><Txt variant="tiny" color={c.muted}>{course.day} · {course.time} · {course.room}</Txt></View><Pressable accessibilityLabel={`Ubah ${course.name}`} onPress={() => edit(course)} style={styles.action}><Ionicons name="create-outline" size={18} color={c.text} /></Pressable><Pressable accessibilityLabel={`Hapus ${course.name}`} onPress={() => { deleteCourse(course.id); if (editing === course.id) { setDraft(EMPTY); setEditing(null); } showToast('Mata kuliah dihapus dari perangkat.', 'success'); }} style={styles.action}><Ionicons name="trash-outline" size={18} color={c.danger} /></Pressable></Card>)}
  </AppScreen>;
}
