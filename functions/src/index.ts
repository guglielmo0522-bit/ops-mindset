/**
 * OPS Mindset Cloud Functions.
 * Trusted server actions only: parental consent, teen linking, roles, account deletion and admin tip drafting.
 * Region us-central1 is close to the Firestore nam5 multi-region.
 */
import { initializeApp } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';

initializeApp();

setGlobalOptions({
  region: 'us-central1',
  // Caps cost if something loops or is abused; raise when usage grows.
  maxInstances: 10,
});

export { deleteAccount } from './account/index.js';
export { exportUsersCsv, generateTipDrafts, listUsers, saveAnnouncement } from './admin/index.js';
export { exportData } from './export/index.js';
export { claimOwnerRole, setAdminRole } from './roles/index.js';
export { addChildProfile, sendConsentFollowUps, withdrawChildConsent } from './consent/index.js';
export { approveTeenLink, declineTeenLink, requestTeenLink } from './teenLinks/index.js';

