import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

export interface FilterChipItem<T extends string> {
  key: T;
  label: string;
  count?: number;
}

interface FilterChipsProps<T extends string> {
  items: FilterChipItem<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterChips<T extends string>({ items, value, onChange }: FilterChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.chip,
              active ? styles.chipActive : styles.chipIdle,
              pressed && { opacity: 0.82 },
            ]}
          >
            <Text style={[styles.label, active ? styles.labelActive : styles.labelIdle]}>
              {item.label}
            </Text>
            {typeof item.count === 'number' ? (
              <Text style={[styles.count, active ? styles.countActive : styles.countIdle]}>
                {item.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  labelActive: {
    color: colors.white,
  },
  labelIdle: {
    color: colors.textSoft,
  },
  count: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    minWidth: 18,
    textAlign: 'center',
    borderRadius: radius.pill,
    overflow: 'hidden',
    paddingVertical: 1,
    paddingHorizontal: 5,
  },
  countActive: {
    color: colors.primary,
    backgroundColor: colors.white,
  },
  countIdle: {
    color: colors.muted,
    backgroundColor: colors.surfaceAlt,
  },
});
