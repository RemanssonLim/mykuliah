import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useEffect, useState, type ComponentProps } from 'react';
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
import { colors, radius, spacing } from '@/theme';

type FieldName = 'name' | 'npm' | 'major' | 'className' | 'semester' | 'email' | 'phone' | 'university' | 'course';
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
];

export default function ProfileScreen() {
  const router = useRouter();
  const { stats } = useTaskStore();
  const { profile, updateProfile } = useProfileStore();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  useEffect(() => { if (!editing) setDraft(profile); }, [profile, editing]);
  const initials = profile.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase();
  const save = () => {
    updateProfile({ email: draft.email.trim(), phone: draft.phone.trim() });
    setEditing(false);
    showToast('Profil tersimpan di perangkat ini.', 'success');
  };
  const cancel = () => { setDraft(profile); setEditing(false); };

  return (
    <AppScreen>
      <View style={styles.header}>
        <View><Txt variant="h1">Profil</Txt><Txt variant="caption" color={colors.muted} style={styles.subtitle}>Data diri dan informasi akademik</Txt></View>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.avatar}><Txt variant="h1" color={colors.white}>{initials || 'K'}</Txt></View>
        <Txt variant="h2" style={styles.name}>{profile.name}</Txt>
        <Txt variant="caption" color={colors.muted}>{profile.npm} · {profile.major}</Txt>
        <View style={styles.classPill}><Ionicons name="school-outline" size={14} color={colors.primary} /><Txt variant="tiny" color={colors.primary}>Kelas {profile.className} · Semester {profile.semester}</Txt></View>
        <Pressable accessibilityRole="button" onPress={() => setEditing((value) => !value)} style={styles.editLink}>
          <Txt variant="captionMedium" color={colors.primary}>{editing ? 'Tutup editor' : 'Ubah email dan nomor telepon'}</Txt>
          <Ionicons name={editing ? 'chevron-up' : 'chevron-forward'} size={15} color={colors.primary} />
        </Pressable>
      </Card>

      {editing ? <Card style={styles.editor}>
        <Txt variant="h3">Edit informasi</Txt>
        <Txt variant="caption" color={colors.muted}>Perubahan disimpan secara lokal di perangkat ini.</Txt>
        {FIELDS.filter(({ key }) => key === 'email' || key === 'phone').map(({ key, label }) => <View key={key} style={styles.field}>
          <Txt variant="captionMedium" color={colors.textSoft}>{label}</Txt>
          <TextInput
            accessibilityLabel={label}
            value={draft[key]}
            onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))}
            placeholder={label}
            placeholderTextColor={colors.mutedLight}
            autoCapitalize={key === 'email' ? 'none' : 'sentences'}
            keyboardType={key === 'phone' || key === 'npm' || key === 'semester' ? 'phone-pad' : key === 'email' ? 'email-address' : 'default'}
            style={styles.input}
          />
        </View>)}
        <View style={styles.actions}><Button label="Batal" variant="secondary" onPress={cancel} style={styles.actionButton} /><Button label="Simpan" icon="checkmark-outline" onPress={save} style={styles.actionButton} /></View>
      </Card> : null}

      <View style={styles.statsRow}>
        <View style={styles.statItem}><Txt variant="h2">{stats.total}</Txt><Txt variant="tiny" color={colors.muted}>Total tugas</Txt></View>
        <View style={styles.divider} />
        <View style={styles.statItem}><Txt variant="h2" color={colors.success}>{stats.selesai}</Txt><Txt variant="tiny" color={colors.muted}>Selesai</Txt></View>
        <View style={styles.divider} />
        <View style={styles.statItem}><Txt variant="h2" color={colors.primary}>{stats.percent}%</Txt><Txt variant="tiny" color={colors.muted}>Progres</Txt></View>
      </View>
      <Card style={styles.progressCard}><View style={styles.progressHead}><Txt variant="bodySemibold">Progres keseluruhan</Txt><Txt variant="captionMedium" color={colors.primary}>{stats.selesai}/{stats.total} selesai</Txt></View><ProgressBar value={stats.percent} trackColor={colors.surfaceAlt} color={colors.primary} height={8} /></Card>

      <View style={styles.section}><Txt variant="h3">Informasi akademik</Txt><Card style={styles.infoCard}>{FIELDS.map(({ key, label, icon }, index) => <View key={key}><View style={styles.infoRow}><View style={styles.infoIcon}><Ionicons name={icon} size={16} color={colors.primary} /></View><View style={styles.infoText}><Txt variant="tiny" color={colors.muted}>{label}</Txt><Txt variant="bodyMedium" numberOfLines={2}>{profile[key] || 'Belum diisi'}</Txt></View></View>{index < FIELDS.length - 1 ? <View style={styles.separator} /> : null}</View>)}</Card></View>
      <View style={styles.section}><Txt variant="h3">Penyimpanan</Txt><Card style={styles.localCard}><View style={styles.localText}><Txt variant="bodySemibold">Data tersimpan di perangkat</Txt><Txt variant="caption" color={colors.muted}>Profil dan tugas memakai penyimpanan lokal. Tidak memakai database atau akun daring.</Txt></View></Card></View>
      <Button label="Keluar dari akun" variant="secondary" icon="log-out-outline" fullWidth onPress={() => router.replace('/login' as Href)} />
      <View style={styles.about}><Txt variant="tiny" color={colors.muted}>Kuliahku · Versi {Constants.expoConfig?.version ?? '1.0.0'}</Txt></View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, marginBottom: spacing.lg },
  subtitle: { marginTop: 3 },
  profileCard: { alignItems: 'center', paddingVertical: spacing.xl, marginBottom: spacing.md },
  avatar: { width: 68, height: 68, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  name: { marginBottom: 2 },
  classPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 6, marginTop: spacing.md },
  editLink: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: spacing.lg },
  editor: { gap: spacing.md, marginBottom: spacing.lg },
  field: { gap: 6 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, backgroundColor: colors.surface, fontSize: 14 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  actionButton: { flex: 1 },
  statsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingVertical: spacing.lg, marginBottom: spacing.sm },
  statItem: { flex: 1, alignItems: 'center', gap: 1 },
  divider: { width: 1, height: 30, backgroundColor: colors.border },
  progressCard: { gap: spacing.sm, marginBottom: spacing.xxl },
  progressHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  section: { marginBottom: spacing.xl, gap: spacing.sm },
  infoCard: { paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 10 },
  infoIcon: { width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  infoText: { flex: 1, gap: 1 },
  separator: { height: 1, backgroundColor: colors.border, marginLeft: 46 },
  localCard: { gap: spacing.md },
  localText: { gap: 4 },
  about: { alignItems: 'center', paddingVertical: spacing.lg, marginBottom: spacing.lg },
});
