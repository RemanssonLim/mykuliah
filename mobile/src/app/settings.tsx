import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings, type DefaultTab } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';

const DEFAULT_TABS: { id: DefaultTab; label: string; icon: 'home-outline' | 'checkbox-outline' | 'book-outline' | 'person-outline' }[] = [
  { id: '(tabs)', label: 'Beranda', icon: 'home-outline' },
  { id: '/tasks', label: 'Tugas', icon: 'checkbox-outline' },
  { id: '/courses', label: 'Mata kuliah', icon: 'book-outline' },
  { id: '/profile', label: 'Profil', icon: 'person-outline' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, update } = useSettings();
  const { profile } = useProfileStore();
  const c = getColors(settings.readingMode);

  const styles = useMemo(() => StyleSheet.create({
    section: { marginBottom: spacing.xl, gap: spacing.sm },
    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    sectionAccent: { width: 3, height: 14, borderRadius: radius.pill, backgroundColor: c.primary },
    sectionAccentAlt: { backgroundColor: c.textSoft },
    card: { gap: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    icon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, minWidth: 0, gap: 2 },
    tabGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    tab: { width: '48.5%', minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface },
    tabActive: { borderColor: c.primaryBorder, backgroundColor: c.primarySoft },
    linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    about: { alignItems: 'center', paddingVertical: spacing.lg },
  }), [c]);

  return (
    <AppScreen header={<ScreenHeader title="Pengaturan" subtitle="Sesuaikan aplikasi Kuliahku" onBack={() => router.back()} />}>
      <View style={styles.section}>
        <View style={styles.sectionHead}><View style={styles.sectionTitleRow}><View style={styles.sectionAccent} /><Txt variant="h3">Tampilan</Txt></View></View>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: c.primarySoft }]}><Ionicons name="eye-outline" size={19} color={c.primary} /></View>
            <View style={styles.copy}><Txt variant="bodySemibold">Reading mode</Txt><Txt variant="tiny" color={c.muted}>Warna lebih lembut untuk nyaman baca lama</Txt></View>
            <Switch
              accessibilityLabel="Reading mode"
              value={settings.readingMode}
              onValueChange={(readingMode) => update({ readingMode })}
              trackColor={{ false: c.borderStrong, true: c.primary }}
              thumbColor={c.white}
            />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}><View style={styles.sectionTitleRow}><View style={[styles.sectionAccent, styles.sectionAccentAlt]} /><Txt variant="h3">Perilaku</Txt></View></View>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: c.infoSoft }]}><Ionicons name="notifications-outline" size={19} color={c.info} /></View>
            <View style={styles.copy}><Txt variant="bodySemibold">Notifikasi</Txt><Txt variant="tiny" color={c.muted}>Tampilkan penanda pengingat tugas</Txt></View>
            <Switch
              accessibilityLabel="Notifikasi"
              value={settings.notifications}
              onValueChange={(notifications) => update({ notifications })}
              trackColor={{ false: c.borderStrong, true: c.primary }}
              thumbColor={c.white}
            />
          </View>
        </Card>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: c.successSoft }]}><Ionicons name="speedometer-outline" size={19} color={c.success} /></View>
            <View style={styles.copy}><Txt variant="bodySemibold">Kurangi animasi</Txt><Txt variant="tiny" color={c.muted}>Nonaktifkan transisi antar halaman</Txt></View>
            <Switch
              accessibilityLabel="Kurangi animasi"
              value={settings.reduceMotion}
              onValueChange={(reduceMotion) => update({ reduceMotion })}
              trackColor={{ false: c.borderStrong, true: c.primary }}
              thumbColor={c.white}
            />
          </View>
        </Card>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: c.primarySoft }]}><Ionicons name="play-skip-forward-outline" size={19} color={c.primary} /></View>
            <View style={styles.copy}><Txt variant="bodySemibold">Tab awal</Txt><Txt variant="tiny" color={c.muted}>Halaman pertama saat masuk akun</Txt></View>
          </View>
          <View style={styles.tabGrid}>
            {DEFAULT_TABS.map((tab) => {
              const active = settings.defaultTab === tab.id;
              return <Pressable key={tab.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => update({ defaultTab: tab.id })} style={[styles.tab, active && styles.tabActive]}>
                <Ionicons name={tab.icon} size={15} color={active ? c.primary : c.muted} />
                <Txt variant="tiny" color={active ? c.primary : c.textSoft}>{tab.label}</Txt>
              </Pressable>;
            })}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}><View style={styles.sectionTitleRow}><View style={[styles.sectionAccent, styles.sectionAccentAlt]} /><Txt variant="h3">Akun</Txt></View></View>
        <Card style={styles.card}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/profile' as Href)} style={styles.linkRow}>
            <View style={[styles.icon, { backgroundColor: c.primarySoft }]}><Ionicons name="person-outline" size={19} color={c.primary} /></View>
            <View style={styles.copy}><Txt variant="bodySemibold">Profil saya</Txt><Txt variant="tiny" color={c.muted} numberOfLines={1}>{profile.name} · {profile.npm}</Txt></View>
            <Ionicons name="chevron-forward" size={16} color={c.mutedLight} />
          </Pressable>
        </Card>
        <Button label="Keluar dari akun" variant="secondary" icon="log-out-outline" fullWidth onPress={() => router.replace('/login' as Href)} />
      </View>

      <View style={styles.about}>
        <Txt variant="tiny" color={c.muted}>Kuliahku · Versi {Constants.expoConfig?.version ?? '1.0.0'}</Txt>
      </View>
    </AppScreen>
  );
}
