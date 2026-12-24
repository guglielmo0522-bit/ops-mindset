import type { GoalDoc, LocalDate, MindsetCheck, WithId } from '@/types';

/** Limits for goal text (Firestore rules cap a document at 40 fields; text length is kept short for screens). */
export const GOAL_LIMITS = { outcomeMax: 140, goalMax: 200, activeMax: 6 } as const;

/**
 * Words that usually mark an outcome expectation rather than a performance goal (Ch. 4):
 * results the athlete can't fully control. Used only to nudge, never to block.
 */
const OUTCOME_WORDS = [
  'win',
  'won',
  'score',
  'beat',
  'starter',
  'make the team',
  'selected',
  'champion',
  'medal',
  'trophy',
  'rank',
  'first place',
  'podium',
  'scholarship',
  'never miss',
  'no mistakes',
];

/** True when the text reads like an outcome ("I need to win") rather than an action the athlete controls. */
export function soundsLikeOutcome(text: string): boolean {
  const t = ` ${text.toLowerCase().replace(/[^a-z\s]/g, ' ')} `;
  return OUTCOME_WORDS.some((w) => t.includes(` ${w} `) || t.includes(` ${w}s `) || t.includes(` ${w}ing `));
}

/** Trims, collapses spaces and caps the length. Empty → null. */
export function cleanGoalText(text: string, max: number): string | null {
  const t = text.replace(/\s+/g, ' ').trim().slice(0, max);
  return t ? t : null;
}

export function workedOnOn(goal: Pick<GoalDoc, 'workedOnDates'>, date: LocalDate): boolean {
  return goal.workedOnDates.includes(date);
}

/** Active goals first (newest first), then achieved, then archived. */
export function sortGoals<T extends WithId<Pick<GoalDoc, 'status' | 'createdAt'>>>(goals: T[]): T[] {
  const rank = { active: 0, achieved: 1, archived: 2 } as const;
  const time = (g: T) => g.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER; // Unsynced new goals count as newest
  return [...goals].sort((a, b) => rank[a.status] - rank[b.status] || time(b) - time(a));
}

export function activeGoals<T extends Pick<GoalDoc, 'status'>>(goals: T[]): T[] {
  return goals.filter((g) => g.status === 'active');
}

/** A mindset check is complete once the main question is answered; a trigger only matters if they switched. */
export function mindsetCheckFrom(input: {
  usedRightMindset: MindsetCheck['usedRightMindset'] | null;
  switched: boolean | null;
  trigger: string;
  nextTime: string;
}): MindsetCheck | null {
  if (!input.usedRightMindset || input.switched === null) return null;
  const trigger = cleanGoalText(input.trigger, GOAL_LIMITS.goalMax);
  const nextTime = cleanGoalText(input.nextTime, GOAL_LIMITS.goalMax);
  return {
    usedRightMindset: input.usedRightMindset,
    switched: input.switched,
    ...(input.switched && trigger ? { trigger } : {}),
    ...(nextTime ? { nextTime } : {}),
  };
}

/** The refocus answer from a mindset check: absent when not answered. */
export function refocusFrom(used: 'yes' | 'no' | null, worked: 'yes' | 'no' | null): { used: boolean; worked?: boolean } | null {
  if (used === null) return null;
  return used === 'yes' ? { used: true, ...(worked ? { worked: worked === 'yes' } : {}) } : { used: false };
}
