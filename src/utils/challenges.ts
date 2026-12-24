import type { ChallengeDoc, LocalDate } from '@/types';

import { daysBetween } from './dates';

/** Commitment Challenges (PLAN.md feature H): 7 days; a badge for showing up on most of them. */
export const CHALLENGE_RULES = { days: 7, badgeCheckIns: 5 } as const;

export type ChallengeState =
  | { kind: 'locked' }
  | { kind: 'available' }
  | { kind: 'active'; day: number; checkedInToday: boolean; checkIns: number }
  | { kind: 'finished'; badge: boolean; checkIns: number };

/** Day of the challenge for a date: 1 on the start day, 8+ once the week is over. */
export function challengeDay(startedOn: LocalDate, today: LocalDate): number {
  return daysBetween(startedOn, today) + 1;
}

export function challengeState(
  doc: Pick<ChallengeDoc, 'startedOn' | 'checkIns' | 'completedAt' | 'badge'> | null,
  unlocked: boolean,
  today: LocalDate,
): ChallengeState {
  if (!doc) return unlocked ? { kind: 'available' } : { kind: 'locked' };
  const checkIns = doc.checkIns.length;
  const day = challengeDay(doc.startedOn, today);
  if (doc.completedAt || day > CHALLENGE_RULES.days || checkIns >= CHALLENGE_RULES.days) {
    return { kind: 'finished', badge: doc.badge ?? checkIns >= CHALLENGE_RULES.badgeCheckIns, checkIns };
  }
  return { kind: 'active', day, checkedInToday: doc.checkIns.some((c) => c.date === today), checkIns };
}

/** The 7 days of the track, with each day's answer once given. */
export function challengeTrack(doc: Pick<ChallengeDoc, 'startedOn' | 'checkIns'>, addDays: (d: LocalDate, n: number) => LocalDate) {
  return Array.from({ length: CHALLENGE_RULES.days }, (_, i) => {
    const date = addDays(doc.startedOn, i);
    return { day: i + 1, date, answer: doc.checkIns.find((c) => c.date === date)?.answer ?? null };
  });
}

/** True when this check-in finishes the challenge (the 7th day, or the 7th check-in). */
export function finishesChallenge(doc: Pick<ChallengeDoc, 'startedOn' | 'checkIns'>, today: LocalDate): boolean {
  return challengeDay(doc.startedOn, today) >= CHALLENGE_RULES.days || doc.checkIns.length + 1 >= CHALLENGE_RULES.days;
}
