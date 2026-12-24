import type { FocusPlanDoc, RefocusLogDoc } from '@/types';

export const FOCUS_LIMITS = { itemMax: 80, listMax: 8, distractionsMax: 4, cueMax: 40, resetMax: 60 } as const;

/** One reset step on screen. The reset is quick by design: breathe, physical reset, cue word. */
export interface ResetStep {
  key: 'breath' | 'physical' | 'cue';
  title: string;
  detail: string;
}

/** Defaults from the book (Ch. 5) when the athlete hasn't built a plan yet. */
export const DEFAULT_CUE = 'Next play.';

/** The athlete's reset, in order. Without a plan: a reset breath and the book's "Next play". */
export function resetSteps(plan: Pick<FocusPlanDoc, 'resetBreath' | 'physicalReset' | 'cueWord'> | null): ResetStep[] {
  const steps: ResetStep[] = [];
  if (!plan || plan.resetBreath || (!plan.physicalReset && !plan.cueWord)) {
    steps.push({ key: 'breath', title: 'Breathe', detail: 'One deep breath in… and out. Let your shoulders drop.' });
  }
  if (plan?.physicalReset) steps.push({ key: 'physical', title: 'Reset', detail: plan.physicalReset });
  steps.push({ key: 'cue', title: plan?.cueWord || DEFAULT_CUE, detail: 'Back to the next play.' });
  return steps;
}

/** Splits "one per line" text into a clean list. */
export function linesToList(text: string, max: number, itemMax: number = FOCUS_LIMITS.itemMax): string[] {
  return text
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim().slice(0, itemMax))
    .filter(Boolean)
    .slice(0, max);
}

/** "Used 5 times, worked 4" over the logs given. */
export function refocusStats(logs: Pick<RefocusLogDoc, 'used' | 'worked'>[]): { used: number; worked: number } {
  const used = logs.filter((l) => l.used);
  return { used: used.length, worked: used.filter((l) => l.worked).length };
}
