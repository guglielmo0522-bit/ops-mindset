import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Checkbox, ChoiceChips, Screen, ScreenHeader, TextField } from '@/components';
import { CUES } from '@/content/cues';
import { exerciseById, type ExerciseStep } from '@/content/exercises';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { saveFocusPlan, watchFocusPlan } from '@/services/refocus';
import { useToast } from '@/providers/ToastProvider';
import { useTheme } from '@/theme';
import type { FocusPlanDoc } from '@/types';
import { FOCUS_LIMITS, linesToList } from '@/utils/refocus';

type ListStep = Extract<ExerciseStep, { kind: 'list' }>;
const exercise = exerciseById('focus-refocus');
const listStep = (id: string) => exercise.steps.find((s): s is ListStep => s.kind === 'list' && s.id === id)!;
const CUE_OPTIONS = CUES.refocus.map((c) => ({ value: c.text, label: c.text }));

/** Build or edit the refocus plan (Ch. 5): controllables, distractions, and the reset technique. */
export default function RefocusPlan() {
  const { activeAthlete } = useActiveAthlete();
  const [plan, setPlan] = useState<FocusPlanDoc | null | undefined>(undefined);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchFocusPlan(athleteId, setPlan) : undefined), [athleteId]);
  if (!athleteId || plan === undefined) return <Screen>{null}</Screen>;
  return <PlanForm athleteId={athleteId} plan={plan} />;
}

function PlanForm({ athleteId, plan }: { athleteId: string; plan: FocusPlanDoc | null }) {
  const { spacing } = useTheme();
  const toast = useToast();
  const [controllables, setControllables] = useState(plan?.controllables.join('\n') ?? '');
  const [uncontrollables, setUncontrollables] = useState(plan?.uncontrollables.join('\n') ?? '');
  const [distractions, setDistractions] = useState(plan?.distractions.join('\n') ?? '');
  const [breath, setBreath] = useState(plan?.resetBreath ?? true);
  const [cueWord, setCueWord] = useState(plan?.cueWord ?? '');
  const [physical, setPhysical] = useState(plan?.physicalReset ?? '');

  function save() {
    const cue = cueWord.trim().slice(0, FOCUS_LIMITS.cueMax);
    const reset = physical.trim().slice(0, FOCUS_LIMITS.resetMax);
    saveFocusPlan(
      athleteId,
      {
        controllables: linesToList(controllables, FOCUS_LIMITS.listMax),
        uncontrollables: linesToList(uncontrollables, FOCUS_LIMITS.listMax),
        distractions: linesToList(distractions, FOCUS_LIMITS.distractionsMax),
        resetBreath: breath,
        ...(cue ? { cueWord: cue } : {}),
        ...(reset ? { physicalReset: reset } : {}),
      },
      !plan,
    );
    toast({ title: 'Refocus plan saved' });
    router.back();
  }

  const lists = [
    { step: listStep('controllables'), value: controllables, set: setControllables },
    { step: listStep('uncontrollables'), value: uncontrollables, set: setUncontrollables },
    { step: listStep('distractions'), value: distractions, set: setDistractions },
  ];

  return (
    <Screen
      footer={
        <>
          <Button label="Save plan" onPress={save} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="My refocus plan" subtitle="One per line. Keep it short." icon="locate" />
      {lists.map(({ step, value, set }) => (
        <View key={step.id} style={{ gap: spacing.xs }}>
          <TextField label={step.title} value={value} onChangeText={set} multiline placeholder={step.examples?.text.replace(/^Examples: /, '')} />
          <AppText variant="caption" color="textMuted">
            {step.prompt.text}
          </AppText>
        </View>
      ))}

      <AppText variant="h2">My reset</AppText>
      <Checkbox label="Reset breath: one deep breath, relax my body" checked={breath} onChange={setBreath} />
      <ChoiceChips label="Pick a cue word, or write your own" options={CUE_OPTIONS} value={CUE_OPTIONS.some((o) => o.value === cueWord) ? cueWord : null} onChange={(v) => setCueWord(v ?? '')} allowClear />
      <TextField label="My cue word or phrase" value={cueWord} onChangeText={setCueWord} maxLength={FOCUS_LIMITS.cueMax} placeholder="Next play" />
      <TextField label="My physical reset" value={physical} onChangeText={setPhysical} maxLength={FOCUS_LIMITS.resetMax} placeholder="Brush my shoulder" />
    </Screen>
  );
}
