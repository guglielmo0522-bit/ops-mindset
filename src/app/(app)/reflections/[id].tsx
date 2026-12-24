import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, EMPTY_MINDSET_ANSWERS, MindsetCheckFields, Screen, ScreenHeader, TextField, type MindsetAnswers } from '@/components';
import { exerciseById, type ExerciseStep } from '@/content/exercises';
import { sportExample } from '@/content/sportExamples';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchGoals } from '@/services/goals';
import { logRefocus } from '@/services/refocus';
import { saveFollowUp, saveKeepsAndTweaks, watchReflections } from '@/services/reflections';
import { palette } from '@/theme';
import type { GoalDoc, ReflectionDoc, WithId } from '@/types';
import { addDays, toLocalDate } from '@/utils/dates';
import { cleanGoalText, mindsetCheckFrom, refocusFrom } from '@/utils/goals';
import { cleanItems, gameDateLabel, REFLECTION_LIMITS, reflectionStage } from '@/utils/reflections';

type ListStep = Extract<ExerciseStep, { kind: 'list' }>;
const exercise = exerciseById('keeps-tweaks');
const keepsStep = exercise.steps.find((s): s is ListStep => s.kind === 'list' && s.id === 'keeps')!;
const tweaksStep = exercise.steps.find((s): s is ListStep => s.kind === 'list' && s.id === 'tweaks')!;
const followUpQuestions = exercise.reflection ?? [];

/** One game's reflection (Ch. 9): Keeps and Tweaks, Tweak → Goal, then the follow-up after the next practice. */
export default function Reflection() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeAthlete } = useActiveAthlete();
  const [reflection, setReflection] = useState<WithId<ReflectionDoc> | null | undefined>(undefined);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchReflections(athleteId, (list) => setReflection(list.find((r) => r.id === id) ?? null)) : undefined), [athleteId, id]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);

  if (!activeAthlete || !athleteId || reflection === undefined) return <Screen>{null}</Screen>;
  if (reflection === null) {
    return (
      <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
        <AppText>This reflection isn’t available.</AppText>
      </Screen>
    );
  }

  const today = toLocalDate();
  const when = gameDateLabel(reflection.gameDate, today, addDays(today, -1));
  const stage = reflectionStage(reflection);

  if (stage === 'needs_reflection') return <KeepsAndTweaksForm athleteId={athleteId} reflection={reflection} when={when} sport={activeAthlete.sport ?? ''} />;

  return (
    <Screen footer={<Button label="Done" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Post-Game Analysis" subtitle={`${when}’s game`} icon="clipboard" />
      {reflection.quickCheckIn?.emotions.length ? (
        <AppText color="textSecondary">Right after the game you felt: {reflection.quickCheckIn.emotions.join(', ')}</AppText>
      ) : null}

      <Card>
        <AppText variant="label" style={{ color: palette.orange }}>
          Keeps
        </AppText>
        {reflection.keeps.map((k, i) => (
          <AppText key={i}>• {k.text}</AppText>
        ))}
      </Card>

      <Card>
        <AppText variant="label" style={{ color: palette.orange }}>
          Tweaks
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          Choose one or two to turn into performance goals for your next practice.
        </AppText>
        {reflection.tweaks.map((t, i) => {
          const goal = goals.find((g) => g.fromReflectionId === reflection.id && g.fromTweakIndex === i);
          return (
            <View key={i} style={{ gap: 4 }}>
              <AppText>• {t.text}</AppText>
              {goal ? (
                <AppText variant="bodySmall" color="success">
                  ✓ Goal: {goal.goalText}
                </AppText>
              ) : (
                <Button
                  label="Make it a goal"
                  variant="secondary"
                  onPress={() =>
                    router.push({ pathname: '/goals/new', params: { tweak: t.text, reflectionId: reflection.id, tweakIndex: String(i) } })
                  }
                />
              )}
            </View>
          );
        })}
      </Card>

      {stage === 'needs_follow_up' ? <FollowUpForm athleteId={athleteId} reflectionId={reflection.id} /> : null}
      {reflection.followUp ? (
        <Card>
          <AppText variant="label" style={{ color: palette.orange }}>
            Follow-up
          </AppText>
          <AppText>Worked on my goals: {reflection.followUp.workedOnGoals ? 'Yes' : 'Not yet'}</AppText>
          {reflection.followUp.progress ? <AppText>Progress: {reflection.followUp.progress}</AppText> : null}
          {reflection.followUp.stillToImprove ? <AppText>Still to improve: {reflection.followUp.stillToImprove}</AppText> : null}
        </Card>
      ) : null}
    </Screen>
  );
}

function ListFields({ title, values, onChange, placeholder }: { title: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <>
      {values.map((v, i) => (
        <TextField
          key={i}
          label={`${title} ${i + 1}${i === 0 ? '' : ' (optional)'}`}
          value={v}
          onChangeText={(text) => onChange(values.map((x, j) => (j === i ? text : x)))}
          maxLength={REFLECTION_LIMITS.itemMax}
          multiline
          placeholder={i === 0 ? placeholder : undefined}
        />
      ))}
    </>
  );
}

function KeepsAndTweaksForm({ athleteId, reflection, when, sport }: { athleteId: string; reflection: WithId<ReflectionDoc>; when: string; sport: string }) {
  const [keeps, setKeeps] = useState(['', '', '']);
  const [tweaks, setTweaks] = useState(['', '', '']);
  const [answers, setAnswers] = useState<MindsetAnswers>(EMPTY_MINDSET_ANSWERS);
  const saved = useSaved();
  const example = sportExample(sport);
  const k = cleanItems(keeps);
  const t = cleanItems(tweaks);

  function save() {
    const mindsetCheck = mindsetCheckFrom({
      usedRightMindset: answers.used,
      switched: answers.switched === null ? null : answers.switched === 'yes',
      trigger: answers.trigger,
      nextTime: answers.nextTime,
    });
    const refocus = refocusFrom(answers.refocusUsed, answers.refocusWorked);
    saveKeepsAndTweaks(athleteId, reflection.id, k, t, { ...(mindsetCheck ? { mindsetCheck } : {}), ...(refocus ? { refocus } : {}) });
    if (refocus) logRefocus(athleteId, { date: reflection.gameDate, ...refocus, mode: 'game' });
    saved('Reflection saved', 'reflection');
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Save reflection" onPress={save} disabled={k.length === 0 || t.length === 0} />
          <Button label="Later" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Keeps & Tweaks" subtitle={`${when}’s game`} icon="clipboard" />
      <AppText color="textSecondary">{keepsStep.prompt.text}</AppText>
      {keepsStep.examples ? (
        <AppText variant="bodySmall" color="textMuted">
          {keepsStep.examples.text}
        </AppText>
      ) : null}
      <AppText variant="h2">{keepsStep.title}</AppText>
      <ListFields title="Keep" values={keeps} onChange={setKeeps} placeholder={example.keep.text} />
      <AppText variant="h2">{tweaksStep.title}</AppText>
      <AppText variant="bodySmall" color="textSecondary">
        {tweaksStep.prompt.text}
      </AppText>
      <ListFields title="Tweak" values={tweaks} onChange={setTweaks} placeholder={example.tweak.text} />
      <AppText variant="h2">My mindset in the game</AppText>
      <MindsetCheckFields mode="game" value={answers} onChange={setAnswers} />
    </Screen>
  );
}

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'Not yet' },
] as const;

function FollowUpForm({ athleteId, reflectionId }: { athleteId: string; reflectionId: string }) {
  const [worked, setWorked] = useState<'yes' | 'no' | null>(null);
  const [progress, setProgress] = useState('');
  const [still, setStill] = useState('');
  const saved = useSaved();

  function save() {
    if (!worked) return;
    const p = cleanGoalText(progress, REFLECTION_LIMITS.itemMax);
    const s = cleanGoalText(still, REFLECTION_LIMITS.itemMax);
    saveFollowUp(athleteId, reflectionId, { workedOnGoals: worked === 'yes', ...(p ? { progress: p } : {}), ...(s ? { stillToImprove: s } : {}) });
    saved('Follow-up saved', 'followUp');
  }

  return (
    <Card>
      <AppText variant="label" style={{ color: palette.orange }}>
        After your next practice
      </AppText>
      <ChoiceChips label={followUpQuestions[0]?.text ?? 'Did I work on my performance goals?'} options={YES_NO} value={worked} onChange={setWorked} />
      <TextField label={followUpQuestions[1]?.text ?? 'What progress did I make?'} value={progress} onChangeText={setProgress} maxLength={REFLECTION_LIMITS.itemMax} multiline />
      <TextField label={followUpQuestions[2]?.text ?? 'What do I still need to improve?'} value={still} onChangeText={setStill} maxLength={REFLECTION_LIMITS.itemMax} multiline />
      <Button label="Save follow-up" variant="secondary" onPress={save} disabled={!worked} />
    </Card>
  );
}
