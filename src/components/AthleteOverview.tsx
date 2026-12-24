import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { watchBank } from '@/services/bank';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchReflections } from '@/services/reflections';
import { palette, useTheme } from '@/theme';
import type { BankEntryDoc, GoalDoc, ProgressSummary, ReflectionDoc, WithId } from '@/types';
import { addDays, toLocalDate } from '@/utils/dates';
import { activeGoals } from '@/utils/goals';
import { activeInLast, currentStreak } from '@/utils/progress';
import { gameDateLabel } from '@/utils/reflections';

import { AppText } from './AppText';
import { Card } from './Card';
import { LevelBar } from './LevelBar';
import { StatTile } from './StatTile';

/**
 * Parent area view of one athlete. Progress for everyone a parent can see; training details (goals, Bank,
 * reflections) only for profiles in the parent's own account (`full`). A linked teen's parent gets progress only.
 */
export function AthleteOverview({ athleteId, name, full }: { athleteId: string; name: string; full: boolean }) {
  const { spacing } = useTheme();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [entries, setEntries] = useState<WithId<BankEntryDoc>[]>([]);
  const [reflections, setReflections] = useState<WithId<ReflectionDoc>[]>([]);

  useEffect(() => watchProgress(athleteId, setSummary), [athleteId]);
  useEffect(() => (full ? watchGoals(athleteId, setGoals) : undefined), [athleteId, full]);
  useEffect(() => (full ? watchBank(athleteId, setEntries) : undefined), [athleteId, full]);
  useEffect(() => (full ? watchReflections(athleteId, setReflections) : undefined), [athleteId, full]);

  const today = toLocalDate();
  const dates = summary?.activeDates ?? [];
  const active = activeGoals(goals);

  return (
    <View style={{ gap: spacing.lg }}>
      <AppText variant="h2">{name}’s progress</AppText>
      <LevelBar reps={summary?.reps ?? 0} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatTile icon="flame" value={String(currentStreak(dates, today))} label="Day streak" />
        <StatTile icon="checkmark-done" value={`${activeInLast(dates, today, 7)}/7`} label="This week" />
        <StatTile icon="clipboard" value={String(summary?.reflectionsCompleted ?? 0)} label="Reflections" />
      </View>
      {summary?.lastActiveDate ? (
        <AppText variant="bodySmall" color="textMuted">
          Last trained {gameDateLabel(summary.lastActiveDate, today, addDays(today, -1)).toLowerCase()}.
        </AppText>
      ) : (
        <AppText variant="bodySmall" color="textMuted">
          No training yet.
        </AppText>
      )}

      {full ? (
        <>
          <Card>
            <AppText variant="label" style={{ color: palette.orange }}>
              Performance goals
            </AppText>
            {active.length ? (
              active.map((g) => (
                <AppText key={g.id}>
                  • {g.goalText} <AppText variant="caption" color="textMuted">({g.workedOnDates.length} days)</AppText>
                </AppText>
              ))
            ) : (
              <AppText color="textSecondary">No active goals.</AppText>
            )}
          </Card>
          <Card>
            <AppText variant="label" style={{ color: palette.orange }}>
              Confidence Bank
            </AppText>
            <AppText>{entries.length} deposits</AppText>
            {entries.slice(-3).map((e) => (
              <AppText key={e.id} variant="bodySmall" color="textSecondary">
                • {e.text}
              </AppText>
            ))}
          </Card>
          <Card>
            <AppText variant="label" style={{ color: palette.orange }}>
              Recent games
            </AppText>
            {reflections.length ? (
              reflections.slice(0, 3).map((r) => (
                <View key={r.id} style={{ gap: 2 }}>
                  <AppText variant="bodyStrong">{gameDateLabel(r.gameDate, today, addDays(today, -1))}</AppText>
                  {r.quickCheckIn?.emotions.length ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      Felt: {r.quickCheckIn.emotions.join(', ')}
                    </AppText>
                  ) : null}
                  {r.keeps.length ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      Keeps: {r.keeps.map((k) => k.text).join('; ')}
                    </AppText>
                  ) : null}
                  {r.tweaks.length ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      Tweaks: {r.tweaks.map((k) => k.text).join('; ')}
                    </AppText>
                  ) : null}
                </View>
              ))
            ) : (
              <AppText color="textSecondary">No games reflected on yet.</AppText>
            )}
          </Card>
        </>
      ) : null}
    </View>
  );
}
