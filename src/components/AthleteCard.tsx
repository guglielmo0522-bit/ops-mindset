import { View } from 'react-native';

import { gradients, palette, useTheme } from '@/theme';
import { levelFor, type CardStats } from '@/utils/game';

import { AppText } from './AppText';
import { LevelBar } from './LevelBar';

const ROWS: [keyof CardStats, string][] = [
  ['confidence', 'Confidence'],
  ['focus', 'Focus'],
  ['mindset', 'Mindset'],
  ['growth', 'Growth'],
  ['consistency', 'Consistency'],
];

/** Trading-card style profile: overall rating, level and a mental stat line that grows with the work done. */
export function AthleteCard({ name, sport, reps, stats }: { name: string; sport?: string; reps: number; stats: CardStats }) {
  const { spacing, radii } = useTheme();
  const level = levelFor(reps);
  return (
    <View
      accessible
      accessibilityLabel={`Athlete card. ${name}, ${level.name}. Overall ${stats.overall}. ${ROWS.map(([k, l]) => `${l} ${stats[k]}`).join(', ')}.`}
      style={{ padding: spacing.lg, gap: spacing.md, borderRadius: radii.lg, borderWidth: 2, borderColor: palette.orange, backgroundImage: gradients.hero }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ alignItems: 'center', minWidth: 64 }}>
          <AppText variant="display" style={{ color: palette.orange }}>
            {stats.overall}
          </AppText>
          <AppText variant="label" style={{ color: palette.textOnDarkSecondary }}>
            OVR
          </AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="h2" style={{ color: palette.white }}>
            {name}
          </AppText>
          {sport ? (
            <AppText variant="bodySmall" style={{ color: palette.textOnDarkSecondary }}>
              {sport}
            </AppText>
          ) : null}
        </View>
      </View>
      <LevelBar reps={reps} compact />
      <View style={{ gap: spacing.xs }}>
        {ROWS.map(([key, label]) => (
          <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <AppText variant="label" style={{ color: palette.textOnDarkSecondary, width: 96 }}>
              {label}
            </AppText>
            <View style={{ flex: 1, height: 8, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
              <View style={{ width: `${stats[key]}%`, height: '100%', borderRadius: radii.pill, backgroundColor: palette.orange }} />
            </View>
            <AppText variant="bodyStrong" style={{ color: palette.white, width: 28, textAlign: 'right' }}>
              {stats[key]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
