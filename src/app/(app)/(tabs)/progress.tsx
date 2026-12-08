import { View } from 'react-native';

import { AppText, Card, Screen, ScreenHeader, StatTile } from '@/components';
import { palette, useTheme } from '@/theme';

/** Progress: real numbers arrive with Phase 3 (streaks, goals, check-ins, mindset accuracy). */
export default function Progress() {
  const { spacing, radii } = useTheme();
  return (
    <Screen edges={['top']}>
      <ScreenHeader title="My Progress" subtitle="Track your mental development over time." />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatTile icon="flame" value="0" label="Day streak" />
        <StatTile icon="ribbon" value="0" label="Challenges" />
        <StatTile icon="flag" value="0" label="Goals active" />
      </View>
      <Card>
        <AppText variant="h3">Mental training consistency</AppText>
        <View style={{ height: 10, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
          <View style={{ width: '0%', height: '100%', backgroundColor: palette.orange }} />
        </View>
        <AppText variant="bodySmall" color="textSecondary">
          Complete any mental training activity to start your streak. Your trends and mindset accuracy show up here as you train.
        </AppText>
      </Card>
    </Screen>
  );
}
