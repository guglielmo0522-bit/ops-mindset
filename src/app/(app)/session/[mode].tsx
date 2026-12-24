import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, EMPTY_MINDSET_ANSWERS, MindsetCheckFields, Screen, TextField, type MindsetAnswers } from '@/components';
import { CUES } from '@/content/cues';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { setWorkedOn, watchGoals } from '@/services/goals';
import { logRefocus } from '@/services/refocus';
import { saveModeReminder, saveSession } from '@/services/sessions';
import { gradients, minTouchTarget, palette, useTheme } from '@/theme';
import type { GoalDoc, MindsetCheck, SessionModeKey, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { activeGoals, mindsetCheckFrom, refocusFrom, workedOnOn } from '@/utils/goals';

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
  const saved = useSaved();
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [checking, setChecking] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId && mode === 'practice' ? watchGoals(athleteId, setGoals) : undefined), [athleteId, mode]);
  if (!activeAthlete || !athleteId) return <Screen>{null}</Screen>;

  const active = activeGoals(goals);
  if (checking) {
    return (
      <MindsetCheckScreen
        onBack={() => setChecking(false)}
        onSave={(mindsetCheck, refocus) => {
          const date = toLocalDate();
          saveSession(athleteId, { mode, date, goalIds: active.map((g) => g.id), mindsetCheck, ...(refocus ? { refocus } : {}) });
          if (refocus) logRefocus(athleteId, { date, ...refocus, mode });
          saved('Practice logged', 'session');
          router.back();
        }}
      />
    );
  }

  // After a game: no analysis yet. Save the session and go straight to the emotions-only check-in (Ch. 9);
  // the mindset check comes in the next-day reflection.
  function finishGame() {
    if (!athleteId) return;
    saveSession(athleteId, { mode: 'game', date: toLocalDate(), goalIds: [] });
    saved('Game logged', 'session');
    router.replace('/reflections/check-in');
  }

  return (
    <ModeScreen
      mode={mode}
      athleteId={athleteId}
      goals={active}
      reminder={reminderOf(activeAthlete, mode)}
      onFinish={mode === 'game' ? finishGame : () => setChecking(true)}
    />
  );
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
            onPress={() => router.push('/refocus/reset')}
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

/** After practice (Ch. 7): the mindset check and refocus log, while it's fresh. */
function MindsetCheckScreen({ onBack, onSave }: { onBack: () => void; onSave: (c: MindsetCheck, refocus: { used: boolean; worked?: boolean } | null) => void }) {
  const [answers, setAnswers] = useState<MindsetAnswers>(EMPTY_MINDSET_ANSWERS);
  const check = mindsetCheckFrom({
    usedRightMindset: answers.used,
    switched: answers.switched === null ? null : answers.switched === 'yes',
    trigger: answers.trigger,
    nextTime: answers.nextTime,
  });

  return (
    <Screen
      footer={
        <>
          <Button label="Save" onPress={() => check && onSave(check, refocusFrom(answers.refocusUsed, answers.refocusWorked))} disabled={!check} />
          <Button label="Back" variant="ghost" onPress={onBack} />
        </>
      }
    >
      <AppText variant="h1">Mindset check</AppText>
      <AppText color="textSecondary">A minute to look back while it’s fresh.</AppText>
      <MindsetCheckFields mode="practice" value={answers} onChange={setAnswers} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  check: { flexDirection: 'row', alignItems: 'center', minHeight: minTouchTarget, borderWidth: 1.5 },
  flex: { flex: 1 },
});
