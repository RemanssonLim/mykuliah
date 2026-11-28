import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { categoryMeta, colors, fonts, radius, statusMeta } from '@/theme';
import type { TaskCategory, TaskStatus } from '@/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface BadgeProps {
  label: string;
  color: string;
  soft: string;
  icon?: IconName;
  size?: 'sm' | 'md';
}

export function Badge({ label, color, soft, icon, size = 'sm' }: BadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        size === 'md' && styles.badgeMd,
        { backgroundColor: soft, borderColor: `${color}22` },
      ]}
    >
      {icon ? <Ionicons name={icon} size={size === 'md' ? 14 : 12} color={color} /> : null}
      <Text style={[styles.label, { color, fontSize: size === 'md' ? 12 : 10.5 }]}>{label}</Text>
    </View>
  );
}

export function StatusBadge({ status, size = 'sm' }: { status: TaskStatus; size?: 'sm' | 'md' }) {
  const meta = statusMeta[status];
  return (
    <Badge
      label={meta.label}
      color={meta.color}
      soft={meta.soft}
      icon={meta.icon as IconName}
      size={size}
    />
  );
}

export function CategoryBadge({
  category,
  size = 'sm',
}: {
  category: TaskCategory;
  size?: 'sm' | 'md';
}) {
  const meta = categoryMeta[category];
  return (
    <Badge
      label={meta.label}
      color={meta.color}
      soft={meta.soft}
      icon={meta.icon as IconName}
      size={size}
    />
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
  },
  label: {
    fontFamily: fonts.semibold,
    letterSpacing: 0.1,
  },
});
