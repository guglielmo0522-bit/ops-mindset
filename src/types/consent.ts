import type { TimestampLike } from './common';

export type ConsentFollowUpStatus = 'pending' | 'sent' | 'cancelled';

/**
 * consents/{consentId} — written only by Cloud Functions.
 * "Email plus": the parent consents in the signed-in app, gets a confirmation email straight away,
 * and a follow-up email after CONSENT.followUpDelayHours. Kept after withdrawal as the consent history.
 */
export interface ConsentDoc {
  parentUid: string;
  athleteId: string;
  method: 'email_plus';
  noticeVersion: string;
  parentEmail: string;
  confirmationSentAt?: TimestampLike;
  followUpDueAt: TimestampLike;
  followUpStatus: ConsentFollowUpStatus; // Queried by the scheduled follow-up job
  followUpSentAt?: TimestampLike;
  grantedAt: TimestampLike;
  revokedAt?: TimestampLike;
}

export type TeenLinkStatusValue = 'pending' | 'approved' | 'declined' | 'expired';

/**
 * teenLinks/{linkId} — written only by Cloud Functions. Readable by the teen and by the invited parent.
 * The invite code is only ever in the email; its hash lives in teenLinkCodes/{hash}, which no client can read.
 */
export interface TeenLinkDoc {
  teenUid: string;
  teenAthleteId: string;
  teenDisplayName: string;
  parentEmail: string; // Lower-cased
  status: TeenLinkStatusValue;
  parentUid?: string; // Set on approval
  createdAt: TimestampLike;
  expiresAt: TimestampLike;
  resolvedAt?: TimestampLike;
}
