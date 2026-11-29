import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

export default function DaftarScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { profiles, signInLocal } = useProfileStore();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const [newName, setNewName] = useState('');
  const [newNpm, setNewNpm] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newGender, setNewGender] = useState('Laki-laki');
  const [newMajor, setNewMajor] = useState('Teknologi Informasi');
  const [newAddress, setNewAddress] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [visible, setVisible] = useState(false);

  const MAJORS: { name: string; className: string }[] = [
    { name: 'Teknologi Informasi', className: '3TIMA' },
    { name: 'Sistem Informasi', className: '3SIMA' },
    { name: 'Akuntansi', className: '3AKMA' },
    { name: 'Manajemen', className: '3MJA' },
    { name: 'Ilmu Hukum', className: '3IH' },
    { name: 'Pariwisata', className: '3PAR' },
    { name: 'Biologi', className: '3BIO' },
    { name: 'Teknik Sipil', className: '3TS' },
    { name: 'Teknik Elektro', className: '3TE' },
    { name: 'Informatika', className: '3IF' },
  ];

  const styles = useMemo(() => StyleSheet.create({
    content: { flexGrow: 1, justifyContent: 'flex-start', paddingTop: spacing.xl, paddingBottom: spacing.xl },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.xl },
    intro: { gap: 4, marginBottom: spacing.xl },
    form: { gap: spacing.md },
    field: { gap: 5 },
    input: { height: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, color: c.text, backgroundColor: c.surface, fontSize: 14 },
    password: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, backgroundColor: c.surface },
    passwordInput: { flex: 1, color: c.text, fontSize: 14, height: '100%' },
    loginLink: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    genderRow: { flexDirection: 'row', gap: spacing.sm },
    genderChip: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface },
    genderChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    pressedSoft: { opacity: 0.72 },
    inputMultiline: { minHeight: 72, paddingTop: 10, textAlignVertical: 'top' },
    majorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    majorChip: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, backgroundColor: c.surface },
    majorChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
  }), [c]);

  const createAccount = () => {
    if (!newName.trim() || !newNpm.trim() || !newUsername.trim() || !newPassword.trim() || !newEmail.trim() || !newPhone.trim() || !newAddress.trim()) {
      showToast('Semua field wajib diisi.', 'error');
      return;
    }
    if (profiles.some((item) => (item.username ?? item.npm).trim().toLocaleLowerCase() === newUsername.trim().toLocaleLowerCase())) {
      showToast('Nama pengguna sudah dipakai.', 'error');
      return;
    }
    signInLocal({
      id: `local-${Date.now().toString(36)}`,
      role: 'mahasiswa',
      username: newUsername.trim(),
      password: newPassword,
      name: newName.trim(),
      npm: newNpm.trim(),
      major: newMajor,
      className: MAJORS.find((m) => m.name === newMajor)?.className ?? '3TIMA',
      semester: '20261',
      email: newEmail.trim(),
      phone: newPhone.trim(),
      university: 'Universitas Internasional Batam',
      course: '',
      gender: newGender,
      address: newAddress.trim(),
    });
    router.replace('/(tabs)' as Href);
  };

  return (
    <AppScreen edges={['top', 'bottom']} contentStyle={styles.content}>
      <View style={styles.brand}><BrandMark size={38} /><Txt variant="h3">Kuliahku</Txt></View>
      <View style={styles.intro}><Txt variant="h1">Buat akun</Txt><Txt variant="caption" color={c.muted}>Daftar akun mahasiswa baru untuk menyimpan data tugas dan progres.</Txt></View>

      <Card style={styles.form}>
        <Txt variant="bodySemibold">Data diri</Txt>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nama lengkap</Txt><TextInput value={newName} onChangeText={setNewName} placeholder="Nama lengkap" placeholderTextColor={c.mutedLight} style={styles.input} autoCapitalize="words" /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>NPM</Txt><TextInput value={newNpm} onChangeText={setNewNpm} placeholder="NPM" placeholderTextColor={c.mutedLight} style={styles.input} keyboardType="phone-pad" /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nama pengguna</Txt><TextInput value={newUsername} onChangeText={setNewUsername} placeholder="Nama pengguna" placeholderTextColor={c.mutedLight} style={styles.input} autoCapitalize="none" autoCorrect={false} /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Kata sandi</Txt><View style={styles.password}><TextInput value={newPassword} onChangeText={setNewPassword} placeholder="Kata sandi" placeholderTextColor={c.mutedLight} style={styles.passwordInput} secureTextEntry={!visible} onSubmitEditing={createAccount} returnKeyType="go" /><Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'} onPress={() => setVisible((value) => !value)} hitSlop={10}><Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={19} color={c.muted} /></Pressable></View></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Jenis kelamin</Txt><View style={styles.genderRow}>
          {['Laki-laki', 'Perempuan'].map((option) => {
            const active = newGender === option;
            return <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`Jenis kelamin ${option}`} onPress={() => setNewGender(option)} style={({ pressed }) => [styles.genderChip, active && styles.genderChipActive, pressed && styles.pressedSoft]}>
              <Ionicons name={option === 'Laki-laki' ? 'male-outline' : 'female-outline'} size={16} color={active ? c.primary : c.muted} />
              <Txt variant="captionMedium" color={active ? c.primary : c.textSoft}>{option}</Txt>
            </Pressable>;
          })}
        </View></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Program studi</Txt><View style={styles.majorRow}>
          {MAJORS.map(({ name, className }) => {
            const active = newMajor === name;
            return <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`Program studi ${name}`} onPress={() => setNewMajor(name)} style={({ pressed }) => [styles.majorChip, active && styles.majorChipActive, pressed && styles.pressedSoft]}>
              <Txt variant="tiny" color={active ? c.primary : c.muted}>{name}</Txt>
              <Txt variant="tiny" color={active ? c.primary : c.mutedLight}>{className}</Txt>
            </Pressable>;
          })}
        </View></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Alamat</Txt><TextInput value={newAddress} onChangeText={setNewAddress} placeholder="Alamat" placeholderTextColor={c.mutedLight} style={[styles.input, styles.inputMultiline]} multiline /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Email</Txt><TextInput value={newEmail} onChangeText={setNewEmail} placeholder="Email" placeholderTextColor={c.mutedLight} style={styles.input} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Nomor telepon</Txt><TextInput value={newPhone} onChangeText={setNewPhone} placeholder="Nomor telepon" placeholderTextColor={c.mutedLight} style={styles.input} keyboardType="phone-pad" /></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Alamat</Txt><TextInput value={newAddress} onChangeText={setNewAddress} placeholder="Alamat" placeholderTextColor={c.mutedLight} style={[styles.input, styles.inputMultiline]} multiline /></View>
        <Button label="Buat akun" icon="checkmark-outline" fullWidth onPress={createAccount} />
      </Card>

      <View style={styles.loginLink}><Txt variant="tiny" color={c.muted}>Sudah punya akun? </Txt><Pressable onPress={() => router.replace('/login' as Href)}><Txt variant="captionMedium" color={c.primary}>Masuk</Txt></Pressable></View>
    </AppScreen>
  );
}
