import type { CompetitiveLevel } from '@/types';

/** Common sports for the onboarding picker. Athletes can also type their own. */
export const SPORTS = [
  'Soccer',
  'Basketball',
  'Baseball',
  'Softball',
  'Football',
  'Volleyball',
  'Tennis',
  'Golf',
  'Swimming',
  'Track & Field',
  'Cross Country',
  'Lacrosse',
  'Ice Hockey',
  'Field Hockey',
  'Wrestling',
  'Gymnastics',
] as const;

export const LEVELS: readonly { value: CompetitiveLevel; label: string }[] = [
  { value: 'recreational', label: 'Recreational' },
  { value: 'club', label: 'Club / travel' },
  { value: 'high_school', label: 'High school' },
  { value: 'academy', label: 'Academy' },
  { value: 'college', label: 'College' },
  { value: 'professional', label: 'Professional' },
  { value: 'other', label: 'Other' },
];

export function levelLabel(level: CompetitiveLevel | undefined): string | null {
  return LEVELS.find((l) => l.value === level)?.label ?? null;
}
