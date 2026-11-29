import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { useSettings } from '@/store/SettingsProvider';

import { fonts, getColors, radius, spacing } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'sm';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ComponentProps<typeof Ionicons>['name'];
  iconRight?: ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);

  const VARIANTS: Record<
    ButtonVariant,
    { background: string; border: string; text: string; icon: string; pressed: string }
  > = {
    primary: {
      background: c.primary,
      border: c.primary,
      text: c.white,
      icon: c.white,
      pressed: c.primaryDark,
    },
    secondary: {
      background: c.surface,
      border: c.borderStrong,
      text: c.text,
      icon: c.text,
      pressed: c.surfaceAlt,
    },
    soft: {
      background: c.primarySoft,
      border: c.primarySoft,
      text: c.primary,
      icon: c.primary,
      pressed: c.primaryBorder,
    },
    ghost: {
      background: 'transparent',
      border: 'transparent',
      text: c.muted,
      icon: c.muted,
      pressed: c.surfaceAlt,
    },
    danger: {
      background: c.dangerSoft,
      border: c.dangerSoft,
      text: c.danger,
      icon: c.danger,
      pressed: c.dangerSoft,
    },
  };

  const tone = VARIANTS[variant];
  const small = size === 'sm';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        small ? styles.small : styles.medium,
        {
          backgroundColor: pressed ? tone.pressed : tone.background,
          borderColor: tone.border,
          opacity: disabled ? 0.5 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={tone.text} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 15 : 18} color={tone.icon} /> : null}
          <Text
            style={[
              styles.label,
              { color: tone.text, fontSize: small ? 12.5 : 14 },
              small && styles.labelSmall,
            ]}
          >
            {label}
          </Text>
          {iconRight ? <Ionicons name={iconRight} size={small ? 15 : 18} color={tone.icon} /> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  medium: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  small: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontFamily: fonts.semibold,
    letterSpacing: -0.1,
  },
  labelSmall: {
    fontFamily: fonts.semibold,
  },
});
