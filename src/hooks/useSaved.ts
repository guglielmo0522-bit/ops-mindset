import { useCallback, useEffect, useState } from 'react';

import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useToast } from '@/providers/ToastProvider';
import { watchProgress } from '@/services/progress';
import type { LocalDate } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { currentStreak, streakLabel } from '@/utils/progress';

/**
 * Confirms a save with the streak it keeps going: `saved('Goal saved')` → "Goal saved · 4-day streak".
 * Today counts as active, since the save itself is a training activity.
 */
export function useSaved() {
  const toast = useToast();
  const { activeAthlete } = useActiveAthlete();
  const [activeDates, setActiveDates] = useState<LocalDate[]>([]);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchProgress(athleteId, (s) => setActiveDates(s?.activeDates ?? [])) : undefined), [athleteId]);

  return useCallback(
    (title: string) => {
      const today = toLocalDate();
      const label = streakLabel(currentStreak([...activeDates, today], today));
      toast({ title, ...(label ? { detail: label } : {}) });
    },
    [toast, activeDates],
  );
}
