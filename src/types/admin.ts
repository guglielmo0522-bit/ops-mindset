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

/** admins/{uid} — listing mirror for the owner screen; the real permission is the custom claim. */
export interface AdminDoc {
  email: string;
  role: 'owner' | 'admin';
  grantedBy: string;
  grantedAt: TimestampLike;
}
