import type { Audited, LocalDate, TimestampLike } from './common';

/**
 * Account kinds (plan section 4).
 * - parent: an adult who manages under-13 profiles and/or approves linked teens
 * - teen: 13–17 with their own login, usable only once a parent approves the link
 * - adult: 18+ athlete with no parent link
 * A parent who also trains adds an adult athlete profile for themselves.
 */
export type AccountType = 'parent' | 'teen' | 'adult';

export type TeenLinkStatus = 'none' | 'pending' | 'approved';

/**
 * Consent to OPS news and offers by email (parents, adults and teens). Only opted-in accounts are included
 * in the owner's distribution list download. Recorded with when and where it was given.
 */
export interface MarketingOptIn {
  optedIn: boolean;
  at: TimestampLike;
  source: 'signup' | 'settings';
}

/**
 * users/{uid}
 * The profile picker lists athletes by query (ownerUid == uid, or parentUid == uid for linked teens),
 * so there is no editable list of athlete IDs here.
 */
export interface UserDoc extends Audited {
  email: string;
  accountType: AccountType;
  birthDate?: LocalDate; // "YYYY-MM-DD"; teens and adults (parents only if they add their own athlete profile)
  linkedParentUid?: string; // Teen only
  linkStatus: TeenLinkStatus; // 'none' for parents and adults
  marketingOptIn?: MarketingOptIn;
}

/** Admin roles live in Firebase Auth custom claims, set only by Cloud Functions. */
export type AdminRole = 'owner' | 'admin';

export interface CustomClaims {
  role?: AdminRole;
}
