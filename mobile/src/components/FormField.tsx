import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { colors, spacing } from '@/theme';

interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({ label, required = false, hint, error, children }: FormFieldProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Txt variant="bodySemibold" style={styles.label}>
          {label}
        </Txt>
        {required ? (
          <Txt variant="bodySemibold" color={colors.danger} style={styles.required}>
            *
          </Txt>
        ) : null}
      </View>
      {children}
      {error ? (
        <Txt variant="tiny" color={colors.danger} style={styles.helper}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt variant="tiny" color={colors.muted} style={styles.helper}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
  },
  required: {
    marginLeft: 2,
    fontSize: 13,
  },
  helper: {
    marginTop: -2,
  },
});
