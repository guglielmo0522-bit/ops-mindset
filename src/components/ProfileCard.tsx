import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchTarget, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface ProfileCardProps {
  name: string;
  detail: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Large tappable row for an athlete profile: initial, name and a short detail line. */
export function ProfileCard({ name, detail, onPress, disabled }: ProfileCardProps) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${detail}`}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.lg,
          gap: spacing.lg,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <AppText variant="h3" style={{ color: colors.onPrimary }}>
          {name.slice(0, 1).toUpperCase()}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="h3">{name}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {detail}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: minTouchTarget, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
});
