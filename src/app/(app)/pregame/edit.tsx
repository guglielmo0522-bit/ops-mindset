import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader, TextField } from '@/components';
import { exerciseById, type ExerciseStep } from '@/content/exercises';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { saveRoutine, watchRoutine } from '@/services/routine';
import { useToast } from '@/providers/ToastProvider';
import { minTouchTarget, palette, useTheme } from '@/theme';
import type { RoutineDoc, RoutinePhaseKey, RoutineStep } from '@/types';
import { linesToList } from '@/utils/refocus';
import { emptyPhases, PHASES, ROUTINE_LIMITS, toggleTool, WARMUP_TOOLS } from '@/utils/routine';

type ListStep = Extract<ExerciseStep, { kind: 'list' }>;
const exercise = exerciseById('pregame-routine');
const thoughtsStep = exercise.steps.find((s): s is ListStep => s.kind === 'list')!;

/** Build or edit the pre-game routine (Ch. 8): thoughts check, then tools for each phase. */
export default function EditRoutine() {
  const { activeAthlete } = useActiveAthlete();
  const [routine, setRoutine] = useState<RoutineDoc | null | undefined>(undefined);
  const athleteId = activeAthlete?.id;
  useEffect(() => (athleteId ? watchRoutine(athleteId, setRoutine) : undefined), [athleteId]);
  if (!athleteId || routine === undefined) return <Screen>{null}</Screen>;
  return <RoutineForm athleteId={athleteId} routine={routine} />;
}

function RoutineForm({ athleteId, routine }: { athleteId: string; routine: RoutineDoc | null }) {
  const { spacing, colors, radii } = useTheme();
  const toast = useToast();
  const [step, setStep] = useState<'thoughts' | 'tools'>('thoughts');
  const [thoughtText, setThoughtText] = useState(routine?.thoughts.map((t) => t.text).join('\n') ?? '');
  const [unhelpful, setUnhelpful] = useState<string[]>(routine?.thoughts.filter((t) => !t.helpful).map((t) => t.text) ?? []);
  const [phases, setPhases] = useState<Record<RoutinePhaseKey, RoutineStep[]>>(routine?.phases ?? emptyPhases());
  const [notes, setNotes] = useState<Partial<Record<RoutinePhaseKey, string>>>(routine?.phaseNotes ?? {});
  const thoughts = linesToList(thoughtText, ROUTINE_LIMITS.thoughtsMax, ROUTINE_LIMITS.thoughtMax);

  function save() {
    const phaseNotes = Object.fromEntries(
      Object.entries(notes)
        .map(([k, v]) => [k, (v ?? '').trim().slice(0, ROUTINE_LIMITS.noteMax)])
        .filter(([, v]) => v),
    ) as Partial<Record<RoutinePhaseKey, string>>;
    saveRoutine(
      athleteId,
      { name: 'My routine', phases, thoughts: thoughts.map((text) => ({ text, helpful: !unhelpful.includes(text) })), phaseNotes },
      !routine,
    );
    toast({ title: 'Routine saved' });
    router.back();
  }

  if (step === 'thoughts') {
    return (
      <Screen
        footer={
          <>
            <Button label="Next: my tools" onPress={() => setStep('tools')} />
            <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
          </>
        }
      >
        <ScreenHeader title="My pre-game thoughts" subtitle="Step 1 of 2" icon="play-circle" />
        <AppText color="textSecondary">{thoughtsStep.prompt.text}</AppText>
        <TextField
          label="Thoughts I have before competing (one per line)"
          value={thoughtText}
          onChangeText={setThoughtText}
          multiline
          placeholder={'What if I make a mistake?\nI’ve prepared for this.'}
        />
        {thoughts.length ? (
          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" color="textSecondary">
              Tap the ones that create anxiety, pressure or doubt
            </AppText>
            {thoughts.map((t) => {
              const bad = unhelpful.includes(t);
              return (
                <Pressable
                  key={t}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: bad }}
                  accessibilityLabel={`${t}. ${bad ? 'Unhelpful' : 'Helpful'}`}
                  onPress={() => setUnhelpful(bad ? unhelpful.filter((x) => x !== t) : [...unhelpful, t])}
                  style={[styles.thought, { gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surface, borderColor: bad ? palette.orange : colors.border }]}
                >
                  <AppText style={styles.flex}>{t}</AppText>
                  <AppText variant="caption" style={{ color: bad ? palette.orange : colors.textMuted, fontWeight: '700' }}>
                    {bad ? 'UNHELPFUL' : 'HELPFUL'}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Save routine" onPress={save} disabled={PHASES.every((p) => phases[p.key].length === 0)} />
          <Button label="Back" variant="ghost" onPress={() => setStep('thoughts')} />
        </>
      }
    >
      <ScreenHeader title="My warm-up" subtitle="Step 2 of 2" icon="play-circle" />
      <AppText color="textSecondary">Pick the tools you’ll use, and when. Your routine should fit your sport and your schedule.</AppText>
      {PHASES.map((p) => (
        <Card key={p.key}>
          <AppText variant="label" style={{ color: palette.orange }}>
            {p.title}
          </AppText>
          <View style={[styles.wrap, { gap: spacing.sm }]}>
            {WARMUP_TOOLS.map((t) => {
              const on = phases[p.key].some((s) => s.tool === t.key);
              return (
                <Pressable
                  key={t.key}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${t.title}, ${p.short}`}
                  onPress={() => setPhases(toggleTool(phases, p.key, t.key))}
                  style={[styles.chip, { borderRadius: radii.pill, paddingHorizontal: spacing.md, backgroundColor: on ? colors.secondary : 'transparent', borderColor: on ? colors.secondary : colors.border }]}
                >
                  <AppText variant="bodySmall" style={{ color: on ? colors.onSecondary : colors.text, fontWeight: on ? '700' : '400' }}>
                    {t.short}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <TextField
            label="Note (optional)"
            value={notes[p.key] ?? ''}
            onChangeText={(v) => setNotes({ ...notes, [p.key]: v })}
            maxLength={ROUTINE_LIMITS.noteMax}
            placeholder={p.key === 'on_the_way' ? 'My game-day playlist' : undefined}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: minTouchTarget - 8, borderWidth: 1.5, justifyContent: 'center' },
  thought: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, minHeight: minTouchTarget },
});
