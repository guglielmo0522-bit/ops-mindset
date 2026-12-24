import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, HeroCard, IconRow, LevelBar, Screen, StatTile } from '@/components';
import { EXERCISES } from '@/content/exercises';
import { toolFor } from '@/content/tools';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { gradients, minTouchTarget, palette, useTheme } from '@/theme';
import { toLocalDate } from '@/utils/dates';
import { activeGoals } from '@/utils/goals';
import { activeInLast, currentStreak } from '@/utils/progress';

const FOCUS_LABELS: Record<string, string> = {
  goals: 'Performance Goals',
  focus: 'Focus',
  confidence: 'Confidence',
  mindsets: 'Mindset',
  pregame: 'Pre-Game Prep',
  reflection: 'Growth',
};

/** A different exercise each day, so Home always points somewhere useful. */
function todaysFocusIndex(): number {
  const now = new Date();
  const day = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000);
  return day % EXERCISES.length;
}

/** Home dashboard (OPS screen preview): today's focus, streak, goals, this week's activity and the modes. */
export default function Home() {
  const { spacing, radii, colors } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [focus] = useState(() => EXERCISES[todaysFocusIndex()]);
  const [goalCount, setGoalCount] = useState(0);
  const [activeDates, setActiveDates] = useState<string[]>([]);
  const [reps, setReps] = useState(0);
  const athleteId = activeAthlete?.id;
  useEffect(() => (athleteId ? watchGoals(athleteId, (g) => setGoalCount(activeGoals(g).length)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchProgress(athleteId, (s) => {
          setActiveDates(s?.activeDates ?? []);
          setReps(s?.reps ?? 0);
        }) : undefined), [athleteId]);
  const today = toLocalDate();
  if (!activeAthlete) return <Screen edges={['top']}>{null}</Screen>;

  return (
    <Screen edges={['top']}>
      <View style={[styles.header, { gap: spacing.md }]}>
        <View style={styles.flex}>
          <AppText variant="h1">Hi, {activeAthlete.displayName}</AppText>
          <AppText color="textSecondary">Ready to train your mind?</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profile and settings"
          onPress={() => router.navigate('/more')}
          style={[styles.avatar, { borderRadius: radii.pill, backgroundColor: palette.orange }]}
        >
          <AppText variant="h3" style={{ color: palette.navy }}>
            {activeAthlete.displayName.slice(0, 1).toUpperCase()}
          </AppText>
        </Pressable>
      </View>

      {activeAthlete.kind === 'child' ? (
        <AppText variant="bodySmall" color="textMuted">
          Your parent can see what you write in OPS Mindset.
        </AppText>
      ) : null}

      <LevelBar reps={reps} />

      <HeroCard
        eyebrow="Today’s focus"
        title={FOCUS_LABELS[focus.feature]}
        body={focus.summary.text}
        icon={toolFor(focus.id).icon}
        onPress={() => router.push({ pathname: '/tool/[id]', params: { id: focus.id } })}
      />

      <View style={[styles.row, { gap: spacing.sm }]}>
        <StatTile icon="flame" value={String(currentStreak(activeDates, today))} label="Day streak" />
        <StatTile icon="flag" value={String(goalCount)} label="Goals" />
        <StatTile icon="checkmark-done" value={`${activeInLast(activeDates, today, 7)}/7`} label="This week" />
      </View>

      <Card gradient={gradients.game} style={{ borderColor: colors.border }}>
        <AppText variant="h3">Training or competing today?</AppText>
        <View style={[styles.row, { gap: spacing.sm }]}>
          <ModeButton mode="practice" label="Practice" gradient={gradients.practice} color={palette.white} />
          <ModeButton mode="game" label="Game" gradient={gradients.game} color={palette.orange} border />
        </View>
      </Card>

      <Button
        label="Need a reset?"
        icon={<AppText style={{ color: palette.navy }}>→</AppText>}
        onPress={() => router.push('/refocus/reset')}
      />

      <IconRow
        icon="document-text"
        title="My Mental Game Commitment"
        subtitle={
          activeAthlete.commitmentSignedAt
            ? `Signed ${activeAthlete.commitmentSignedAt.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}`
            : 'Tap to read'
        }
        onPress={() => router.push('/commitment')}
      />
    </Screen>
  );
}

function ModeButton(props: { mode: 'practice' | 'game'; label: string; gradient: string; color: string; border?: boolean }) {
  const { mode, label, gradient, color, border } = props;
  const { radii } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} mode`}
      onPress={() => router.push({ pathname: '/session/[mode]', params: { mode } })}
      style={({ pressed }) => [
        styles.mode,
        {
          borderRadius: radii.md,
          backgroundImage: gradient,
          borderWidth: border ? 1.5 : 0,
          borderColor: palette.orange,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <AppText variant="button" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  row: { flexDirection: 'row' },
  avatar: { width: minTouchTarget, height: minTouchTarget, alignItems: 'center', justifyContent: 'center' },
  mode: { flex: 1, minHeight: minTouchTarget + 8, alignItems: 'center', justifyContent: 'center' },
});
