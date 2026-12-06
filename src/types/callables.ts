import type { LocalDate } from './common';

/** Callable Cloud Function names and payloads, shared by the app and functions/. */
export const CALLABLES = {
  addChildProfile: 'addChildProfile',
  withdrawChildConsent: 'withdrawChildConsent',
  deleteAccount: 'deleteAccount',
  requestTeenLink: 'requestTeenLink',
  approveTeenLink: 'approveTeenLink',
  declineTeenLink: 'declineTeenLink',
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

/** Deletes the caller's login and all their data, including any under-13 profiles they manage. */
export type DeleteAccountRequest = Record<string, never>;

export interface DeleteAccountResponse {
  deletedAthletes: number;
}

/** A teen sets up their athlete profile and invites a parent by email. Replaces any pending invite. */
export interface RequestTeenLinkRequest {
  displayName: string;
  sport: string;
  parentEmail: string;
}

export interface RequestTeenLinkResponse {
  linkId: string;
}

/** A verified parent approves either a request sent to their email (linkId) or one from an emailed code. */
export type ApproveTeenLinkRequest = { linkId: string } | { code: string };

export interface ApproveTeenLinkResponse {
  teenAthleteId: string;
  teenDisplayName: string;
}

export interface DeclineTeenLinkRequest {
  linkId: string;
}

export interface DeclineTeenLinkResponse {
  declined: true;
}

/** Limits shared by the app form and the server check. */
export const CHILD_PROFILE_LIMITS = {
  displayNameMax: 40,
  sportMax: 60,
  maxChildrenPerParent: 8,
} as const;
