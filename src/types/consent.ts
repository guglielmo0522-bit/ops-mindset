import type { TimestampLike } from './common';

/** consents/{consentId} — written only by Cloud Functions. */
export interface ConsentDoc {
  parentUid: string;
  athleteId: string;
  method: 'email_plus';
  noticeVersion: string;
  parentEmail: string;
  confirmationSentAt?: TimestampLike;
  followUpDueAt: TimestampLike;
  followUpSentAt?: TimestampLike;
  grantedAt: TimestampLike;
  revokedAt?: TimestampLike;
}

export type TeenLinkStatusValue = 'pending' | 'approved' | 'declined' | 'expired';

/** teenLinks/{linkId} — written only by Cloud Functions. */
export interface TeenLinkDoc {
  teenUid: string;
  teenAthleteId: string;
  teenDisplayName: string;
  parentEmail: string; // Lower-cased
  codeHash: string; // The invite code itself is only ever in the email
  status: TeenLinkStatusValue;
  parentUid?: string; // Set on approval
  createdAt: TimestampLike;
  expiresAt: TimestampLike;
  resolvedAt?: TimestampLike;
}
