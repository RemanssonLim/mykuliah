import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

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

const VARIANTS: Record<
  ButtonVariant,
  { background: string; border: string; text: string; icon: string; pressed: string }
> = {
  primary: {
    background: colors.primary,
    border: colors.primary,
    text: colors.white,
    icon: colors.white,
    pressed: colors.primaryDark,
  },
  secondary: {
    background: colors.surface,
    border: colors.borderStrong,
    text: colors.text,
    icon: colors.text,
    pressed: colors.surfaceAlt,
  },
  soft: {
    background: colors.primarySoft,
    border: colors.primarySoft,
    text: colors.primary,
    icon: colors.primary,
    pressed: colors.primaryBorder,
  },
  ghost: {
    background: 'transparent',
    border: 'transparent',
    text: colors.muted,
    icon: colors.muted,
    pressed: colors.surfaceAlt,
  },
  danger: {
    background: colors.dangerSoft,
    border: colors.dangerSoft,
    text: colors.danger,
    icon: colors.danger,
    pressed: '#FECACA',
  },
};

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
