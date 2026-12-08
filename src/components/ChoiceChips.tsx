import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchTarget, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface ChoiceChipsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
  /** Tapping the selected chip clears it. */
  allowClear?: boolean;
}

/** Wrapping row of single-select chips (blue when selected, per the brand plan). */
export function ChoiceChips<T extends string>({ label, options, value, onChange, allowClear }: ChoiceChipsProps<T>) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      <View style={[styles.wrap, { gap: spacing.sm }]}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={o.label}
              onPress={() => onChange(selected && allowClear ? null : o.value)}
              style={[
                styles.chip,
                {
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.lg,
                  backgroundColor: selected ? colors.secondary : colors.surface,
                  borderColor: selected ? colors.secondary : colors.border,
                },
              ]}
            >
              <AppText variant="bodySmall" style={{ color: selected ? colors.onSecondary : colors.text, fontWeight: selected ? '700' : '400' }}>
                {o.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: minTouchTarget - 8, borderWidth: 1.5, justifyContent: 'center' },
});
