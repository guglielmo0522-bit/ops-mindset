import { useEffect, useState } from 'react';

import type { ExerciseId } from '@/content/exercises';
import { watchBank } from '@/services/bank';
import { watchGoals } from '@/services/goals';
import { watchProgress } from '@/services/progress';
import { watchFocusPlan } from '@/services/refocus';
import { watchRoutine } from '@/services/routine';

/**
 * Which exercises are done, so their Commitment Challenge unlocks: a goal, a refocus plan, a Bank deposit,
 * a practice or game session, a pre-game routine, a Keeps & Tweaks reflection.
 */
export function useChallengeUnlocks(athleteId: string | undefined): Record<ExerciseId, boolean> {
  const [goals, setGoals] = useState(false);
  const [plan, setPlan] = useState(false);
  const [bank, setBank] = useState(false);
  const [routine, setRoutine] = useState(false);
  const [sessions, setSessions] = useState(false);
  const [reflections, setReflections] = useState(false);

  useEffect(() => (athleteId ? watchGoals(athleteId, (g) => setGoals(g.length > 0)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchFocusPlan(athleteId, (p) => setPlan(!!p)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchBank(athleteId, (e) => setBank(e.length > 0)) : undefined), [athleteId]);
  useEffect(() => (athleteId ? watchRoutine(athleteId, (r) => setRoutine(!!r)) : undefined), [athleteId]);
  useEffect(
    () =>
      athleteId
        ? watchProgress(athleteId, (s) => {
            setSessions((s?.sessionsCompleted ?? 0) > 0);
            setReflections((s?.reflectionsCompleted ?? 0) > 0);
          })
        : undefined,
    [athleteId],
  );

  return {
    'performance-goals': goals,
    'focus-refocus': plan,
    'confidence-bank': bank,
    'two-mindsets': sessions,
    'pregame-routine': routine,
    'keeps-tweaks': reflections,
  };
}

/** What to do to unlock each challenge, and where. */
export const UNLOCK_HINTS: Record<ExerciseId, { text: string; href: '/goals/new' | '/refocus/plan' | '/bank' | '/train' | '/pregame/edit' | '/reflections' }> = {
  'performance-goals': { text: 'Set your first performance goal', href: '/goals/new' },
  'focus-refocus': { text: 'Build your refocus plan', href: '/refocus/plan' },
  'confidence-bank': { text: 'Make your first Confidence Bank deposit', href: '/bank' },
  'two-mindsets': { text: 'Finish a practice or game in Practice or Game mode', href: '/train' },
  'pregame-routine': { text: 'Build your pre-game routine', href: '/pregame/edit' },
  'keeps-tweaks': { text: 'Complete a Keeps & Tweaks reflection', href: '/reflections' },
};
