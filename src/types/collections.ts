/** Firestore paths in one place so the app, rules tests and functions agree. */
export const COLLECTIONS = {
  users: 'users',
  athletes: 'athletes',
  consents: 'consents',
  teenLinks: 'teenLinks',
  /** teenLinkCodes/{sha256(code)} → { linkId }. Server-only, so codes can't be guessed from their hashes. */
  teenLinkCodes: 'teenLinkCodes',
  tips: 'tips',
  /** One-way messages from OPS to app users (admin messages). Written only by Cloud Functions. */
  announcements: 'announcements',
  admins: 'admins',
  /** Sensitive admin actions (roles granted, user exports). Written by functions; read by the owner. */
  adminAuditLog: 'adminAuditLog',
  /** Outbox read by the Firebase Trigger Email extension. Server-only. */
  mail: 'mail',
} as const;

export const ATHLETE_SUBCOLLECTIONS = [
  'sessions',
  'goals',
  'bank',
  'drainers',
  'focus',
  'refocusLogs',
  'routines',
  'reflections',
  'challenges',
  'checkins',
  'reminders',
  'summary',
] as const;
export type AthleteSubcollection = (typeof ATHLETE_SUBCOLLECTIONS)[number];

export const paths = {
  user: (uid: string) => `${COLLECTIONS.users}/${uid}`,
  athlete: (athleteId: string) => `${COLLECTIONS.athletes}/${athleteId}`,
  athleteCollection: (athleteId: string, sub: AthleteSubcollection) => `${COLLECTIONS.athletes}/${athleteId}/${sub}`,
  progressSummary: (athleteId: string) => `${COLLECTIONS.athletes}/${athleteId}/summary/progress`,
  focusPlan: (athleteId: string) => `${COLLECTIONS.athletes}/${athleteId}/focus/plan`,
  tipHistory: (tipId: string) => `${COLLECTIONS.tips}/${tipId}/history`,
} as const;
