import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';

export interface VerifiedCaller {
  uid: string;
  email: string;
}

/**
 * Signed in with a verified email. Apple and Google accounts count as verified, matching
 * emailVerified() in firestore.rules. Parents must verify before adding children (PLAN.md, Security).
 */
export function requireVerifiedCaller(request: CallableRequest<unknown>): VerifiedCaller {
  const auth = request.auth;
  if (!auth) throw new HttpsError('unauthenticated', 'Sign in to continue.');
  const provider = auth.token.firebase?.sign_in_provider;
  const verified = auth.token.email_verified === true || provider === 'apple.com' || provider === 'google.com';
  const email = auth.token.email?.trim().toLowerCase();
  if (!verified || !email) throw new HttpsError('failed-precondition', 'Verify your email address first.');
  return { uid: auth.uid, email };
}
