/** Age bands from the plan (section 4). */
export const AGE = {
  childMax: 12, // Under 13: parent-managed profile
  teenMin: 13,
  teenMax: 17, // 13–17: own login, linked to a parent
  adultMin: 18,
} as const;

export type AgeBand = 'child' | 'teen' | 'adult';

/**
 * Age in whole years from a full date of birth ("YYYY-MM-DD") on the device's local calendar.
 * A 29 February birthday counts from 1 March in non-leap years.
 */
export function ageFromBirthDate(birthDate: string, today = new Date()): number {
  const [y, m, d] = birthDate.split('-').map(Number);
  let age = today.getFullYear() - y;
  const month = today.getMonth() + 1;
  const day = today.getDate();
  if (month < m || (month === m && day < d)) age -= 1;
  return age;
}

export function ageBandFor(age: number): AgeBand {
  if (age <= AGE.childMax) return 'child';
  if (age <= AGE.teenMax) return 'teen';
  return 'adult';
}

/** COPPA "email plus": confirmation email now, follow-up email after a delay. */
export const CONSENT = {
  method: 'email_plus',
  noticeVersion: '2026-12-draft', // Bump whenever the children's privacy notice text changes
  followUpDelayHours: 48,
} as const;

export const TEEN_LINK = {
  inviteExpiryDays: 7,
  /** Invites a teen can send in 24 hours, so the app can't be used to spam someone's inbox. */
  maxInvitesPerDay: 5,
} as const;

/** Marketing opt-in checkbox (unticked by default). Shown at sign-up and in Settings. */
export const MARKETING_OPT_IN_LABEL = 'Email me news and offers from Optimal Performance Solutions';

/** v1.0 is fully free. Pro gating is switched on in v1.1. */
export const PRO_GATING_ENABLED = false;

/** Educational disclaimer adapted from the ebook's copyright page. Shown in onboarding and the consent flow. */
export const DISCLAIMER =
  'OPS Mindset is for educational and informational purposes only. It helps athletes build mental performance skills such as confidence, focus and handling pressure. It is not a replacement for individualized instruction, professional coaching, psychological services, or medical advice.';

/** Crisis resource (US). Shown on the support screen. */
export const CRISIS_RESOURCE = { label: '988 Suicide & Crisis Lifeline', phone: '988', text: '988' } as const;
