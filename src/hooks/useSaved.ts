import { useCallback, useEffect, useState } from 'react';

import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useGame } from '@/providers/GameProvider';
import { useToast } from '@/providers/ToastProvider';
import { watchProgress } from '@/services/progress';
import type { LocalDate } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { celebrationFor, REPS, type RepAction } from '@/utils/game';
import { currentStreak, streakLabel } from '@/utils/progress';

/**
 * Confirms a save with what it earned: `saved('Goal saved', 'goalCreated')` → "Goal saved · +3 reps · 4-day streak".
 * A level-up or a streak milestone gets a full-screen moment instead (unless celebrations are off).
 * The reps themselves are recorded by the service that saved; this only shows them.
 */
export function useSaved() {
  const toast = useToast();
  const { celebrate } = useGame();
  const { activeAthlete } = useActiveAthlete();
  const [summary, setSummary] = useState<{ reps: number; activeDates: LocalDate[] }>({ reps: 0, activeDates: [] });
  const athleteId = activeAthlete?.id;

  useEffect(
    () => (athleteId ? watchProgress(athleteId, (s) => setSummary({ reps: s?.reps ?? 0, activeDates: s?.activeDates ?? [] })) : undefined),
    [athleteId],
  );

  return useCallback(
    (title: string, action?: RepAction) => {
      const today = toLocalDate();
      const earned = action ? REPS[action] : 0;
      const streakBefore = currentStreak(summary.activeDates, today);
      const streakAfter = action ? currentStreak([...summary.activeDates, today], today) : streakBefore;
      const moment = action ? celebrationFor({ before: summary.reps, after: summary.reps + earned }, { before: streakBefore, after: streakAfter }) : null;
      const detail = [earned ? `+${earned} reps` : '', streakLabel(streakAfter)].filter(Boolean).join(' · ');
      toast({ title, ...(detail ? { detail } : {}) });
      if (moment) celebrate(moment);
    },
    [toast, celebrate, summary],
  );
}
