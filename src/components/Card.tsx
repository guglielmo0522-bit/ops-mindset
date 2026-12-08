import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { gradients, shadows, useTheme } from '@/theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Background gradient; defaults to the raised navy card. */
  gradient?: string;
  style?: StyleProp<ViewStyle>;
}

/** Raised navy card with a subtle gradient, border and shadow. Pressable when onPress is given. */
export function Card({ children, onPress, accessibilityLabel, gradient = gradients.card, style }: CardProps) {
  const { colors, radii, spacing } = useTheme();
  const base: ViewStyle = {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    backgroundImage: gradient,
    boxShadow: shadows.card,
    overflow: 'hidden',
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, { opacity: pressed ? 0.88 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}
