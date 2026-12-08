import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { gradients, palette, shadows, useTheme } from '@/theme';

import { AppText } from './AppText';
import type { IconName } from './IconBadge';

export interface HeroCardProps {
  eyebrow: string;
  title: string;
  body?: string;
  icon: IconName;
  gradient?: string;
  onPress?: () => void;
}

/**
 * Large feature card. The big faded icon stands in for photography until OPS supplies licensed images
 * (decided 2026-12-07); a photo can replace the gradient later without changing screens.
 */
export function HeroCard({ eyebrow, title, body, icon, gradient = gradients.hero, onPress }: HeroCardProps) {
  const { radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${eyebrow}: ${title}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderRadius: radii.lg, padding: spacing.xl, gap: spacing.xs, backgroundImage: gradient, boxShadow: shadows.card, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <View style={styles.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Ionicons name={icon} size={150} color="rgba(255, 255, 255, 0.10)" />
      </View>
      <AppText variant="label" style={{ color: palette.orange }}>
        {eyebrow}
      </AppText>
      <AppText variant="display" style={{ color: palette.white }}>
        {title}
      </AppText>
      {body ? (
        <AppText variant="bodySmall" numberOfLines={3} style={{ color: palette.textOnDarkSecondary, maxWidth: '85%' }}>
          {body}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 170, justifyContent: 'flex-end', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  art: { position: 'absolute', right: -18, top: -10 },
});
