import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, AthleteCard, Card, Gauge, Ring, Screen, ScreenHeader } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { CHALLENGES } from '@/content/challenges';
import { watchBank } from '@/services/bank';
import { watchChallenges } from '@/services/challenges';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchFocusPlan, watchRefocusLogs } from '@/services/refocus';
import { palette, useTheme } from '@/theme';
import type { ChallengeDoc, GoalDoc, ProgressSummary, RefocusLogDoc, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { athleteCard, fitnessFor } from '@/utils/game';
import { activeGoals } from '@/utils/goals';
import { activeInLast, currentStreak, longestStreak, mindsetAccuracy, recentDays } from '@/utils/progress';
import { refocusStats } from '@/utils/refocus';

const WINDOW = 14;

/**
 * Progress as a scoreboard (UX review 3): the Athlete Card (with the level), the Mental Fitness gauge with the
 * 14-day strip and streak, and the detailed stats one tap away.
 */
export default function Progress() {
  const { spacing, radii, colors } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [logs, setLogs] = useState<WithId<RefocusLogDoc>[]>([]);
  const [deposits, setDeposits] = useState(0);
  const [hasPlan, setHasPlan] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [challenges, setChallenges] = useState<WithId<ChallengeDoc>[]>([]);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchProgress(athleteId, setSummary) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRefocusLogs(athleteId, setLogs) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, (e) => setDeposits(e.length)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchFocusPlan(athleteId, (pl) => setHasPlan(!!pl)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchChallenges(athleteId, setChallenges) : undefined), [athleteId]);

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
      <ScreenHeader title="My Progress" />
      {activeAthlete ? <AthleteCard name={activeAthlete.displayName} sport={activeAthlete.sport} reps={summary?.reps ?? 0} stats={card} /> : null}

      <Card>
        <Gauge value={fitness.value} label={fitness.label} />
        <View style={[styles.strip, { gap: 4 }]} accessibilityLabel={`Active ${activeCount} of the last ${WINDOW} days`}>
          {days.map((d) => (
            <View
              key={d.date}
              style={[styles.day, { borderRadius: radii.sm, backgroundColor: d.active ? palette.orange : 'rgba(255,255,255,0.08)', borderColor: d.date === today ? palette.white : 'transparent' }]}
            />
          ))}
        </View>
        <AppText variant="bodySmall" color="textSecondary" center>
          {dates.length === 0
            ? 'Any mental training counts: a goal, a session, a deposit, a reset or a reflection.'
            : `${streak}-day streak · best ${best} · active ${activeCount} of the last ${WINDOW} days`}
        </AppText>
      </Card>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" color="textMuted">
          Badges · {challenges.filter((c) => c.badge).length} of {CHALLENGES.length}
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {CHALLENGES.map((c) => {
            const earned = challenges.some((d) => d.id === c.id && d.badge);
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={`${c.title} badge${earned ? ', earned' : ', not earned yet'}`}
                onPress={() => router.push({ pathname: '/challenges/[id]', params: { id: c.id } })}
                style={[styles.badge, { borderRadius: radii.pill, borderColor: earned ? palette.orange : colors.border, backgroundColor: earned ? 'rgba(247,144,30,0.15)' : 'transparent' }]}
              >
                <Ionicons name="ribbon" size={22} color={earned ? palette.orange : colors.border} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showAll }}
        onPress={() => setShowAll(!showAll)}
        style={[styles.toggle, { gap: spacing.xs }]}
      >
        <AppText variant="bodyStrong" color="link">
          {showAll ? 'Hide stats' : 'See all stats'}
        </AppText>
        <Ionicons name={showAll ? 'chevron-up' : 'chevron-down'} size={16} color={colors.link} />
      </Pressable>

      {showAll ? (
        <Card>
          <View style={[styles.rowPlain, { gap: spacing.lg }]}>
            <Ring progress={(accuracy ?? 0) / 100} size={72} stroke={8}>
              <AppText variant="bodyStrong" style={{ color: palette.orange }}>
                {accuracy === null ? '–' : `${accuracy}%`}
              </AppText>
            </Ring>
            <AppText variant="bodySmall" color="textSecondary" style={styles.flex}>
              {accuracy === null
                ? 'Mindset accuracy: after practices and games, how often you used the right mindset.'
                : `Mindset accuracy: the right mindset in ${summary?.mindsetCorrect ?? 0} of ${summary?.mindsetChecks ?? 0} checks.`}
            </AppText>
          </View>
          {[['Active goals', String(activeGoals(goals).length)] as [string, string], ...rows].map(([label, value]) => (
            <View key={label} style={[styles.row, { borderBottomColor: colors.border }]}>
              <AppText style={styles.flex}>{label}</AppText>
              <AppText variant="bodyStrong">{value}</AppText>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row' },
  day: { flex: 1, aspectRatio: 0.6, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
  rowPlain: { flexDirection: 'row', alignItems: 'center' },
  badge: { flex: 1, aspectRatio: 1, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 44 },
});
