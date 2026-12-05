import type { LocalDate } from './common';

/** Callable Cloud Function names and payloads, shared by the app and functions/. */
export const CALLABLES = {
  addChildProfile: 'addChildProfile',
  withdrawChildConsent: 'withdrawChildConsent',
} as const;

/** A verified parent adds an under-13 athlete and gives "email plus" consent in one step. */
export interface AddChildProfileRequest {
  displayName: string;
  birthDate: LocalDate;
  sport: string;
  /** The children's privacy notice version the parent was shown. Must match the server's current version. */
  noticeVersion: string;
  /** The parent ticked "I am the parent or legal guardian and I agree". */
  agreed: true;
}

export interface AddChildProfileResponse {
  athleteId: string;
  consentId: string;
}

/** Withdrawing consent deletes the child's profile and all of its data. */
export interface WithdrawChildConsentRequest {
  athleteId: string;
}

export interface WithdrawChildConsentResponse {
  deleted: true;
}

/** Limits shared by the app form and the server check. */
export const CHILD_PROFILE_LIMITS = {
  displayNameMax: 40,
  sportMax: 60,
  maxChildrenPerParent: 8,
} as const;
