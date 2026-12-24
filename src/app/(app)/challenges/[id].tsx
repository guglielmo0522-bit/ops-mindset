import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, Screen, ScreenHeader, TextField } from '@/components';
import { CHALLENGES } from '@/content/challenges';
import { UNLOCK_HINTS, useChallengeUnlocks } from '@/hooks/useChallengeUnlocks';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useGame } from '@/providers/GameProvider';
import { checkInChallenge, startChallenge, watchChallenges } from '@/services/challenges';
import { gradients, palette, useTheme } from '@/theme';
import type { ChallengeCheckIn, ChallengeDoc, WithId } from '@/types';
import { CHALLENGE_RULES, challengeState, challengeTrack } from '@/utils/challenges';
import { addDays, toLocalDate } from '@/utils/dates';
import { cleanGoalText } from '@/utils/goals';

const ANSWERS = [
  { value: 'yes', label: 'Yes' },
  { value: 'partly', label: 'Partly' },
  { value: 'no', label: 'No' },
] as const;

/** One Commitment Challenge (feature H): commit, then a 7-day track with a daily check-in and a badge at the end. */
export default function ChallengeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const saved = useSaved();
  const { celebrate } = useGame();
  const athleteId = activeAthlete?.id;
  const unlocks = useChallengeUnlocks(athleteId);
  const [docs, setDocs] = useState<WithId<ChallengeDoc>[] | null>(null);
  const [answer, setAnswer] = useState<ChallengeCheckIn['answer'] | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => (athleteId ? watchChallenges(athleteId, setDocs) : undefined), [athleteId]);
  const challenge = CHALLENGES.find((c) => c.id === id);
  if (!athleteId || !docs || !challenge) return <Screen>{null}</Screen>;

  const today = toLocalDate();
  const current = docs.find((d) => d.id === challenge.id) ?? null;
  const state = challengeState(current, unlocks[challenge.exercise], today);
  const hint = UNLOCK_HINTS[challenge.exercise];

  function checkIn() {
    if (!current || !answer || !athleteId) return;
    const clean = cleanGoalText(note, 200);
    const result = checkInChallenge(athleteId, current, { date: today, answer, ...(clean ? { note: clean } : {}) }, today);
    saved(result.badge ? 'Badge earned!' : 'Checked in', 'challengeDay');
    if (result.badge) celebrate({ kind: 'badge', title: challenge!.title });
    setAnswer(null);
    setNote('');
  }

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title={challenge.title} subtitle={`Chapter ${challenge.chapter} · 7 days`} icon="ribbon" />

      {state.kind === 'locked' ? (
        <Card>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Ionicons name="lock-closed" size={20} color={palette.slate} />
            <AppText variant="bodyStrong">Locked</AppText>
          </View>
          <AppText color="textSecondary">To unlock: {hint.text.toLowerCase()}.</AppText>
          <Button label={hint.text} variant="secondary" onPress={() => router.push(hint.href)} />
        </Card>
      ) : null}

      {state.kind === 'available' ? (
        <Card gradient={gradients.hero}>
          <AppText variant="label" style={{ color: palette.orange }}>
            Your commitment
          </AppText>
          <AppText style={{ color: palette.white }}>{challenge.commitment.text}</AppText>
          <Button
            label="I commit · start today"
            onPress={() => {
              startChallenge(athleteId, challenge, today);
              saved('Challenge started');
            }}
          />
        </Card>
      ) : null}

      {current && (state.kind === 'active' || state.kind === 'finished') ? (
        <View style={[styles.track, { gap: spacing.xs }]} accessibilityLabel={`${state.checkIns} of ${CHALLENGE_RULES.days} days checked in`}>
          {challengeTrack(current, addDays).map((d) => {
            const isToday = d.date === today;
            const done = d.answer !== null;
            return (
              <View key={d.day} style={[styles.day, { borderColor: isToday ? palette.white : 'transparent', backgroundColor: done ? palette.orange : 'rgba(255,255,255,0.08)' }]}>
                {done ? <Ionicons name="checkmark" size={18} color={palette.navy} /> : <AppText variant="caption" color="textMuted">{d.day}</AppText>}
              </View>
            );
          })}
        </View>
      ) : null}

      {state.kind === 'active' ? (
        <>
          <Card>
            <AppText variant="label" style={{ color: palette.orange }}>
              Day {state.day} tip
            </AppText>
            <AppText>{challenge.dayTips[state.day - 1]?.text}</AppText>
          </Card>
          {state.checkedInToday ? (
            <AppText color="textSecondary" center>
              Checked in for today. Come back tomorrow for day {state.day + 1}.
            </AppText>
          ) : (
            <Card>
              <ChoiceChips label={challenge.dailyCheckIn.text} options={ANSWERS} value={answer} onChange={setAnswer} />
              <TextField label="Note (optional)" value={note} onChangeText={setNote} maxLength={200} placeholder="What happened?" />
              <AppText variant="caption" color="textMuted">
                Every honest answer counts, “No” included.
              </AppText>
              <Button label="Check in" onPress={checkIn} disabled={!answer} />
            </Card>
          )}
        </>
      ) : null}

      {state.kind === 'finished' ? (
        <Card gradient={state.badge ? gradients.hero : undefined}>
          <Ionicons name={state.badge ? 'ribbon' : 'refresh'} size={40} color={state.badge ? palette.orange : palette.slate} />
          <AppText variant="h2">{state.badge ? 'Badge earned' : 'Week finished'}</AppText>
          <AppText color="textSecondary">
            You checked in {state.checkIns} of {CHALLENGE_RULES.days} days.
            {state.badge ? '' : ` Check in ${CHALLENGE_RULES.badgeCheckIns} days to earn the badge.`}
          </AppText>
          <Button
            label="Start again"
            variant={state.badge ? 'outline' : 'secondary'}
            onPress={() => {
              startChallenge(athleteId, challenge, today);
              saved('Challenge started');
            }}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  track: { flexDirection: 'row' },
  day: { flex: 1, aspectRatio: 1, borderRadius: 999, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
