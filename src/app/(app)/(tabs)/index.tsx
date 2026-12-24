import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components';
import { useMessages } from '@/hooks/useMessages';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { watchBank } from '@/services/bank';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchReflections } from '@/services/reflections';
import { watchRoutine } from '@/services/routine';
import { gradients, minTouchTarget, palette, useTheme } from '@/theme';
import type { GoalDoc, ProgressSummary, ReflectionDoc, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { levelFor } from '@/utils/game';
import { nextStep, type PlanStep } from '@/utils/gamePlan';
import { activeGoals, workedOnOn } from '@/utils/goals';
import { currentStreak } from '@/utils/progress';
import { reflectionStage } from '@/utils/reflections';

/** Where each game-plan step takes the athlete. */
function hrefFor(step: PlanStep): Href {
  switch (step.kind) {
    case 'reflect':
    case 'followUp':
      return { pathname: '/reflections/[id]', params: { id: step.reflectionId } };
    case 'firstGoal':
      return '/goals/new';
    case 'firstDeposit':
    case 'done':
      return '/bank';
    case 'routine':
      return '/pregame';
    case 'practice':
      return { pathname: '/session/[mode]', params: { mode: 'practice' } };
  }
}

/**
 * Home: "Today's game plan" (UX review 3). One main action chosen for today, a small row of the modes,
 * and the reset fixed within thumb reach. Stats live on Progress.
 */
export default function Home() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [goals, setGoals] = useState<WithId<GoalDoc>[]>([]);
  const [deposits, setDeposits] = useState<number | null>(null);
  const [reflections, setReflections] = useState<WithId<ReflectionDoc>[]>([]);
  const [hasRoutine, setHasRoutine] = useState(false);
  const { messages, unread } = useMessages();
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchProgress(athleteId, setSummary) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, (e) => setDeposits(e.length)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchReflections(athleteId, setReflections) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRoutine(athleteId, (r) => setHasRoutine(!!r)) : undefined), [athleteId]);
  if (!activeAthlete) return <Screen edges={['top']}>{null}</Screen>;

  const today = toLocalDate();
  const dates = summary?.activeDates ?? [];
  const active = activeGoals(goals);
  const step = nextStep({
    today,
    needsReflection: reflections.filter((r) => reflectionStage(r) === 'needs_reflection'),
    needsFollowUp: reflections.filter((r) => reflectionStage(r) === 'needs_follow_up'),
    activeGoals: active.length,
    goalsWorkedOnToday: active.filter((g) => workedOnOn(g, today)).length,
    deposits: deposits ?? 1, // Until the Bank loads, don't flash "open your Bank"
    hasRoutine,
    activeToday: dates.includes(today),
  });

  return (
    <Screen
      edges={['top']}
      footer={<Button label="Need a reset?" variant="outline" onPress={() => router.push('/refocus/reset')} />}
    >
      <Header name={activeAthlete.displayName} streak={currentStreak(dates, today)} reps={summary?.reps ?? 0} />
      {activeAthlete.kind === 'child' ? (
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Ionicons name="eye-outline" size={14} color={palette.slate} />
          <AppText variant="caption" color="textMuted">
            Your parent can see what you write.
          </AppText>
        </View>
      ) : null}

      {activeAthlete.kind !== 'child' && unread > 0 && messages[0] ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`New message: ${messages[0].title}`}
          onPress={() => router.push('/messages')}
          style={[styles.row, { gap: spacing.sm, padding: spacing.md, borderRadius: 12, borderWidth: 1, borderColor: palette.orange }]}
        >
          <Ionicons name="mail" size={18} color={palette.orange} />
          <AppText variant="bodySmall" style={{ flex: 1 }} numberOfLines={1}>
            {messages[0].title}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={palette.slate} />
        </Pressable>
      ) : null}

      <Card gradient={gradients.hero}>
        <AppText variant="label" style={{ color: palette.orange }}>
          Today’s game plan
        </AppText>
        <AppText variant="h1" style={{ color: palette.white }}>
          {step.title}
        </AppText>
        <AppText style={{ color: palette.textOnDarkSecondary }}>{step.body}</AppText>
        <Button label={step.action} onPress={() => router.push(hrefFor(step))} />
      </Card>

      <View style={[styles.row, { gap: spacing.sm }]}>
        <Mode label="Practice" icon="barbell" onPress={() => router.push({ pathname: '/session/[mode]', params: { mode: 'practice' } })} />
        <Mode label="Game" icon="trophy" onPress={() => router.push({ pathname: '/session/[mode]', params: { mode: 'game' } })} />
        <Mode label="Check-in" icon="clipboard" onPress={() => router.push('/reflections/check-in')} />
      </View>
    </Screen>
  );
}

/** Greeting with the streak and level in one compact line; tapping it opens Progress. */
function Header({ name, streak, reps }: { name: string; streak: number; reps: number }) {
  const { spacing, radii } = useTheme();
  const level = levelFor(reps);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Hi, ${name}. ${streak}-day streak. Level ${level.name}. Open progress`}
      onPress={() => router.navigate('/progress')}
      style={{ gap: spacing.sm }}
    >
      <AppText variant="h1">Hi, {name}</AppText>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={[styles.row, { gap: 4 }]}>
          <Ionicons name="flame" size={18} color={streak > 0 ? palette.orange : palette.slate} />
          <AppText variant="bodyStrong">{streak}</AppText>
        </View>
        <AppText variant="bodyStrong">{level.name}</AppText>
        <View style={{ flex: 1, height: 6, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
          <View style={{ width: `${Math.round(level.progress * 100)}%`, height: '100%', backgroundColor: palette.orange }} />
        </View>
      </View>
    </Pressable>
  );
}

function Mode({ label, icon, onPress }: { label: string; icon: 'barbell' | 'trophy' | 'clipboard'; onPress: () => void }) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.mode,
        { gap: spacing.xs, borderRadius: radii.md, borderColor: colors.border, backgroundColor: colors.surface, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.textSecondary} />
      <AppText variant="bodySmall">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  mode: { flex: 1, minHeight: minTouchTarget + 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
