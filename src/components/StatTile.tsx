import { StyleSheet, View } from 'react-native';

import { gradients, useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconBadge, type IconName } from './IconBadge';

/** Small stat tile: icon, big number, label (streak, goals, check-ins). */
export function StatTile({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        styles.tile,
        { gap: spacing.xs, padding: spacing.md, borderRadius: radii.lg, borderColor: colors.border, backgroundColor: colors.surface, backgroundImage: gradients.card },
      ]}
    >
      <IconBadge name={icon} size={18} />
      <AppText variant="h2">{value}</AppText>
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, alignItems: 'center', borderWidth: 1 },
});
