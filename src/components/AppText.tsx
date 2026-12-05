import { Text, type TextProps } from 'react-native';

import { useTheme, type TextVariant, type ThemeColors } from '@/theme';

type ColorName = keyof Pick<ThemeColors, 'text' | 'textSecondary' | 'textMuted' | 'link' | 'error' | 'success' | 'onPrimary' | 'onSecondary'>;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ColorName;
  center?: boolean;
}

/** Text using the brand type scale. Scales with the device text-size setting. */
export function AppText({ variant = 'body', color = 'text', center, style, ...rest }: AppTextProps) {
  const { typography, colors } = useTheme();
  const isHeading = variant === 'display' || variant === 'h1' || variant === 'h2' || variant === 'h3';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={isHeading ? 1.6 : 2}
      style={[typography[variant], { color: colors[color] }, center && { textAlign: 'center' }, style]}
      {...rest}
    />
  );
}
