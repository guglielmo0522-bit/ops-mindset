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

// Functions are added in Group 6 (core feature logic):
// consent (email plus), teen links, roles (owner/admin), account and profile deletion, tip drafting (OpenAI).
export {};
