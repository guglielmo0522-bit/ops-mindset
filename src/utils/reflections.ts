import type { LocalDate, ReflectionDoc, ReflectionItem, WithId } from '@/types';

import { cleanGoalText } from './goals';

export const REFLECTION_LIMITS = { itemMax: 200, itemsMax: 3, noteMax: 280 } as const;

/** Where a reflection is in the loop: check-in done → full reflection → follow-up after the next practice. */
export type ReflectionStage = 'needs_reflection' | 'needs_follow_up' | 'done';

export function reflectionStage(r: Pick<ReflectionDoc, 'completedAt' | 'followUp'>): ReflectionStage {
  if (!r.completedAt) return 'needs_reflection';
  if (!r.followUp) return 'needs_follow_up';
  return 'done';
}

/** Newest game first; same day, newest written first. */
export function sortReflections<T extends WithId<Pick<ReflectionDoc, 'gameDate' | 'createdAt'>>>(list: T[]): T[] {
  const time = (r: T) => r.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER;
  return [...list].sort((a, b) => b.gameDate.localeCompare(a.gameDate) || time(b) - time(a));
}

/** Cleans a list the athlete typed: trims, drops blanks, keeps at most 3. */
export function cleanItems(texts: string[]): ReflectionItem[] {
  return texts
    .map((t) => cleanGoalText(t, REFLECTION_LIMITS.itemMax))
    .filter((t): t is string => t !== null)
    .slice(0, REFLECTION_LIMITS.itemsMax)
    .map((text) => ({ text }));
}

/** "Today", "Yesterday" or a short date, for a game date. */
export function gameDateLabel(gameDate: LocalDate, today: LocalDate, yesterday: LocalDate): string {
  if (gameDate === today) return 'Today';
  if (gameDate === yesterday) return 'Yesterday';
  const [y, m, d] = gameDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
