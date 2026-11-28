import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, shadowLg, spacing } from '@/theme';

interface FabProps {
  onPress: () => void;
  label?: string;
  bottom?: number;
}

export function Fab({ onPress, label = 'Tambah Tugas', bottom = 92 }: FabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        { bottom },
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.94 },
      ]}
    >
      <Ionicons name="add" size={22} color={colors.white} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingLeft: 14,
    paddingRight: 18,
    height: 52,
    borderRadius: radius.pill,
    ...shadowLg,
  },
  label: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
});
