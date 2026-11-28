import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Txt } from '@/components/Txt';
import { colors, spacing } from '@/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Txt variant="display" color={colors.primary}>
          404
        </Txt>
        <Txt variant="h2" style={styles.title}>
          Halaman tidak ditemukan
        </Txt>
        <Txt variant="caption" color={colors.muted} style={styles.subtitle}>
          Tautan yang Anda buka tidak tersedia di aplikasi Kuliahku.
        </Txt>
        <Button label="Kembali ke Beranda" icon="home-outline" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: spacing.md,
  },
});
