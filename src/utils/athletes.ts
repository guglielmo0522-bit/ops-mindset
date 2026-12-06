import type { AthleteDoc } from '@/types';

/** Short line under an athlete's name, e.g. "Soccer · under 13". */
export function athleteDetail(a: Pick<AthleteDoc, 'sport' | 'kind'>): string {
  const label = a.kind === 'child' ? 'under 13' : a.kind === 'teen' ? 'teen' : 'adult';
  return [a.sport, label].filter(Boolean).join(' · ');
}
