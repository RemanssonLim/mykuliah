import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Txt } from '@/components/Txt';
import { colors, radius, shadowLg, spacing } from '@/theme';
import { formatDateLong, isSameDay } from '@/utils/date';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

interface DatePickerSheetProps {
  visible: boolean;
  value: Date;
  onClose: () => void;
  onSelect: (date: Date) => void;
}

function startOfGrid(month: Date): Date {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  first.setDate(1 - first.getDay());
  return first;
}

function monthLabel(month: Date): string {
  return month.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function DatePickerSheet({ visible, value, onClose, onSelect }: DatePickerSheetProps) {
  const insets = useSafeAreaInsets();
  const [today] = useState(() => new Date());
  const [draft, setDraft] = useState(value);
  const [viewMonth, setViewMonth] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));

  useEffect(() => {
    if (!visible) return;
    setDraft(value);
    setViewMonth(new Date(value.getFullYear(), value.getMonth(), 1));
  }, [visible, value]);

  const dates = useMemo(() => {
    const first = startOfGrid(viewMonth);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() + index);
      return date;
    });
  }, [viewMonth]);

  const moveMonth = (amount: number) => {
    setViewMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const pickToday = () => {
    const now = new Date();
    setDraft(now);
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Tutup pemilih tanggal" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerBadge}>
              <Ionicons name="calendar-outline" size={19} color={colors.primary} />
            </View>
            <View style={styles.headerCopy}>
              <Txt variant="h2">Pilih tanggal</Txt>
              <Txt variant="tiny" color={colors.muted}>Lompat ke tanggal agenda kuliahmu</Txt>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose} style={styles.close} hitSlop={8}>
              <Ionicons name="close" size={19} color={colors.muted} />
            </Pressable>
          </View>

          <View style={styles.monthNav}>
            <Pressable accessibilityRole="button" accessibilityLabel="Bulan sebelumnya" onPress={() => moveMonth(-1)} style={styles.navButton}>
              <Ionicons name="chevron-back" size={17} color={colors.textSoft} />
            </Pressable>
            <Txt variant="h3">{monthLabel(viewMonth)}</Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Bulan berikutnya" onPress={() => moveMonth(1)} style={styles.navButton}>
              <Ionicons name="chevron-forward" size={17} color={colors.textSoft} />
            </Pressable>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day) => (
              <View key={day} style={styles.weekday}>
                <Txt variant="tiny" color={colors.muted}>{day}</Txt>
              </View>
            ))}
          </View>

          <View style={styles.grid}>
            {dates.map((date) => {
              const inMonth = date.getMonth() === viewMonth.getMonth();
              const selected = isSameDay(date, draft);
              const current = isSameDay(date, today);
              return (
                <View key={date.toISOString()} style={styles.cell}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={formatDateLong(date)}
                    onPress={() => setDraft(date)}
                    style={({ pressed }) => [
                      styles.day,
                      selected && styles.daySelected,
                      current && !selected && styles.dayToday,
                      pressed && styles.dayPressed,
                    ]}
                  >
                    <Txt variant="captionMedium" color={selected ? colors.white : inMonth ? colors.text : colors.mutedLight}>
                      {date.getDate()}
                    </Txt>
                    {current ? <View style={[styles.todayDot, selected && styles.todayDotSelected]} /> : null}
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={styles.selection}>
            <View style={styles.selectionIcon}>
              <Ionicons name="sparkles-outline" size={16} color={colors.primary} />
            </View>
            <View style={styles.selectionCopy}>
              <Txt variant="tiny" color={colors.muted}>Tanggal dipilih</Txt>
              <Txt variant="bodySemibold" numberOfLines={1}>{formatDateLong(draft)}</Txt>
            </View>
          </View>

          <View style={styles.actions}>
            <Button label="Hari ini" variant="soft" icon="today-outline" onPress={pickToday} style={styles.action} />
            <Button
              label="Terapkan"
              icon="checkmark"
              onPress={() => {
                onSelect(draft);
                onClose();
              }}
              style={styles.action}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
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
    width: '100%',
    maxWidth: 420,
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
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerBadge: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navButton: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekday: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 4,
  },
  cell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  daySelected: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  dayToday: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  dayPressed: {
    opacity: 0.7,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  todayDotSelected: {
    backgroundColor: colors.white,
  },
  selection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
  },
  selectionIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionCopy: {
    flex: 1,
    gap: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  action: {
    flex: 1,
  },
});
