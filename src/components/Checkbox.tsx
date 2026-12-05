import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchTarget, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Large-target checkbox with the whole row tappable. */
export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={[styles.row, { gap: spacing.md, opacity: disabled ? 0.5 : 1 }]}
    >
      <View
        style={[
          styles.box,
          {
            borderRadius: radii.sm,
            borderColor: checked ? colors.secondary : colors.border,
            backgroundColor: checked ? colors.secondary : colors.surface,
          },
        ]}
      >
        {checked ? (
          <AppText variant="label" style={{ color: colors.onSecondary }}>
            ✓
          </AppText>
        ) : null}
      </View>
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', minHeight: minTouchTarget },
  box: { width: 28, height: 28, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  label: { flex: 1 },
});
