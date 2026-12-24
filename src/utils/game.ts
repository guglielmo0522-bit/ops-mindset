/**
 * The game layer (UX review 2): Mental Reps reward effort and consistency, never results or feelings.
 * Feeling "Frustrated" in a check-in earns exactly what "Proud" does.
 */

/** Reps per completed training action. The improvement loop (reflection, Tweak → Goal) earns the most. */
export const REPS = {
  reset: 2,
  deposit: 3,
  goalCreated: 3,
  goalWorkedOn: 3,
  checkIn: 3,
  followUp: 3,
  session: 5,
  warmUp: 5,
  reflection: 8,
  tweakToGoal: 8,
  challengeDay: 5,
  challengeDone: 25,
} as const;

export type RepAction = keyof typeof REPS;

/** Levels with sports names. Cosmetic only: no tool is ever locked behind a level. */
export const LEVELS: readonly { name: string; minReps: number }[] = [
  { name: 'Rookie', minReps: 0 },
  { name: 'Varsity', minReps: 60 },
  { name: 'All-Star', minReps: 180 },
  { name: 'Captain', minReps: 400 },
  { name: 'Elite', minReps: 750 },
  { name: 'Legend', minReps: 1250 },
];

export interface LevelInfo {
  index: number;
  name: string;
  /** Reps earned inside this level, and needed to reach the next (null at the top level). */
  into: number;
  toNext: number | null;
  nextName: string | null;
  /** 0–1 fill of the level bar (1 at the top level). */
  progress: number;
}

export function levelFor(reps: number): LevelInfo {
  const r = Math.max(0, Math.floor(reps));
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) if (r >= LEVELS[i].minReps) index = i;
  const level = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const into = r - level.minReps;
  const span = next ? next.minReps - level.minReps : 0;
  return {
    index,
    name: level.name,
    into,
    toNext: next ? next.minReps - r : null,
    nextName: next?.name ?? null,
    progress: next ? into / span : 1,
  };
}

/** Streak milestones worth a full-screen moment. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365] as const;

/** The milestone crossed when the streak goes from `before` to `after`, if any. */
export function streakMilestone(before: number, after: number): number | null {
  const hit = STREAK_MILESTONES.filter((m) => before < m && after >= m);
  return hit.length ? hit[hit.length - 1] : null;
}

/** A celebration due after earning reps and moving the streak, or null. Level-ups win over streak milestones. */
export function celebrationFor(
  reps: { before: number; after: number },
  streak: { before: number; after: number },
): { kind: 'level'; level: string } | { kind: 'streak'; days: number } | null {
  const a = levelFor(reps.before);
  const b = levelFor(reps.after);
  if (b.index > a.index) return { kind: 'level', level: b.name };
  const days = streakMilestone(streak.before, streak.after);
  return days ? { kind: 'streak', days } : null;
}

// ---------------------------------------------------------------- Visuals (step 2)

/** Days worked on before a goal ring closes ("Locked in"). */
export const LOCKED_IN_DAYS = 5;

export function goalRing(workedOnDays: number): { progress: number; lockedIn: boolean } {
  return { progress: Math.min(1, workedOnDays / LOCKED_IN_DAYS), lockedIn: workedOnDays >= LOCKED_IN_DAYS };
}

/** Confidence Bank vault: fills toward the next deposit milestone, then starts the next level. */
export const VAULT_MILESTONES = [10, 25, 50, 100, 200] as const;

export function vaultFill(deposits: number): { level: number; progress: number; next: number | null } {
  const n = Math.max(0, deposits);
  let prev = 0;
  for (let i = 0; i < VAULT_MILESTONES.length; i++) {
    const m = VAULT_MILESTONES[i];
    if (n < m) return { level: i + 1, progress: (n - prev) / (m - prev), next: m };
    prev = m;
  }
  return { level: VAULT_MILESTONES.length + 1, progress: 1, next: null };
}

/** Mental Fitness gauge: consistency over the last 14 days, 0–100. Effort, not feelings. */
export function fitnessFor(activeDaysOf14: number): { value: number; label: string } {
  const value = Math.round((100 * Math.max(0, Math.min(14, activeDaysOf14))) / 14);
  return { value, label: value >= 70 ? 'Peak form' : value >= 35 ? 'In form' : 'Warming up' };
}

/**
 * Athlete Card ratings (40–99, like a sports card). Everyone starts at 40; ratings grow with the work done,
 * never with results or how the athlete felt.
 */
export interface CardInputs {
  deposits: number;
  resetsUsed: number;
  hasRefocusPlan: boolean;
  mindsetChecks: number;
  mindsetCorrect: number;
  reflections: number;
  tweaksToGoals: number;
  activeDaysOf14: number;
}

export interface CardStats {
  confidence: number;
  focus: number;
  mindset: number;
  growth: number;
  consistency: number;
  overall: number;
}

const rate = (points: number) => Math.max(40, Math.min(99, Math.round(40 + points)));

export function athleteCard(i: CardInputs): CardStats {
  const accuracy = i.mindsetChecks ? i.mindsetCorrect / i.mindsetChecks : 0;
  const stats = {
    confidence: rate(i.deposits * 3),
    focus: rate(i.resetsUsed * 3 + (i.hasRefocusPlan ? 10 : 0)),
    mindset: rate(59 * accuracy * Math.min(1, i.mindsetChecks / 5)),
    growth: rate(i.reflections * 6 + i.tweaksToGoals * 4),
    consistency: rate((59 * Math.min(14, i.activeDaysOf14)) / 14),
  };
  const values = Object.values(stats);
  return { ...stats, overall: Math.round(values.reduce((a, b) => a + b, 0) / values.length) };
}
