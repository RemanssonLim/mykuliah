import { StyleSheet, View, type ViewProps } from 'react-native';

import { useSettings } from '@/store/SettingsProvider';

import { radius, shadow, spacing, getColors } from '@/theme';

interface CardProps extends ViewProps {
  padded?: boolean;
  elevated?: boolean;
}

export function Card({ padded = true, elevated = false, style, ...rest }: CardProps) {
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  return (
    <View
      {...rest}
      style={[styles.card, padded && styles.padded, elevated && shadow, { backgroundColor: c.surface, borderColor: c.border }, style]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.lg,
  },
});
