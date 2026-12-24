import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { gradients, palette, useTheme } from '@/theme';
import { levelFor } from '@/utils/game';

import { AppText } from './AppText';

/** Level and progress to the next one, from the athlete's Mental Reps. The bar fills with an animation. */
export function LevelBar({ reps, compact }: { reps: number; compact?: boolean }) {
  const { spacing, radii, colors } = useTheme();
  const level = levelFor(reps);
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(level.progress, { duration: 700 });
  }, [fill, level.progress]);

  const barStyle = useAnimatedStyle(() => ({ width: `${Math.round(fill.value * 100)}%` }));
  const label = level.nextName ? `${level.toNext} reps to ${level.nextName}` : 'Top level reached';

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Level ${level.name}. ${reps} Mental Reps. ${label}`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(level.progress * 100) }}
      style={{ gap: spacing.xs, padding: compact ? 0 : spacing.lg, borderRadius: radii.lg, borderWidth: compact ? 0 : 1, borderColor: colors.border, backgroundImage: compact ? undefined : gradients.card }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <AppText variant="h3" style={{ color: palette.orange }}>
          {level.name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {reps} Mental Reps
        </AppText>
      </View>
      <View style={{ height: 12, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <Animated.View style={[{ height: '100%', borderRadius: radii.pill, backgroundColor: palette.orange }, barStyle]} />
      </View>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}
