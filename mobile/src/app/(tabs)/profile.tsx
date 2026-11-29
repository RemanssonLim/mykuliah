import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useSettings } from '@/store/SettingsProvider';
import { matchesMajor } from '@/utils/major';
import { getColors, radius, spacing } from '@/theme';

type FieldName = 'name' | 'npm' | 'major' | 'className' | 'semester' | 'email' | 'phone' | 'university' | 'course' | 'gender' | 'address';
const FIELDS: { key: FieldName; label: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'name', label: 'Nama lengkap', icon: 'person-outline' },
  { key: 'npm', label: 'NPM', icon: 'id-card-outline' },
  { key: 'major', label: 'Program studi', icon: 'school-outline' },
  { key: 'className', label: 'Kelas', icon: 'people-outline' },
  { key: 'semester', label: 'Semester', icon: 'calendar-outline' },
  { key: 'email', label: 'Email', icon: 'mail-outline' },
  { key: 'phone', label: 'Nomor telepon', icon: 'call-outline' },
  { key: 'university', label: 'Universitas', icon: 'business-outline' },
  { key: 'course', label: 'Mata kuliah', icon: 'book-outline' },
  { key: 'gender', label: 'Jenis kelamin', icon: 'male-female-outline' },
  { key: 'address', label: 'Alamat', icon: 'location-outline' },
];

const PROFILE_HERO = ['#3272CC', '#1D4C96'] as const;

function roleLabel(role?: 'mahasiswa' | 'dosen' | 'admin'): string {
  return role === 'admin' ? 'Admin' : role === 'dosen' ? 'Pengajar' : 'Mahasiswa';
}

export default function ProfileScreen() {
  const router = useRouter();
  const { stats, tasks } = useTaskStore();
  const { profile, updateProfile } = useProfileStore();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const myStats = useMemo(() => {
    if (profile.role !== 'mahasiswa') return stats;
    const myTasks = tasks.filter((task) => {
      const matchClass = !task.targetClass || task.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase();
      const matchMajor = !task.targetMajor || task.targetMajor === profile.major;
      return matchClass && matchMajor;
    });
    const total = myTasks.length;
    const selesai = myTasks.filter((task) => task.status === 'selesai').length;
    const belum = myTasks.filter((task) => task.status === 'belum').length;
    const proses = myTasks.filter((task) => task.status === 'proses').length;
    return {
      total,
      selesai,
      belum,
      proses,
      percent: total === 0 ? 0 : Math.round((selesai / total) * 100),
    };
  }, [tasks, profile, stats]);

  const FIELD_TONES: Record<FieldName, { color: string; soft: string }> = {
    name: { color: c.primary, soft: c.primarySoft },
    npm: { color: c.textSoft, soft: c.surfaceAlt },
    major: { color: c.success, soft: c.successSoft },
    className: { color: c.warning, soft: c.warningSoft },
    semester: { color: c.info, soft: c.infoSoft },
    email: { color: c.primary, soft: c.primarySoft },
    phone: { color: c.success, soft: c.successSoft },
    university: { color: c.warning, soft: c.warningSoft },
    course: { color: c.textSoft, soft: c.surfaceAlt },
    gender: { color: c.info, soft: c.infoSoft },
    address: { color: c.success, soft: c.successSoft },
  };

  const styles = useMemo(() => StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, marginBottom: spacing.lg },
    subtitle: { marginTop: 3 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerButton: { width: 40, height: 40, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
    hero: { position: 'relative', overflow: 'hidden', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    heroWatermark: { position: 'absolute', right: -18, bottom: -30 },
    heroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    avatarRing: { width: 72, height: 72, borderRadius: radius.pill, borderWidth: 2, borderColor: 'rgba(255,255,255,0.32)', padding: 3 },
    avatar: { flex: 1, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
    heroCopy: { flex: 1, minWidth: 0, gap: 2 },
    eyebrow: { letterSpacing: 1.1, fontSize: 9.5 },
    heroEdit: { width: 38, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
    heroChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
    heroChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 9, paddingVertical: 5 },
    pressedSoft: { opacity: 0.72 },
    editor: { gap: spacing.md, marginBottom: spacing.lg },
    editorHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    editorIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    editorCopy: { flex: 1, gap: 2 },
    field: { gap: 6 },
    inputWrap: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, backgroundColor: c.surface },
    input: { flex: 1, minHeight: 44, color: c.text, fontSize: 14, paddingVertical: 0 },
    inputMultiline: { minHeight: 72, paddingTop: 10, textAlignVertical: 'top' },
    genderRow: { flexDirection: 'row', gap: spacing.sm },
    genderChip: { flex: 1, minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface },
    genderChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
    actionButton: { flex: 1 },
    myStatsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, paddingVertical: spacing.lg, marginBottom: spacing.sm },
    statItem: { flex: 1, alignItems: 'center', gap: 2 },
    statIcon: { width: 30, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
    divider: { width: 1, height: 34, backgroundColor: c.border },
    progressCard: { gap: spacing.sm, marginBottom: spacing.xxl },
    progressHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    progressCopy: { flex: 1, gap: 1 },
    percentPill: { borderRadius: radius.pill, backgroundColor: c.primarySoft, paddingHorizontal: 10, paddingVertical: 5 },
    section: { marginBottom: spacing.xl, gap: spacing.sm },
    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    sectionAccent: { width: 3, height: 14, borderRadius: radius.pill, backgroundColor: c.primary },
    infoCard: { paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 10 },
    infoIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    infoText: { flex: 1, gap: 1 },
    separator: { height: 1, backgroundColor: c.border, marginLeft: 46 },
  }), [c]);

  useEffect(() => { if (!editing) setDraft(profile); }, [profile, editing]);
  const initials = profile.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase();
  const save = () => {
    updateProfile({
      name: draft.name.trim(),
      npm: draft.npm.trim(),
      major: draft.major.trim(),
      className: draft.className.trim(),
      semester: draft.semester.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      university: draft.university.trim(),
      course: draft.course.trim(),
      gender: draft.gender,
      address: draft.address.trim(),
    });
    setEditing(false);
    showToast('Profil tersimpan di perangkat ini.', 'success');
  };
  const cancel = () => { setDraft(profile); setEditing(false); };

  return (
    <AppScreen bottomPadding={0}>
      <View style={styles.header}>
        <View><Txt variant="h1">Profil</Txt><Txt variant="caption" color={c.muted} style={styles.subtitle}>Data diri dan informasi akademik</Txt></View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pengaturan"
            onPress={() => router.push('/settings' as Href)}
            style={({ pressed }) => [styles.headerButton, pressed && styles.pressedSoft]}
          >
            <Ionicons name="settings-outline" size={19} color={c.primary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keluar dari akun"
            onPress={() => router.replace('/login' as Href)}
            style={({ pressed }) => [styles.headerButton, pressed && styles.pressedSoft]}
          >
            <Ionicons name="log-out-outline" size={19} color={c.danger} />
          </Pressable>
        </View>
      </View>

      <LinearGradient colors={PROFILE_HERO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Ionicons name="school-outline" size={124} color="rgba(255,255,255,0.08)" style={styles.heroWatermark} />
        <View style={styles.heroTop}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}><Txt variant="h1" color={c.white}>{initials || 'K'}</Txt></View>
          </View>
          <View style={styles.heroCopy}>
            <Txt variant="tiny" color="rgba(255,255,255,0.7)" style={styles.eyebrow}>PROFIL {roleLabel(profile.role).toUpperCase()}</Txt>
            <Txt variant="h2" color={c.white} numberOfLines={1}>{profile.name}</Txt>
            <Txt variant="tiny" color="rgba(255,255,255,0.85)" numberOfLines={1}>{profile.npm} · {profile.major}</Txt>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={editing ? 'Tutup editor profil' : 'Ubah informasi profil'}
            onPress={() => setEditing((value) => !value)}
            style={({ pressed }) => [styles.heroEdit, pressed && styles.pressedSoft]}
          >
            <Ionicons name={editing ? 'close' : 'create-outline'} size={18} color={c.white} />
          </Pressable>
        </View>
        <View style={styles.heroChips}>
          <View style={styles.heroChip}><Ionicons name="school-outline" size={13} color={c.white} /><Txt variant="tiny" color={c.white}>Kelas {profile.className}</Txt></View>
          <View style={styles.heroChip}><Ionicons name="calendar-outline" size={13} color={c.white} /><Txt variant="tiny" color={c.white}>Semester {profile.semester}</Txt></View>
        </View>
      </LinearGradient>

      {editing ? <Card style={styles.editor}>
        <View style={styles.editorHead}>
          <View style={styles.editorIcon}><Ionicons name="create-outline" size={18} color={c.primary} /></View>
          <View style={styles.editorCopy}><Txt variant="h3">Edit informasi</Txt><Txt variant="caption" color={c.muted}>Perubahan disimpan secara lokal di perangkat ini.</Txt></View>
        </View>
        {FIELDS.map(({ key, label, icon }) => <View key={key} style={styles.field}>
          <Txt variant="captionMedium" color={c.textSoft}>{label}</Txt>
          {key === 'gender' ? <View style={styles.genderRow}>
            {['Laki-laki', 'Perempuan'].map((option) => {
              const active = draft.gender === option;
              return <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Jenis kelamin ${option}`}
                onPress={() => setDraft((current) => ({ ...current, gender: option }))}
                style={({ pressed }) => [styles.genderChip, active && styles.genderChipActive, pressed && styles.pressedSoft]}
              >
                <Ionicons name={option === 'Laki-laki' ? 'male-outline' : 'female-outline'} size={16} color={active ? c.primary : c.muted} />
                <Txt variant="captionMedium" color={active ? c.primary : c.textSoft}>{option}</Txt>
              </Pressable>;
            })}
          </View> : <View style={styles.inputWrap}>
            <Ionicons name={icon} size={16} color={c.muted} />
            <TextInput
              accessibilityLabel={label}
              value={draft[key]}
              onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))}
              placeholder={label}
              placeholderTextColor={c.mutedLight}
              autoCapitalize={key === 'email' || key === 'npm' ? 'none' : 'sentences'}
              keyboardType={key === 'phone' || key === 'npm' || key === 'semester' ? 'phone-pad' : key === 'email' ? 'email-address' : 'default'}
              multiline={key === 'address'}
              style={[styles.input, key === 'address' && styles.inputMultiline]}
            />
          </View>}
        </View>)}
        <View style={styles.actions}><Button label="Batal" variant="secondary" onPress={cancel} style={styles.actionButton} /><Button label="Simpan" icon="checkmark-outline" onPress={save} style={styles.actionButton} /></View>
      </Card> : null}

      <View style={styles.myStatsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: c.primarySoft }]}><Ionicons name="list-outline" size={15} color={c.primary} /></View>
          <Txt variant="h2">{myStats.total}</Txt><Txt variant="tiny" color={c.muted}>Total tugas</Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: c.successSoft }]}><Ionicons name="checkmark-circle-outline" size={15} color={c.success} /></View>
          <Txt variant="h2" color={c.success}>{myStats.selesai}</Txt><Txt variant="tiny" color={c.muted}>Selesai</Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: c.infoSoft }]}><Ionicons name="trending-up-outline" size={15} color={c.info} /></View>
          <Txt variant="h2" color={c.primary}>{myStats.percent}%</Txt><Txt variant="tiny" color={c.muted}>Progres</Txt>
        </View>
      </View>

      <Card style={styles.progressCard}>
        <View style={styles.progressHead}>
          <View style={styles.progressCopy}><Txt variant="bodySemibold">Progres keseluruhan</Txt><Txt variant="tiny" color={c.muted}>{myStats.selesai} dari {myStats.total} tugas selesai</Txt></View>
          <View style={styles.percentPill}><Txt variant="captionMedium" color={c.primary}>{myStats.percent}%</Txt></View>
        </View>
        <ProgressBar value={myStats.percent} trackColor={c.surfaceAlt} color={c.primary} height={8} />
      </Card>

      <View style={styles.section}>
        <View style={styles.sectionHead}><View style={styles.sectionTitleRow}><View style={styles.sectionAccent} /><Txt variant="h3">Informasi akademik</Txt></View><Txt variant="tiny" color={c.muted}>{FIELDS.length} data</Txt></View>
        <Card style={styles.infoCard}>{FIELDS.map(({ key, label, icon }, index) => {
          const tone = FIELD_TONES[key];
          return <View key={key}>
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: tone.soft }]}><Ionicons name={icon} size={16} color={tone.color} /></View>
              <View style={styles.infoText}><Txt variant="tiny" color={c.muted}>{label}</Txt><Txt variant="bodyMedium" numberOfLines={2}>{profile[key] || 'Belum diisi'}</Txt></View>
            </View>
            {index < FIELDS.length - 1 ? <View style={styles.separator} /> : null}
          </View>;
        })}</Card>
      </View>
    </AppScreen>
  );
}
