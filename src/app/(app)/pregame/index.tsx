import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { exerciseById } from '@/content/exercises';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchRoutine } from '@/services/routine';
import { palette, useTheme } from '@/theme';
import type { RoutineDoc } from '@/types';
import { PHASES, routineIsEmpty, WARMUP_TOOLS } from '@/utils/routine';

const exercise = exerciseById('pregame-routine');
const toolName = (key: string) => WARMUP_TOOLS.find((t) => t.key === key)?.short ?? key;

/** Pre-Game Prep (PLAN.md feature F, Ch. 8): start the warm-up, or build and edit the routine. */
export default function PreGame() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [routine, setRoutine] = useState<RoutineDoc | null | undefined>(undefined);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchRoutine(athleteId, setRoutine) : undefined), [athleteId]);
  if (!athleteId || routine === undefined) return <Screen>{null}</Screen>;

  const ready = routine && !routineIsEmpty(routine);

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Pre-Game Prep" subtitle="Warm up your mind like you warm up your body." icon="play-circle" />
      {ready ? (
        <>
          <Button label="Start my warm-up" onPress={() => router.push('/pregame/run')} />
          <View style={{ gap: spacing.sm }}>
            {PHASES.map((p) => {
              const tools = routine.phases[p.key] ?? [];
              const note = routine.phaseNotes?.[p.key];
              if (tools.length === 0 && !note) return null;
              return (
                <Card key={p.key}>
                  <AppText variant="label" style={{ color: palette.orange }}>
                    {p.title}
                  </AppText>
                  {tools.length ? <AppText>{tools.map((t) => toolName(t.tool)).join(' · ')}</AppText> : null}
                  {note ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      {note}
                    </AppText>
                  ) : null}
                </Card>
              );
            })}
          </View>
          <Button label="Edit my routine" variant="outline" onPress={() => router.push('/pregame/edit')} />
        </>
      ) : (
        <Card>
          <AppText variant="h3">Build your routine</AppText>
          <AppText color="textSecondary">{exercise.summary.text}</AppText>
          <AppText variant="bodySmall" color="textMuted">
            Notice your pre-game thoughts, pick your tools, and decide when you’ll use each one. About five minutes.
          </AppText>
          <Button label="Build my routine" variant="secondary" onPress={() => router.push('/pregame/edit')} />
        </Card>
      )}
    </Screen>
  );
}
