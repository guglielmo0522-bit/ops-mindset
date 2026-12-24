import type { LocalDate } from '@/types';

/**
 * "Today's game plan" on Home: the one next step that matters most right now (UX review 3: one main action).
 * Order: finish the post-game loop first, then set up the basics, then today's reps.
 */
export interface PlanInputs {
  today: LocalDate;
  /** Reflections still waiting for Keeps & Tweaks, newest first (id and game date). */
  needsReflection: { id: string; gameDate: LocalDate }[];
  /** Reflections waiting for the follow-up after the next practice. */
  needsFollowUp: { id: string; gameDate: LocalDate }[];
  activeGoals: number;
  goalsWorkedOnToday: number;
  deposits: number;
  hasRoutine: boolean;
  activeToday: boolean;
}

export type PlanStep =
  | { kind: 'reflect'; reflectionId: string; title: string; body: string; action: string }
  | { kind: 'followUp'; reflectionId: string; title: string; body: string; action: string }
  | { kind: 'firstGoal' | 'firstDeposit' | 'routine' | 'practice' | 'done'; title: string; body: string; action: string };

export function nextStep(i: PlanInputs): PlanStep {
  // A game from before today that hasn't been reflected on: the improvement loop comes first.
  const reflect = i.needsReflection.find((r) => r.gameDate < i.today);
  if (reflect) {
    return {
      kind: 'reflect',
      reflectionId: reflect.id,
      title: 'Look back on your game',
      body: 'The emotions have settled. What will you keep, and what will you tweak?',
      action: 'Keeps & Tweaks',
    };
  }
  if (i.activeGoals === 0) {
    return { kind: 'firstGoal', title: 'Set a performance goal', body: 'One thing you control that moves you toward the result you want.', action: 'Set a goal' };
  }
  if (i.deposits === 0) {
    return { kind: 'firstDeposit', title: 'Open your Confidence Bank', body: 'Deposit one real piece of evidence that you’re ready.', action: 'Make a deposit' };
  }
  const followUp = i.needsFollowUp.find((r) => r.gameDate < i.today);
  if (followUp && i.goalsWorkedOnToday > 0) {
    return {
      kind: 'followUp',
      reflectionId: followUp.id,
      title: 'How did your Tweaks go?',
      body: 'You worked on your goals. Close the loop on your last game.',
      action: 'Follow up',
    };
  }
  if (i.goalsWorkedOnToday === 0) {
    return { kind: 'practice', title: 'Get your goal reps in', body: 'Open Practice mode and work on your performance goals.', action: 'Start practice' };
  }
  if (!i.hasRoutine) {
    return { kind: 'routine', title: 'Build your pre-game routine', body: 'Warm up your mind like you warm up your body.', action: 'Build routine' };
  }
  return { kind: 'done', title: 'You’ve trained today', body: 'Nice work. Add a deposit while it’s fresh, or rest up.', action: 'Make a deposit' };
}
