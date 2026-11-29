import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

function roleLabel(role?: import('@/store/ProfileProvider').StudentProfile['role']): string {
  return role === 'admin' ? 'Admin' : role === 'dosen' ? 'Pengajar' : 'Mahasiswa';
}

function roleIcon(role?: import('@/store/ProfileProvider').StudentProfile['role']): 'person-outline' | 'easel-outline' | 'settings-outline' {
  return role === 'admin' ? 'settings-outline' : role === 'dosen' ? 'easel-outline' : 'person-outline';
}

export default function LoginScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { signInLocal, profiles } = useProfileStore();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [username, setUsername] = useState(profiles[0]?.username ?? profiles[0]?.npm ?? '');
  const [password, setPassword] = useState(profiles[0]?.password ?? '');
  const [visible, setVisible] = useState(false);

  const styles = useMemo(() => StyleSheet.create({
    content: { flexGrow: 1, justifyContent: 'flex-start', paddingTop: spacing.xl, paddingBottom: spacing.xl },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.xl },
    intro: { gap: 4, marginBottom: spacing.xl },
    accountSection: { marginBottom: spacing.lg },
    sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    accountList: { gap: spacing.sm, paddingRight: spacing.md },
    account: { width: 142, minHeight: 100, justifyContent: 'space-between', padding: spacing.md, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface },
    accountPressed: { backgroundColor: c.surfaceAlt, borderColor: c.borderStrong },
    accountTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
    accountIcon: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    form: { gap: spacing.md },
    field: { gap: 5 },
    input: { height: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, color: c.text, backgroundColor: c.surface, fontSize: 14 },
    password: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, backgroundColor: c.surface },
    passwordInput: { flex: 1, color: c.text, fontSize: 14, height: '100%' },
    localNote: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    signUpToggle: { marginTop: spacing.md },
    inputMultiline: { minHeight: 72, paddingTop: 10, textAlignVertical: 'top' },
    genderRow: { flexDirection: 'row', gap: spacing.sm },
    genderChip: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface },
    genderChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    pressedSoft: { opacity: 0.72 },
  }), [c]);

  const choose = (account: import('@/store/ProfileProvider').StudentProfile) => {
    signInLocal(account);
    router.replace(settings.defaultTab as Href);
  };
  const submit = () => {
    if (!username.trim() || !password.trim()) { showToast('Isi nama pengguna dan kata sandi.', 'error'); return; }
    const account = profiles.find((item) => (item.username ?? item.npm).trim().toLocaleLowerCase() === username.trim().toLocaleLowerCase() && item.password === password);
    if (!account) { showToast('Nama pengguna atau kata sandi tidak sesuai.', 'error'); return; }
    signInLocal(account);
    router.replace(settings.defaultTab as Href);
  };

  return <AppScreen edges={['top', 'bottom']} contentStyle={styles.content}>
    <View style={styles.brand}><BrandMark size={38} /><Txt variant="h3">Kuliahku</Txt></View>
    <View style={styles.intro}><Txt variant="h1">Masuk ke akun</Txt><Txt variant="caption" color={c.muted}>Pilih profil tersimpan atau masuk dengan nama pengguna.</Txt></View>

    <View style={styles.accountSection}>
      <View style={styles.sectionHead}><Txt variant="captionMedium" color={c.textSoft}>Profil di perangkat</Txt><Txt variant="tiny" color={c.muted}>{profiles.length} akun</Txt></View>
      <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={styles.accountList} accessibilityHint="Geser untuk melihat profil lain">
        {profiles.map((account) => <Pressable key={account.id} accessibilityRole="button" accessibilityLabel={`Masuk sebagai ${roleLabel(account.role)}, ${account.name}`} onPress={() => choose(account)} style={({ pressed }) => [styles.account, pressed && styles.accountPressed]}>
          <View style={styles.accountTop}><View style={styles.accountIcon}><Ionicons name={roleIcon(account.role)} size={17} color={c.text} /></View><Ionicons name="arrow-forward" size={15} color={c.muted} /></View>
          <Txt variant="captionMedium" numberOfLines={1}>{account.name}</Txt>
          <Txt variant="tiny" color={c.muted}>{roleLabel(account.role)}</Txt>
        </Pressable>)}
      </ScrollView>
    </View>

    <Card style={styles.form}>
      <Txt variant="bodySemibold">Masuk dengan nama pengguna</Txt>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nama pengguna</Txt><TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="Nama pengguna" placeholderTextColor={c.mutedLight} style={styles.input} returnKeyType="next" /></View>
      <View style={styles.field}><Txt variant="tiny" color={c.muted}>Kata sandi</Txt><View style={styles.password}><TextInput value={password} onChangeText={setPassword} secureTextEntry={!visible} placeholder="Kata sandi" placeholderTextColor={c.mutedLight} style={styles.passwordInput} onSubmitEditing={submit} returnKeyType="go" /><Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'} onPress={() => setVisible((value) => !value)} hitSlop={10}><Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={19} color={c.muted} /></Pressable></View></View>
      <Button label="Masuk" iconRight="arrow-forward" fullWidth onPress={submit} />
      <View style={styles.localNote}><Ionicons name="phone-portrait-outline" size={14} color={c.muted} /><Txt variant="tiny" color={c.muted}>Data tersimpan di perangkat ini.</Txt></View>
    </Card>

    <Button
      label="Daftar akun baru"
      icon="person-add-outline"
      variant="secondary"
      fullWidth
      onPress={() => router.replace('/daftar' as Href)}
      style={styles.signUpToggle}
    />
  </AppScreen>;
}
