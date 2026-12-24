import type { Audience, TipTopic, UserRow } from './admin';
import type { LocalDate } from './common';

/** Callable Cloud Function names and payloads, shared by the app and functions/. */
export const CALLABLES = {
  addChildProfile: 'addChildProfile',
  withdrawChildConsent: 'withdrawChildConsent',
  deleteAccount: 'deleteAccount',
  requestTeenLink: 'requestTeenLink',
  approveTeenLink: 'approveTeenLink',
  declineTeenLink: 'declineTeenLink',
  exportData: 'exportData',
  claimOwnerRole: 'claimOwnerRole',
  setAdminRole: 'setAdminRole',
  listUsers: 'listUsers',
  exportUsersCsv: 'exportUsersCsv',
  saveAnnouncement: 'saveAnnouncement',
  generateTipDrafts: 'generateTipDrafts',
} as const;

/** A verified parent adds an athlete under 18 and gives "email plus" consent in one step. */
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

/**
 * A copy of the caller's data (privacy right of access; COPPA parental review).
 * No athleteId: the whole account. With athleteId: one profile the caller owns, such as an under-13 child.
 * Linked teens' data is never included in a parent's export.
 */
export interface ExportDataRequest {
  athleteId?: string;
}

/** Firestore values made JSON-safe: timestamps become ISO 8601 strings. */
export type ExportedRecord = { id: string } & Record<string, unknown>;

export interface ExportedAthlete {
  id: string;
  profile: Record<string, unknown>;
  /** Under-13 profiles: the parent's consent record. */
  consent?: Record<string, unknown>;
  /** Training data by collection name, for example reminders, goals, reflections. */
  data: Record<string, ExportedRecord[]>;
}

export interface DataExport {
  format: 'ops-mindset-export';
  version: 1;
  exportedAt: string;
  scope: 'account' | 'athlete';
  account?: Record<string, unknown>;
  athletes: ExportedAthlete[];
  /** Account exports: consent records for children whose profiles were already deleted. */
  pastConsents?: ExportedRecord[];
  /** Account exports: teen link invites sent (teen) or approved (parent). */
  teenLinks?: ExportedRecord[];
}

export interface ExportDataResponse {
  fileName: string;
  export: DataExport;
}

/**
 * The configured owner (Alex) claims the owner role after signing in with a verified email.
 * Any other caller is refused. Safe to call again.
 */
export type ClaimOwnerRoleRequest = Record<string, never>;

export interface ClaimOwnerRoleResponse {
  role: 'owner';
}

/** Owner only: give or take away admin access for the account with this email. */
export interface SetAdminRoleRequest {
  email: string;
  grant: boolean;
}

export interface SetAdminRoleResponse {
  uid: string;
  role: 'admin' | null;
}

/** Limits shared by the app form and the server check. */
export const CHILD_PROFILE_LIMITS = {
  displayNameMax: 40,
  sportMax: 60,
  maxChildrenPerParent: 8,
} as const;

// ---------------------------------------------------------------- Admin (Phase 4)

/** Owner and admins: every account, with totals. */
export type ListUsersRequest = Record<string, never>;
export interface ListUsersResponse {
  users: UserRow[];
  totals: { parent: number; teen: number; adult: number; newThisWeek: number };
}

/** Owner only: the same rows as CSV. Each export is written to adminAuditLog. */
export type ExportUsersCsvRequest = Record<string, never>;
export interface ExportUsersCsvResponse {
  csv: string;
  rowCount: number;
}

/** Owner and admins: create or edit a draft, send it, end it early, or delete it. Sends and ends are audited. */
export type SaveAnnouncementRequest =
  | {
      action: 'save';
      id?: string;
      title: string;
      body: string;
      link?: string;
      audience: Audience[];
      startsAt?: string; // ISO
      endsAt?: string; // ISO
    }
  | { action: 'send' | 'end' | 'delete'; id: string };
export interface SaveAnnouncementResponse {
  id: string;
}

/** Owner and admins: draft tips from the book with OpenAI. Never uses athlete data. */
export interface GenerateTipDraftsRequest {
  count: number; // 1–25
  topic: TipTopic;
}
export interface GenerateTipDraftsResponse {
  created: number;
  batchId: string;
}
