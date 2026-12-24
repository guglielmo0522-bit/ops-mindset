import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, LevelBar, Screen, ScreenHeader, StatTile } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchRefocusLogs } from '@/services/refocus';
import { palette, useTheme } from '@/theme';
import type { GoalDoc, ProgressSummary, RefocusLogDoc, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { activeGoals } from '@/utils/goals';
import { activeInLast, currentStreak, longestStreak, mindsetAccuracy, recentDays } from '@/utils/progress';
import { refocusStats } from '@/utils/refocus';

const WINDOW = 14;

/** Progress (PLAN.md feature L): streaks, consistency and what the athlete has built, from the progress summary. */
export default function Progress() {
  const { spacing, radii, colors } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [logs, setLogs] = useState<WithId<RefocusLogDoc>[]>([]);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchProgress(athleteId, setSummary) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRefocusLogs(athleteId, setLogs) : undefined), [athleteId]);

  const today = toLocalDate();
  const dates = summary?.activeDates ?? [];
  const streak = currentStreak(dates, today);
  const best = longestStreak(dates, streak);
  const days = recentDays(dates, today, WINDOW);
  const activeCount = activeInLast(dates, today, WINDOW);
  const accuracy = mindsetAccuracy(summary);
  const refocus = refocusStats(logs);

  const rows: [string, string][] = [
    ['Practice and game sessions', String(summary?.sessionsCompleted ?? 0)],
    ['Days I worked on my goals', String(summary?.goalsWorkedOn ?? 0)],
    ['Reflections completed', String(summary?.reflectionsCompleted ?? 0)],
    ['Tweaks turned into goals', String(summary?.tweaksTurnedIntoGoals ?? 0)],
    ['Refocus resets that worked', refocus.used ? `${refocus.worked} of ${refocus.used}` : '0'],
  ];

  return (
    <Screen edges={['top']}>
      <ScreenHeader title="My Progress" subtitle="Track your mental development over time." />
      <LevelBar reps={summary?.reps ?? 0} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatTile icon="flame" value={String(streak)} label="Day streak" />
        <StatTile icon="trophy" value={String(best)} label="Best streak" />
        <StatTile icon="flag" value={String(activeGoals(goals).length)} label="Goals active" />
      </View>

      <Card>
        <AppText variant="h3">Consistency</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          Active {activeCount} of the last {WINDOW} days
        </AppText>
        <View style={[styles.strip, { gap: 4 }]} accessibilityLabel={`Active ${activeCount} of the last ${WINDOW} days`}>
          {days.map((d) => (
            <View
              key={d.date}
              style={[styles.day, { borderRadius: radii.sm, backgroundColor: d.active ? palette.orange : 'rgba(255,255,255,0.08)', borderColor: d.date === today ? palette.white : 'transparent' }]}
            />
          ))}
        </View>
        {dates.length === 0 ? (
          <AppText variant="bodySmall" color="textMuted">
            Any mental training counts: a goal, a session, a deposit, a reset or a reflection.
          </AppText>
        ) : null}
      </Card>

      <Card>
        <AppText variant="h3">Mindset accuracy</AppText>
        {accuracy === null ? (
          <AppText variant="bodySmall" color="textSecondary">
            After practices and games, the mindset check shows how often you used the right mindset.
          </AppText>
        ) : (
          <>
            <AppText variant="display" style={{ color: palette.orange }}>
              {accuracy}%
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Right mindset in {summary?.mindsetCorrect ?? 0} of {summary?.mindsetChecks ?? 0} checks
            </AppText>
          </>
        )}
      </Card>

      <Card>
        {rows.map(([label, value]) => (
          <View key={label} style={[styles.row, { borderBottomColor: colors.border }]}>
            <AppText style={styles.flex}>{label}</AppText>
            <AppText variant="bodyStrong">{value}</AppText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row' },
  day: { flex: 1, aspectRatio: 0.6, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
});
