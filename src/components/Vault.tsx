import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Rect } from 'react-native-svg';

import { palette } from '@/theme';
import { vaultFill } from '@/utils/game';

import { AppText } from './AppText';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

/**
 * The Confidence Bank vault: a jar with a coin slot that fills toward the next deposit milestone.
 * Placeholder art until OPS supplies illustrations (PLAN.md decision 18).
 */
export function Vault({ deposits, size = 150 }: { deposits: number; size?: number }) {
  const { level, progress, next } = vaultFill(deposits);
  const w = size * 0.78;
  const h = size;
  const x = (size - w) / 2;
  const top = size * 0.12;
  const inner = h - top - 6;
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withSpring(progress, { damping: 14 });
  }, [fill, progress]);
  const animatedProps = useAnimatedProps(() => ({ y: top + inner * (1 - fill.value), height: inner * fill.value }));

  return (
    <View
      accessible
      accessibilityLabel={`Confidence Bank vault level ${level}. ${deposits} deposits${next ? `, ${next - deposits} to the next level` : ''}.`}
      style={{ alignItems: 'center', gap: 6 }}
    >
      <Svg width={size} height={h}>
        <Defs>
          <ClipPath id="jar">
            <Rect x={x} y={top} width={w} height={h - top - 2} rx={w * 0.22} />
          </ClipPath>
        </Defs>
        <Rect x={size / 2 - w * 0.18} y={2} width={w * 0.36} height={top - 2} rx={4} fill={palette.cardBorder} />
        <Rect x={size / 2 - w * 0.12} y={top * 0.45} width={w * 0.24} height={3} rx={1.5} fill={palette.navy} />
        <Rect x={x} y={top} width={w} height={h - top - 2} rx={w * 0.22} fill="rgba(255,255,255,0.06)" stroke={palette.cardBorder} strokeWidth={2} />
        <AnimatedRect x={x} width={w} fill={palette.orange} clipPath="url(#jar)" animatedProps={animatedProps} />
        {progress > 0.15 ? <Circle cx={size / 2 - w * 0.15} cy={top + inner * (1 - progress) + 14} r={5} fill="rgba(255,255,255,0.35)" /> : null}
      </Svg>
      <AppText variant="h3" style={{ color: palette.orange }}>
        Vault level {level}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {next ? `${deposits} deposits · ${next - deposits} to level ${level + 1}` : `${deposits} deposits · full vault`}
      </AppText>
    </View>
  );
}
