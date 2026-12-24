import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader, TextField } from '@/components';
import { exerciseById, type ExerciseStep } from '@/content/exercises';
import { sportExample } from '@/content/sportExamples';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { createGoal } from '@/services/goals';
import { palette, useTheme } from '@/theme';
import { cleanGoalText, GOAL_LIMITS, soundsLikeOutcome } from '@/utils/goals';

type ListStep = Extract<ExerciseStep, { kind: 'list' }>;
type PairsStep = Extract<ExerciseStep, { kind: 'pairs' }>;

const exercise = exerciseById('performance-goals');
const outcomeStep = exercise.steps.find((s): s is ListStep => s.kind === 'list')!;
const goalStep = exercise.steps.find((s): s is PairsStep => s.kind === 'pairs')!;

/**
 * Guided flow from an outcome expectation to a performance goal (Ch. 4): name the result you're hoping for,
 * then write what you'll do that you control. Nudges (never blocks) when the goal still reads like an outcome.
 */
export default function NewGoal() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [step, setStep] = useState<'outcome' | 'goal'>('outcome');
  const [outcome, setOutcome] = useState('');
  const [goal, setGoal] = useState('');
  const [nudged, setNudged] = useState(false);
  if (!activeAthlete) return <Screen>{null}</Screen>;

  const example = sportExample(activeAthlete.sport ?? '');
  const goalText = cleanGoalText(goal, GOAL_LIMITS.goalMax);
  const outcomeText = cleanGoalText(outcome, GOAL_LIMITS.outcomeMax);

  function save() {
    if (!goalText || !activeAthlete) return;
    if (soundsLikeOutcome(goalText) && !nudged) {
      setNudged(true);
      return;
    }
    createGoal(activeAthlete.id, { goalText, ...(outcomeText ? { outcomeExpectation: outcomeText } : {}) });
    router.back();
  }

  if (step === 'outcome') {
    return (
      <Screen
        footer={
          <>
            <Button label={outcomeText ? 'Next' : 'Skip'} onPress={() => setStep('goal')} />
            <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
          </>
        }
      >
        <ScreenHeader title="New goal" subtitle="Step 1 of 2" icon="flag" />
        <AppText variant="h2">{outcomeStep.title}</AppText>
        <AppText color="textSecondary">{outcomeStep.prompt.text}</AppText>
        {outcomeStep.examples ? (
          <AppText variant="bodySmall" color="textMuted">
            {outcomeStep.examples.text}
          </AppText>
        ) : null}
        <TextField
          label="The result I’m hoping for"
          value={outcome}
          onChangeText={setOutcome}
          maxLength={GOAL_LIMITS.outcomeMax}
          placeholder="I want to be a starter."
          returnKeyType="next"
          onSubmitEditing={() => setStep('goal')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label={nudged ? 'Save it anyway' : 'Save goal'} onPress={save} disabled={!goalText} />
          <Button label="Back" variant="ghost" onPress={() => setStep('outcome')} />
        </>
      }
    >
      <ScreenHeader title="New goal" subtitle="Step 2 of 2" icon="flag" />
      <AppText variant="h2">{goalStep.title}</AppText>
      <AppText color="textSecondary">{goalStep.prompt.text}</AppText>
      {outcomeText ? (
        <Card>
          <AppText variant="label" color="textMuted">
            Your outcome
          </AppText>
          <AppText>{outcomeText}</AppText>
        </Card>
      ) : null}
      <TextField
        label={goalStep.answerLabel}
        value={goal}
        onChangeText={(v) => {
          setGoal(v);
          setNudged(false);
        }}
        maxLength={GOAL_LIMITS.goalMax}
        multiline
        autoFocus
        placeholder={example.performanceGoals.items[0]}
      />
      {nudged ? (
        <Card style={{ borderColor: palette.orange }}>
          <AppText variant="bodyStrong">This still sounds like a result.</AppText>
          <AppText color="textSecondary">
            You can’t fully control a result. What will you do, in the moment, that moves you toward it? For example:
            “{example.performanceGoals.items.join('”, “')}”.
          </AppText>
        </Card>
      ) : null}
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" color="textMuted">
          Example
        </AppText>
        {goalStep.example ? (
          <AppText variant="bodySmall" color="textSecondary">
            “{goalStep.example.from}” → “{goalStep.example.to}”
          </AppText>
        ) : null}
        {activeAthlete.sport ? (
          <AppText variant="bodySmall" color="textSecondary">
            For {activeAthlete.sport}: {example.performanceGoals.items.join(', ')}
          </AppText>
        ) : null}
      </View>
    </Screen>
  );
}
