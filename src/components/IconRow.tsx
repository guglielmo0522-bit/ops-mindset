import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchTarget, shadows, useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconBadge, type IconName } from './IconBadge';

export interface IconRowProps {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  /** Right side: a chevron (default), a lock for content not yet available, or nothing. */
  trailing?: 'chevron' | 'lock' | 'none';
  /** Light rows (navy text) stand out on the navy background; dark rows sit inside cards. */
  tone?: 'light' | 'dark';
}

/** List row from the OPS screen preview: orange icon, title, subtitle, chevron. */
export function IconRow({ icon, title, subtitle, onPress, trailing = 'chevron', tone = 'light' }: IconRowProps) {
  const { colors, radii, spacing } = useTheme();
  const light = tone === 'light';
  const fg = light ? colors.onRow : colors.text;
  const fg2 = light ? colors.onRowSecondary : colors.textSecondary;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityState={trailing === 'lock' ? { disabled: true } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.md,
          borderRadius: radii.md,
          backgroundColor: light ? colors.row : 'rgba(255, 255, 255, 0.04)',
          borderWidth: light ? 0 : 1,
          borderColor: colors.border,
          boxShadow: light ? shadows.card : undefined,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <IconBadge name={icon} size={20} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" style={{ color: fg }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" style={{ color: fg2 }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing === 'chevron' ? <Ionicons name="chevron-forward" size={20} color={fg2} /> : null}
      {trailing === 'lock' ? <Ionicons name="lock-closed" size={18} color={fg2} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: minTouchTarget + 16 },
  text: { flex: 1, gap: 2 },
});
