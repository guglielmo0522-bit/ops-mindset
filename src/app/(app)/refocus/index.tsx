import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchFocusPlan, watchRefocusLogs } from '@/services/refocus';
import { palette, useTheme } from '@/theme';
import type { FocusPlanDoc, RefocusLogDoc, WithId } from '@/types';
import { refocusStats, resetSteps } from '@/utils/refocus';

/** Refocus Center (PLAN.md feature E, Ch. 5): reset now, the athlete's plan, and how often it worked. */
export default function RefocusCenter() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [plan, setPlan] = useState<FocusPlanDoc | null | undefined>(undefined);
  const [logs, setLogs] = useState<WithId<RefocusLogDoc>[]>([]);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchFocusPlan(athleteId, setPlan) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRefocusLogs(athleteId, setLogs) : undefined), [athleteId]);
  if (!athleteId || plan === undefined) return <Screen>{null}</Screen>;

  const stats = refocusStats(logs);
  const steps = resetSteps(plan);

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Refocus Center" subtitle="Notice it, reset, next play." icon="locate" />
      <Button label="Reset now" onPress={() => router.push('/refocus/reset')} />
      <AppText variant="bodySmall" color="textMuted" center>
        {steps.map((s) => (s.key === 'cue' ? `“${s.title}”` : s.title)).join(' → ')}
      </AppText>

      {plan ? (
        <Card onPress={() => router.push('/refocus/plan')} accessibilityLabel="My refocus plan. Tap to edit">
          <AppText variant="label" style={{ color: palette.orange }}>
            My refocus plan
          </AppText>
          {plan.cueWord ? <AppText>Cue word: “{plan.cueWord}”</AppText> : null}
          {plan.physicalReset ? <AppText>Physical reset: {plan.physicalReset}</AppText> : null}
          <AppText>Reset breath: {plan.resetBreath ? 'Yes' : 'No'}</AppText>
          {plan.controllables.length ? (
            <AppText variant="bodySmall" color="textSecondary">
              In my control: {plan.controllables.join(', ')}
            </AppText>
          ) : null}
          {plan.distractions.length ? (
            <AppText variant="bodySmall" color="textSecondary">
              Watch for: {plan.distractions.join(', ')}
            </AppText>
          ) : null}
          <AppText variant="bodyStrong" color="link">
            Edit →
          </AppText>
        </Card>
      ) : (
        <Card>
          <AppText variant="h3">Make the reset yours</AppText>
          <AppText color="textSecondary">
            Sort what you control from what you don’t, name your distractions, and pick your own cue word and reset. Takes
            about five minutes.
          </AppText>
          <Button label="Build my refocus plan" variant="secondary" onPress={() => router.push('/refocus/plan')} />
        </Card>
      )}

      {stats.used > 0 ? (
        <View style={{ gap: spacing.xs }}>
          <AppText variant="label" color="textMuted">
            So far
          </AppText>
          <AppText>
            You’ve reset {stats.used} {stats.used === 1 ? 'time' : 'times'}, and it worked {stats.worked} {stats.worked === 1 ? 'time' : 'times'}.
          </AppText>
        </View>
      ) : null}
    </Screen>
  );
}
