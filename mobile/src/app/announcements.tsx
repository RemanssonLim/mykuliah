import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useAnnouncements } from '@/store/AnnouncementProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { announcements, addAnnouncement } = useAnnouncements();
  const { courses } = useCourseStore();
  const { profile } = useProfileStore();
  const { showToast } = useToast();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const canPublish = profile.role === 'dosen' || profile.role === 'admin';
  const [compose, setCompose] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [course, setCourse] = useState('Umum');
  const [targetClass, setTargetClass] = useState('');
  const visibleAnnouncements = useMemo(() => announcements.filter((item) => profile.role !== 'mahasiswa' || !item.targetClass || item.targetClass === profile.className), [announcements, profile]);
  const publish = () => {
    if (title.trim().length < 3 || body.trim().length < 3) { showToast('Isi judul dan pesan broadcast.', 'error'); return; }
    addAnnouncement(title, body, course, targetClass);
    setTitle(''); setBody(''); setCourse('Umum'); setTargetClass(''); setCompose(false);
    showToast('Pengumuman tersimpan di perangkat ini.', 'success');
  };

  const styles = useMemo(() => StyleSheet.create({
    compose: { gap: spacing.md, marginTop: spacing.md },
    input: { minHeight: 46, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: 12, color: c.text, backgroundColor: c.surface },
    multiline: { minHeight: 112 },
    list: { gap: spacing.sm, marginTop: spacing.lg },
    card: { gap: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    icon: { width: 34, height: 34, borderRadius: radius.sm, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    meta: { flex: 1 },
    field: { gap: 6 },
    chips: { gap: 6 },
    chip: { paddingHorizontal: 10, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, backgroundColor: c.surface },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
  }), [c]);

  return <AppScreen header={<ScreenHeader title="Pengumuman" subtitle="Informasi kampus dan broadcast kelas" onBack={() => router.back()} />}>
    {canPublish ? <Button label={compose ? 'Tutup formulir' : 'Buat broadcast'} icon={compose ? 'close-outline' : 'megaphone-outline'} variant={compose ? 'secondary' : 'primary'} fullWidth onPress={() => setCompose((value) => !value)} /> : null}
    {compose && canPublish ? <Card style={styles.compose}>
      <Txt variant="h3">Broadcast baru</Txt>
      <Txt variant="caption" color={c.muted}>Pilih sasaran kelas atau mata kuliah. Siaran tersimpan di perangkat ini.</Txt>
      <TextInput value={title} onChangeText={setTitle} placeholder="Judul pengumuman" placeholderTextColor={c.mutedLight} style={styles.input} />
      <TextInput value={body} onChangeText={setBody} placeholder="Tulis informasi untuk kelas..." placeholderTextColor={c.mutedLight} style={[styles.input, styles.multiline]} multiline textAlignVertical="top" />
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Mata kuliah</Txt><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}><Pressable onPress={() => setCourse('Umum')} style={[styles.chip, course === 'Umum' && styles.chipActive]}><Txt variant="tiny" color={course === 'Umum' ? c.white : c.textSoft}>Umum</Txt></Pressable>{courses.map((item) => <Pressable key={item.id} onPress={() => setCourse(item.name)} style={[styles.chip, course === item.name && styles.chipActive]}><Txt variant="tiny" color={course === item.name ? c.white : c.textSoft}>{item.short}</Txt></Pressable>)}</ScrollView></View>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Target kelas · opsional</Txt><TextInput value={targetClass} onChangeText={setTargetClass} placeholder="Contoh: 3TIMA" placeholderTextColor={c.mutedLight} style={styles.input} maxLength={40} /></View>
      <Button label="Terbitkan" icon="send-outline" onPress={publish} />
    </Card> : null}
    <View style={styles.list}>{visibleAnnouncements.map((item) => <Card key={item.id} style={styles.card}><View style={styles.row}><View style={styles.icon}><Ionicons name="megaphone-outline" size={18} color={c.primary} /></View><View style={styles.meta}><Txt variant="tiny" color={c.muted}>{item.course} · {item.targetClass ? `Kelas ${item.targetClass}` : 'Semua kelas'} · {new Date(item.createdAt).toLocaleDateString('id-ID')}</Txt></View></View><Txt variant="h3">{item.title}</Txt><Txt variant="body" color={c.textSoft}>{item.body}</Txt></Card>)}{visibleAnnouncements.length === 0 ? <Card><EmptyState icon="megaphone-outline" title="Belum ada pengumuman" description="Informasi untuk kelas ini akan tampil di sini." /></Card> : null}</View>
  </AppScreen>;
}
