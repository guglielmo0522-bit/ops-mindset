import type { LocalDate, ProgressSummary } from '@/types';

import { addDays } from './dates';

/**
 * Streak = consecutive days with any completed mental-training activity (PLAN.md decision 7), counted back from
 * today, or from yesterday if nothing is done yet today (the streak isn't "lost" until the day is over).
 * Athletes rest too: one missed day in any 7 is a rest day that keeps the streak alive (it doesn't add to it).
 */
export function currentStreak(activeDates: LocalDate[], today: LocalDate): number {
  const days = new Set(activeDates);
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  let step = 0; // Calendar days walked back
  let lastRest = -Infinity;
  for (;;) {
    if (days.has(day)) {
      streak += 1;
    } else if (step - lastRest >= 7 && days.has(addDays(day, -1))) {
      lastRest = step; // Rest day: bridged, not counted
    } else {
      break;
    }
    day = addDays(day, -1);
    step += 1;
  }
  return streak;
}

/** Best run of consecutive active days, without rest days; never less than the current streak where given. */
export function longestStreak(activeDates: LocalDate[], current = 0): number {
  const sorted = [...new Set(activeDates)].sort();
  let best = 0;
  let run = 0;
  let prev: LocalDate | null = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return Math.max(best, current);
}

/** Active days among the last `days` days, today included. */
export function activeInLast(activeDates: LocalDate[], today: LocalDate, days: number): number {
  const set = new Set(activeDates);
  let n = 0;
  for (let i = 0; i < days; i++) if (set.has(addDays(today, -i))) n += 1;
  return n;
}

/** Last `days` days, oldest first, with whether each was active (for the consistency strip). */
export function recentDays(activeDates: LocalDate[], today: LocalDate, days: number): { date: LocalDate; active: boolean }[] {
  const set = new Set(activeDates);
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1);
    return { date, active: set.has(date) };
  });
}

/** Share of mindset checks where the athlete used the right mindset, as a whole percent; null with no checks yet. */
export function mindsetAccuracy(s: Pick<ProgressSummary, 'mindsetChecks' | 'mindsetCorrect'> | null): number | null {
  if (!s?.mindsetChecks) return null;
  return Math.round((100 * (s.mindsetCorrect ?? 0)) / s.mindsetChecks);
}

/** "3-day streak" style label for confirmations. */
export function streakLabel(streak: number): string {
  return streak <= 0 ? '' : streak === 1 ? 'Day 1 of your streak' : `${streak}-day streak`;
}
