import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconBadge, type IconName } from './IconBadge';

/** Tab and tool screen header: optional icon, title, subtitle, and an action on the right. */
export function ScreenHeader({ title, subtitle, icon, right }: { title: string; subtitle?: string; icon?: IconName; right?: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.row, { gap: spacing.md }]}>
      {icon ? <IconBadge name={icon} size={26} /> : null}
      <View style={styles.text}>
        <AppText variant="h1">{title}</AppText>
        {subtitle ? <AppText color="textSecondary">{subtitle}</AppText> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
});
