/** Age bands from the plan (section 4). */
export const AGE = {
  childMax: 12, // Under 13: no own login; only a profile in a parent's account
  familyMax: 17, // A parent can add any athlete under 18 as a profile in their account (PLAN.md decision 17)
  teenMin: 13,
  teenMax: 17, // 13–17: own login (parent approval only if TEEN_LINK.parentApprovalRequired)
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
  noticeVersion: '2026-12-24-draft', // Bump whenever the children's privacy notice text changes
  followUpDelayHours: 48,
} as const;

export const TEEN_LINK = {
  /**
   * Off since 2026-12-24 (PLAN.md decision 16): COPPA covers only under-13s, so teens 13–17 sign up and train
   * without a parent's approval. Turn back on if the legal review requires it, together with
   * teenApprovalRequired() in firestore.rules.
   */
  parentApprovalRequired: false,
  inviteExpiryDays: 7,
  /** Invites a teen can send in 24 hours, so the app can't be used to spam someone's inbox. */
  maxInvitesPerDay: 5,
} as const;

/** v1.0 is fully free. Pro gating is switched on in v1.1. */
export const PRO_GATING_ENABLED = false;

/** Educational disclaimer adapted from the ebook's copyright page. Shown in onboarding and the consent flow. */
export const DISCLAIMER =
  'OPS Mindset is for educational and informational purposes only. It helps athletes build mental performance skills such as confidence, focus and handling pressure. It is not a replacement for individualized instruction, professional coaching, psychological services, or medical advice.';
