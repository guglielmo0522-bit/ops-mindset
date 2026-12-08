import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { palette, useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Orange icon on a soft orange tile, as used on rows and stat tiles. */
export function IconBadge({ name, size = 22, tone = 'orange' }: { name: IconName; size?: number; tone?: 'orange' | 'blue' | 'onDark' }) {
  const { radii } = useTheme();
  const box = size + 18;
  const bg = tone === 'blue' ? 'rgba(67, 120, 188, 0.18)' : tone === 'onDark' ? 'rgba(255, 255, 255, 0.10)' : 'rgba(247, 144, 30, 0.16)';
  const color = tone === 'blue' ? palette.blue : palette.orange;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: box, height: box, borderRadius: radii.md, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={name} size={size} color={color} />
    </View>
  );
}
