import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt } from '@/components/Txt';
import { colors, fonts, radius, shadowLg, spacing, statusMeta } from '@/theme';
import type { TaskStatus } from '@/types';

interface StatusSheetProps {
  visible: boolean;
  current: TaskStatus;
  onClose: () => void;
  onSelect: (status: TaskStatus) => void;
}

const DESCRIPTIONS: Record<TaskStatus, string> = {
  belum: 'Tugas belum mulai dikerjakan.',
  proses: 'Sedang dikerjakan, belum selesai.',
  selesai: 'Tugas sudah selesai dikerjakan.',
};

const ICONS: Record<TaskStatus, ComponentProps<typeof Ionicons>['name']> = {
  belum: 'ellipse-outline',
  proses: 'time-outline',
  selesai: 'checkmark-circle-outline',
};

const ORDER: TaskStatus[] = ['belum', 'proses', 'selesai'];

export function StatusSheet({ visible, current, onClose, onSelect }: StatusSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Txt variant="h2">Ubah Status</Txt>
              <Txt variant="caption" color={colors.muted} style={styles.subtitle}>
                Pilih tahap pengerjaan yang paling sesuai.
              </Txt>
            </View>
            <Pressable onPress={onClose} style={styles.close} hitSlop={8}>
              <Ionicons name="close" size={20} color={colors.muted} />
            </Pressable>
          </View>

          <View style={styles.options}>
            {ORDER.map((status) => {
              const meta = statusMeta[status];
              const active = status === current;
              return (
                <Pressable
                  key={status}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    onSelect(status);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.option,
                    active && { borderColor: meta.dot, backgroundColor: meta.soft },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={[styles.optionIcon, { backgroundColor: active ? colors.surface : meta.soft }]}>
                    <Ionicons name={ICONS[status]} size={21} color={meta.color} />
                  </View>
                  <View style={styles.optionText}>
                    <Txt variant="bodySemibold" color={active ? meta.color : colors.text}>
                      {meta.label}
                    </Txt>
                    <Txt variant="tiny" color={colors.muted}>
                      {DESCRIPTIONS[status]}
                    </Txt>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { borderColor: active ? meta.dot : colors.borderStrong },
                      active && { backgroundColor: meta.dot },
                    ]}
                  >
                    {active ? <Ionicons name="checkmark" size={13} color={colors.white} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    ...shadowLg,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  subtitle: {
    marginTop: 2,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
