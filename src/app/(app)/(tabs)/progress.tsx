import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, AthleteCard, Card, Gauge, LevelBar, Ring, Screen, ScreenHeader, StatTile } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchBank } from '@/services/bank';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchFocusPlan, watchRefocusLogs } from '@/services/refocus';
import { palette, useTheme } from '@/theme';
import type { GoalDoc, ProgressSummary, RefocusLogDoc, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { athleteCard, fitnessFor } from '@/utils/game';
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
  const [deposits, setDeposits] = useState(0);
  const [hasPlan, setHasPlan] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchProgress(athleteId, setSummary) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRefocusLogs(athleteId, setLogs) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, (e) => setDeposits(e.length)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchFocusPlan(athleteId, (pl) => setHasPlan(!!pl)) : undefined), [athleteId]);

  const today = toLocalDate();
  const dates = summary?.activeDates ?? [];
  const streak = currentStreak(dates, today);
  const best = longestStreak(dates, streak);
  const days = recentDays(dates, today, WINDOW);
  const activeCount = activeInLast(dates, today, WINDOW);
  const accuracy = mindsetAccuracy(summary);
  const refocus = refocusStats(logs);
  const fitness = fitnessFor(activeCount);
  const card = athleteCard({
    deposits,
    resetsUsed: refocus.used,
    hasRefocusPlan: hasPlan,
    mindsetChecks: summary?.mindsetChecks ?? 0,
    mindsetCorrect: summary?.mindsetCorrect ?? 0,
    reflections: summary?.reflectionsCompleted ?? 0,
    tweaksToGoals: summary?.tweaksTurnedIntoGoals ?? 0,
    activeDaysOf14: activeCount,
  });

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
      {activeAthlete ? <AthleteCard name={activeAthlete.displayName} sport={activeAthlete.sport} reps={summary?.reps ?? 0} stats={card} /> : null}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatTile icon="flame" value={String(streak)} label="Day streak" />
        <StatTile icon="trophy" value={String(best)} label="Best streak" />
        <StatTile icon="flag" value={String(activeGoals(goals).length)} label="Goals active" />
      </View>

      <Card>
        <AppText variant="h3">Mental Fitness</AppText>
        <Gauge value={fitness.value} label={fitness.label} caption={`Active ${activeCount} of the last ${WINDOW} days`} />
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
              <Ring progress={accuracy / 100} size={88} stroke={10}>
                <AppText variant="h3" style={{ color: palette.orange }}>
                  {accuracy}%
                </AppText>
              </Ring>
              <AppText variant="bodySmall" color="textSecondary" style={{ flex: 1 }}>
                Right mindset in {summary?.mindsetCorrect ?? 0} of {summary?.mindsetChecks ?? 0} checks
              </AppText>
            </View>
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
