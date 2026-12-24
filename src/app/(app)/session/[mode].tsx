import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, ChoiceChips, Screen, TextField } from '@/components';
import { CUES } from '@/content/cues';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { setWorkedOn, watchGoals } from '@/services/goals';
import { saveModeReminder, saveSession } from '@/services/sessions';
import { gradients, minTouchTarget, palette, useTheme } from '@/theme';
import type { GoalDoc, MindsetCheck, SessionModeKey, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { activeGoals, mindsetCheckFrom, workedOnOn } from '@/utils/goals';

const LOOK = {
  practice: {
    eyebrow: 'Training Mindset',
    title: 'Practice',
    gradient: gradients.practice,
    accent: palette.white,
    intro: 'Learn, experiment and embrace mistakes. Mistakes here are information.',
    cues: CUES.training,
    reminderLabel: 'My reminder before practice',
  },
  game: {
    eyebrow: 'Game-Day Mindset',
    title: 'Game',
    gradient: gradients.game,
    accent: palette.orange,
    intro: 'No technique analysis today. Trust your preparation, stay present and compete.',
    cues: CUES.gameDay,
    reminderLabel: 'My reminder before competition',
  },
} as const;

/**
 * Practice vs. Game mode (PLAN.md feature B, Ch. 7). Practice shows today's performance goals to work on;
 * Game shows cues only. Finishing asks the mindset check and saves the session.
 */
export default function Session() {
  const { mode: param } = useLocalSearchParams<{ mode: string }>();
  const mode: SessionModeKey = param === 'game' ? 'game' : 'practice';
  const { activeAthlete } = useActiveAthlete();
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [checking, setChecking] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId && mode === 'practice' ? watchGoals(athleteId, setGoals) : undefined), [athleteId, mode]);
  if (!activeAthlete || !athleteId) return <Screen>{null}</Screen>;

  const active = activeGoals(goals);
  if (checking) {
    return (
      <MindsetCheckScreen
        mode={mode}
        onBack={() => setChecking(false)}
        onSave={(mindsetCheck) => {
          saveSession(athleteId, { mode, date: toLocalDate(), goalIds: active.map((g) => g.id), mindsetCheck });
          // After a game, the core loop continues with the emotions-only check-in (Ch. 9).
          if (mode === 'game') router.replace('/reflections/check-in');
          else router.back();
        }}
      />
    );
  }
  return <ModeScreen mode={mode} athleteId={athleteId} goals={active} reminder={reminderOf(activeAthlete, mode)} onFinish={() => setChecking(true)} />;
}

function reminderOf(a: { practiceReminderText?: string; gameReminderText?: string }, mode: SessionModeKey): string {
  return (mode === 'practice' ? a.practiceReminderText : a.gameReminderText) ?? '';
}

function ModeScreen(props: { mode: SessionModeKey; athleteId: string; goals: WithId<GoalDoc>[]; reminder: string; onFinish: () => void }) {
  const { mode, athleteId, goals } = props;
  const look = LOOK[mode];
  const { spacing } = useTheme();
  const [editing, setEditing] = useState(false);
  const [reminder, setReminder] = useState(props.reminder);
  const shown = reminder.trim() || look.cues[0].text;
  const today = toLocalDate();

  return (
    <Screen
      footer={
        <>
          <Button label={mode === 'practice' ? 'Finish practice' : 'Finish game'} onPress={props.onFinish} />
          <Button label="Close" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <Card gradient={look.gradient}>
        <AppText variant="label" style={{ color: look.accent }}>
          {look.eyebrow}
        </AppText>
        <AppText variant="display" style={{ color: palette.white }}>
          {look.title}
        </AppText>
        <AppText style={{ color: palette.textOnDarkSecondary }}>{look.intro}</AppText>
      </Card>

      <Card>
        <AppText variant="label" style={{ color: palette.orange }}>
          {look.reminderLabel}
        </AppText>
        {editing ? (
          <>
            <TextField
              label="Your words"
              value={reminder}
              onChangeText={setReminder}
              maxLength={280}
              placeholder={look.cues[0].text}
              autoFocus
            />
            <Button
              label="Save reminder"
              variant="secondary"
              onPress={() => {
                saveModeReminder(athleteId, mode, reminder.trim());
                setEditing(false);
              }}
            />
          </>
        ) : (
          <>
            <AppText variant="h2">“{shown}”</AppText>
            <Button label={reminder.trim() ? 'Change my reminder' : 'Write my own reminder'} variant="ghost" onPress={() => setEditing(true)} />
          </>
        )}
      </Card>

      {mode === 'practice' ? (
        <>
          <AppText variant="h2">Today’s goals</AppText>
          {goals.length === 0 ? (
            <Card>
              <AppText color="textSecondary">No performance goals yet. Set one so practice has a focus.</AppText>
              <Button label="Set a goal" variant="secondary" onPress={() => router.push('/goals/new')} />
            </Card>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {goals.map((g) => (
                <GoalCheck
                  key={g.id}
                  text={g.goalText}
                  done={workedOnOn(g, today)}
                  onPress={() => setWorkedOn(athleteId, g.id, today, !workedOnOn(g, today))}
                />
              ))}
            </View>
          )}
        </>
      ) : (
        <>
          <AppText variant="h2">Cues</AppText>
          <View style={{ gap: spacing.sm }}>
            {look.cues.map((c) => (
              <AppText key={c.text} variant="h3" style={{ color: palette.orange }}>
                {c.text}
              </AppText>
            ))}
          </View>
          <Button
            label="Need a reset?"
            variant="outline"
            onPress={() => router.push({ pathname: '/tool/[id]', params: { id: 'focus-refocus' } })}
          />
        </>
      )}
    </Screen>
  );
}

function GoalCheck({ text, done, onPress }: { text: string; done: boolean; onPress: () => void }) {
  const { spacing, colors, radii } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={`${text}. Worked on it today`}
      onPress={onPress}
      style={[styles.check, { gap: spacing.md, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surface, borderColor: done ? palette.orange : colors.border }]}
    >
      <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={done ? palette.orange : colors.textSecondary} />
      <AppText style={styles.flex}>{text}</AppText>
    </Pressable>
  );
}

const YES_PARTLY_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'partly', label: 'Partly' },
  { value: 'no', label: 'No' },
] as const;
const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const;

/** After the session (Ch. 7): did I use the right mindset, did I switch, what triggered it, what next time. */
function MindsetCheckScreen({ mode, onBack, onSave }: { mode: SessionModeKey; onBack: () => void; onSave: (c: MindsetCheck) => void }) {
  const [used, setUsed] = useState<MindsetCheck['usedRightMindset'] | null>(null);
  const [switched, setSwitched] = useState<'yes' | 'no' | null>(null);
  const [trigger, setTrigger] = useState('');
  const [nextTime, setNextTime] = useState('');
  const check = mindsetCheckFrom({ usedRightMindset: used, switched: switched === null ? null : switched === 'yes', trigger, nextTime });
  const right = mode === 'practice' ? 'Training Mindset' : 'Game-Day Mindset';
  const other = mode === 'practice' ? 'Game-Day Mindset' : 'Training Mindset';

  return (
    <Screen
      footer={
        <>
          <Button label="Save" onPress={() => check && onSave(check)} disabled={!check} />
          <Button label="Back" variant="ghost" onPress={onBack} />
        </>
      }
    >
      <AppText variant="h1">Mindset check</AppText>
      <AppText color="textSecondary">A minute to look back while it’s fresh.</AppText>
      <ChoiceChips label={`Did I use my ${right}?`} options={YES_PARTLY_NO} value={used} onChange={setUsed} />
      <ChoiceChips label={`Did I slip into my ${other}?`} options={YES_NO} value={switched} onChange={setSwitched} />
      {switched === 'yes' ? (
        <TextField label="What triggered it?" value={trigger} onChangeText={setTrigger} maxLength={200} placeholder="A mistake, a bad call, the score…" />
      ) : null}
      <TextField label="What will I do next time?" value={nextTime} onChangeText={setNextTime} maxLength={200} multiline placeholder="Use my cue word and reset." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  check: { flexDirection: 'row', alignItems: 'center', minHeight: minTouchTarget, borderWidth: 1.5 },
  flex: { flex: 1 },
});
