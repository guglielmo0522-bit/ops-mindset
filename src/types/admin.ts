import type { TimestampLike } from './common';

export const TIP_TOPICS = ['confidence', 'focus', 'pressure', 'mistakes', 'preparation', 'reflection'] as const;
export type TipTopic = (typeof TIP_TOPICS)[number];

export type TipStatus = 'draft' | 'approved' | 'rejected';

/** tips/{tipId} — admins only. Shown to athletes from v1.1 (Pro). */
export interface TipDoc {
  text: string;
  topic: TipTopic;
  status: TipStatus;
  source: 'ai' | 'manual';
  batchId?: string; // AI generation batch
  createdBy: string;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
  approvedBy?: string;
  approvedAt?: TimestampLike;
  /** Order in which approved tips are served (v1.1), so there are no repeats. */
  serveOrder?: number;
}

export type TipHistoryAction = 'created' | 'edited' | 'approved' | 'rejected' | 'retagged';

/** tips/{tipId}/history/{eventId} */
export interface TipHistoryEvent {
  action: TipHistoryAction;
  byUid: string;
  byEmail: string;
  at: TimestampLike;
  before?: Partial<Pick<TipDoc, 'text' | 'topic' | 'status'>>;
  after?: Partial<Pick<TipDoc, 'text' | 'topic' | 'status'>>;
}

export type AdminAuditAction =
  | 'owner_claimed'
  | 'admin_granted'
  | 'admin_revoked'
  | 'users_exported'
  | 'tips_generated'
  | 'message_sent'
  | 'message_ended'
  | 'message_deleted';

/** adminAuditLog/{eventId} — written only by Cloud Functions; readable by the owner. */
export interface AdminAuditEvent {
  action: AdminAuditAction;
  byUid: string;
  byEmail: string;
  targetUid?: string;
  targetEmail?: string;
  /** Rows exported, tips generated, or the message affected. */
  rowCount?: number;
  targetId?: string;
  at: TimestampLike;
}

/** admins/{uid} — listing mirror for the owner screen; the real permission is the custom claim. */
export interface AdminDoc {
  email: string;
  role: 'owner' | 'admin';
  grantedBy: string;
  grantedAt: TimestampLike;
}

// ---------------------------------------------------------------- Admin messages

export type Audience = 'parent' | 'teen' | 'adult';
export type AnnouncementStatus = 'draft' | 'sent' | 'ended';

/** announcements/{id}: one-way messages shown in the app (never to under-13 profiles, never as ads to children). */
export interface AnnouncementDoc {
  title: string; // Up to 60 characters
  body: string; // Up to 500 characters
  link?: string; // A page on optimalperformancesolutions.com
  audience: Audience[];
  status: AnnouncementStatus;
  startsAt?: TimestampLike;
  endsAt?: TimestampLike;
  createdBy: string;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
  sentBy?: string;
  sentAt?: TimestampLike;
}

export const ANNOUNCEMENT_LIMITS = { titleMax: 60, bodyMax: 500, linkHost: 'optimalperformancesolutions.com' } as const;

// ---------------------------------------------------------------- Users list (owner and admins)

/** One row of the admin Users list. Never children's names, birth dates or training data. */
export interface UserRow {
  uid: string;
  email: string;
  accountType: 'parent' | 'teen' | 'adult' | 'unknown';
  createdAt: string | null; // ISO
  lastActiveAt: string | null; // ISO, last sign-in
  emailVerified: boolean;
  linkStatus: string;
  childProfiles: number;
}
