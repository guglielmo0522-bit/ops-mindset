import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { palette } from '@/theme';

import { AppText } from './AppText';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Half-circle gauge (0–100), like a speedometer, for the Mental Fitness meter. */
export function Gauge({ value, label, caption, size = 240 }: { value: number; label: string; caption?: string; size?: number }) {
  const stroke = 18;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const length = Math.PI * r;
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(Math.max(0, Math.min(100, value)) / 100, { duration: 900 });
  }, [fill, value]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - fill.value) }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Mental Fitness ${value} out of 100. ${label}`}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      style={{ alignItems: 'center' }}
    >
      <Svg width={size} height={size / 2 + stroke / 2}>
        <Defs>
          <LinearGradient id="gauge" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={palette.blue} />
            <Stop offset="1" stopColor={palette.orange} />
          </LinearGradient>
        </Defs>
        <Path d={arc} stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} fill="none" strokeLinecap="round" />
        <AnimatedPath d={arc} stroke="url(#gauge)" strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${length} ${length}`} animatedProps={animatedProps} />
      </Svg>
      <View style={{ position: 'absolute', bottom: 0, alignItems: 'center' }}>
        <AppText variant="display" style={{ color: palette.white }}>
          {value}
        </AppText>
        <AppText variant="label" style={{ color: palette.orange }}>
          {label}
        </AppText>
      </View>
      {caption ? (
        <AppText variant="caption" color="textMuted" center style={{ marginTop: 8 }}>
          {caption}
        </AppText>
      ) : null}
    </View>
  );
}
