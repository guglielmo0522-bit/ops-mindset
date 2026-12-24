import { AGE, ageFromBirthDate } from '@/constants/policy';
import type { AthleteDoc } from '@/types';

/** Short line under an athlete's name, e.g. "Soccer · under 13". Profiles in a parent's account go up to 17. */
export function athleteDetail(a: Pick<AthleteDoc, 'sport' | 'kind' | 'birthDate'>, today = new Date()): string {
  const label =
    a.kind === 'child'
      ? ageFromBirthDate(a.birthDate, today) <= AGE.childMax
        ? 'under 13'
        : 'teen'
      : a.kind === 'teen'
        ? 'teen'
        : 'adult';
  return [a.sport, label].filter(Boolean).join(' · ');
}
