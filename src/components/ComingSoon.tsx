import { View } from 'react-native';

import { useTheme } from '@/theme';

import { AppText } from './AppText';
import { Screen } from './Screen';

/** Placeholder for tabs whose features are built in Phase 3 (core loop). */
export function ComingSoon({ title, intro, items }: { title: string; intro: string; items: readonly string[] }) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Screen>
      <AppText variant="h1">{title}</AppText>
      <AppText color="textSecondary">{intro}</AppText>
      <View style={{ gap: spacing.sm, padding: spacing.lg, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
        <AppText variant="label" color="textMuted">
          COMING NEXT
        </AppText>
        {items.map((item) => (
          <AppText key={item}>• {item}</AppText>
        ))}
      </View>
    </Screen>
  );
}
