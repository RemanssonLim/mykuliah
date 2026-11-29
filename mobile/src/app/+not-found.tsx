import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Txt } from '@/components/Txt';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, spacing } from '@/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
      gap: spacing.md,
    },
    title: { textAlign: 'center' },
    subtitle: {
      textAlign: 'center',
      maxWidth: 280,
      marginBottom: spacing.md,
    },
  }), [c]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Txt variant="display" color={c.primary}>404</Txt>
        <Txt variant="h2" style={styles.title}>Halaman tidak ditemukan</Txt>
        <Txt variant="caption" color={c.muted} style={styles.subtitle}>
          Tautan yang Anda buka tidak tersedia di aplikasi Kuliahku.
        </Txt>
        <Button label="Kembali ke Beranda" icon="home-outline" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}
