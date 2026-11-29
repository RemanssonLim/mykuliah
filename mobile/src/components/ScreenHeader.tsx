import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { useSettings } from '@/store/SettingsProvider';

import { radius, spacing, getColors } from '@/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  close?: boolean;
  right?: ReactNode;
  showBack?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  close = false,
  right,
  showBack = true,
}: ScreenHeaderProps) {
  const router = useRouter();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  return (
    <View style={styles.header}>
      <View style={styles.side}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={close ? 'Tutup' : 'Kembali'}
            onPress={onBack ?? (() => router.back())}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            hitSlop={8}
          >
            <Ionicons name={close ? 'close' : 'arrow-back'} size={21} color={c.text} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.titleWrap}>
        <Txt variant="h3" numberOfLines={1} style={styles.title}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="tiny" color={c.muted} numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  side: {
    width: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  right: {
    alignItems: 'flex-end',
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pressed: {
    backgroundColor: 'transparent',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
});
