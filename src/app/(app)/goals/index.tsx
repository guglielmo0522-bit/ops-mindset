import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Ring, Screen, ScreenHeader } from '@/components';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { deleteGoal, setGoalStatus, setWorkedOn, watchGoals } from '@/services/goals';
import { minTouchTarget, palette, useTheme } from '@/theme';
import type { GoalDoc, WithId } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { feedback } from '@/utils/feedback';
import { goalRing, LOCKED_IN_DAYS } from '@/utils/game';
import { GOAL_LIMITS, workedOnOn } from '@/utils/goals';

/** Performance Goals (PLAN.md feature C, Ch. 4): active goals, "worked on today", and goals already reached. */
export default function Goals() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [goals, setGoals] = useState<WithId<GoalDoc>[] | null>(null);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchGoals(athleteId, setGoals) : undefined), [athleteId]);
  if (!athleteId || !goals) return <Screen>{null}</Screen>;

  const active = goals.filter((g) => g.status === 'active');
  const achieved = goals.filter((g) => g.status === 'achieved');
  const full = active.length >= GOAL_LIMITS.activeMax;

  return (
    <Screen
      footer={
        <>
          <Button label="New goal" onPress={() => router.push('/goals/new')} disabled={full} />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Performance Goals" subtitle="What you control, in the moment." icon="flag" />
      {full ? (
        <AppText variant="bodySmall" color="textMuted">
          You have {GOAL_LIMITS.activeMax} active goals. Mark one reached or remove it to add another.
        </AppText>
      ) : null}

      {active.length === 0 ? (
        <Card>
          <AppText variant="h3">No goals yet</AppText>
          <AppText color="textSecondary">
            Turn a result you’re hoping for into something you can do every practice. Tap New goal to start.
          </AppText>
        </Card>
      ) : (
        <View style={{ gap: spacing.md }}>
          {active.map((g) => (
            <GoalCard key={g.id} goal={g} athleteId={athleteId} />
          ))}
        </View>
      )}

      {achieved.length > 0 ? (
        <>
          <AppText variant="h2">Trophy case</AppText>
          <View style={{ gap: spacing.sm }}>
            {achieved.map((g) => (
              <Card key={g.id}>
                <View style={[styles.row, { gap: spacing.sm }]}>
                  <Ionicons name="trophy" size={18} color={palette.orange} />
                  <AppText color="textSecondary" style={styles.flex}>
                    {g.goalText}
                  </AppText>
                </View>
                <AppText variant="caption" color="textMuted">
                  Worked on {g.workedOnDates.length} {g.workedOnDates.length === 1 ? 'day' : 'days'}
                </AppText>
              </Card>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function GoalCard({ goal, athleteId }: { goal: WithId<GoalDoc>; athleteId: string }) {
  const { spacing, radii, colors } = useTheme();
  const saved = useSaved();
  const today = toLocalDate();
  const done = workedOnOn(goal, today);
  const days = goal.workedOnDates.length;
  const ring = goalRing(days);

  function more() {
    Alert.alert(goal.goalText, undefined, [
      {
        text: 'Mark as reached',
        onPress: () => {
          setGoalStatus(athleteId, goal.id, 'achieved');
          saved('Goal reached. Well done!');
        },
      },
      {
        text: 'Remove goal',
        style: 'destructive',
        onPress: () => deleteGoal(athleteId, goal.id),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  return (
    <Card>
      <View style={[styles.row, { gap: spacing.md }]}>
        <Ring progress={ring.progress}>
          {ring.lockedIn ? <Ionicons name="lock-closed" size={20} color={palette.orange} /> : <AppText variant="bodyStrong">{days}</AppText>}
        </Ring>
        <View style={styles.flex}>
          {goal.outcomeExpectation ? (
            <AppText variant="caption" color="textMuted">
              Toward: {goal.outcomeExpectation}
            </AppText>
          ) : null}
          <AppText variant="bodyStrong">{goal.goalText}</AppText>
          <AppText variant="caption" style={{ color: ring.lockedIn ? palette.orange : colors.textSecondary }}>
            {ring.lockedIn ? `Locked in · ${days} days` : `${days} of ${LOCKED_IN_DAYS} days to lock it in`}
          </AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Goal options" onPress={more} style={styles.more} hitSlop={8}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.textSecondary} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel="Worked on it today"
        onPress={() => {
          feedback.tap();
          setWorkedOn(athleteId, goal.id, today, !done);
          if (!done) saved(goalRing(days + 1).lockedIn && !ring.lockedIn ? 'Goal locked in!' : 'Worked on it today', 'goalWorkedOn');
        }}
        style={[
          styles.toggle,
          {
            gap: spacing.sm,
            borderRadius: radii.pill,
            backgroundColor: done ? palette.orange : 'transparent',
            borderColor: done ? palette.orange : colors.border,
          },
        ]}
      >
        <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={done ? palette.navy : colors.textSecondary} />
        <AppText variant="bodySmall" style={{ color: done ? palette.navy : colors.text, fontWeight: '700' }}>
          {done ? 'Worked on it today' : 'I worked on this today'}
        </AppText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1, gap: 2 },
  more: { minWidth: minTouchTarget, minHeight: minTouchTarget, alignItems: 'flex-end' },
  toggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: minTouchTarget - 4, paddingHorizontal: 14, borderWidth: 1.5 },
});
