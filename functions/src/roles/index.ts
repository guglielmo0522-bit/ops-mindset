/**
 * Owner and admin roles (PLAN.md "Admin screen", Phase 2). Roles are Firebase Auth custom claims,
 * set only here. admins/{uid} mirrors them for the owner's list; adminAuditLog records each change.
 * - claimOwnerRole: the configured owner email (OWNER_EMAIL, Alex in production) becomes owner.
 * - setAdminRole: the owner gives or removes admin access by email. Admins can't manage admins.
 */
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { defineString } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { requireVerifiedCaller } from '../lib/auth.js';
import {
  COLLECTIONS,
  type AdminAuditEvent,
  type AdminDoc,
  type ClaimOwnerRoleRequest,
  type ClaimOwnerRoleResponse,
  type SetAdminRoleRequest,
  type SetAdminRoleResponse,
} from '../shared/index.js';
import { ownerEmails, parseSetAdminRoleRequest } from './logic.js';

const OWNER_EMAIL = defineString('OWNER_EMAIL', {
  default: 'alex@optimalperformancesolutions.com',
  description: 'Email of the account that becomes the app owner. Comma-separated for more than one.',
});

function audit(event: Omit<AdminAuditEvent, 'at'>) {
  return getFirestore().collection(COLLECTIONS.adminAuditLog).add({ ...event, at: Timestamp.now() });
}

export const claimOwnerRole = onCall<ClaimOwnerRoleRequest, Promise<ClaimOwnerRoleResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  if (!ownerEmails(OWNER_EMAIL.value()).includes(caller.email)) {
    throw new HttpsError('permission-denied', 'This account isn’t the app owner.');
  }
  if (request.auth?.token.role === 'owner') return { role: 'owner' };

  await getAuth().setCustomUserClaims(caller.uid, { role: 'owner' });
  const listing: AdminDoc = { email: caller.email, role: 'owner', grantedBy: caller.uid, grantedAt: Timestamp.now() };
  await getFirestore().collection(COLLECTIONS.admins).doc(caller.uid).set(listing);
  await audit({ action: 'owner_claimed', byUid: caller.uid, byEmail: caller.email });
  logger.info('Owner role claimed', { uid: caller.uid });
  return { role: 'owner' };
});

export const setAdminRole = onCall<SetAdminRoleRequest, Promise<SetAdminRoleResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  if (request.auth?.token.role !== 'owner') {
    throw new HttpsError('permission-denied', 'Only the owner can manage admins.');
  }
  const parsed = parseSetAdminRoleRequest(request.data);
  if (!parsed.ok) throw new HttpsError('invalid-argument', parsed.reason);
  const { email, grant } = parsed.value;

  const auth = getAuth();
  let target;
  try {
    target = await auth.getUserByEmail(email);
  } catch (e) {
    if ((e as { code?: string }).code === 'auth/user-not-found') {
      throw new HttpsError('not-found', 'No account uses that email. Ask them to sign up first.');
    }
    throw e;
  }
  if (target.uid === caller.uid || target.customClaims?.role === 'owner') {
    throw new HttpsError('failed-precondition', 'The owner’s access can’t be changed here.');
  }
  const verified =
    target.emailVerified || target.providerData.some((p) => p.providerId === 'apple.com' || p.providerId === 'google.com');
  if (grant && !verified) {
    throw new HttpsError('failed-precondition', 'That account hasn’t verified its email yet.');
  }

  const db = getFirestore();
  const listing = db.collection(COLLECTIONS.admins).doc(target.uid);
  if (grant) {
    await auth.setCustomUserClaims(target.uid, { ...target.customClaims, role: 'admin' });
    const doc: AdminDoc = { email, role: 'admin', grantedBy: caller.uid, grantedAt: Timestamp.now() };
    await listing.set(doc);
  } else {
    const { role: _removed, ...rest } = target.customClaims ?? {};
    await auth.setCustomUserClaims(target.uid, rest);
    // Signs them out everywhere so the removed access can't linger in an old token.
    await auth.revokeRefreshTokens(target.uid);
    await listing.delete();
  }
  await audit({
    action: grant ? 'admin_granted' : 'admin_revoked',
    byUid: caller.uid,
    byEmail: caller.email,
    targetUid: target.uid,
    targetEmail: email,
  });
  logger.info(grant ? 'Admin granted' : 'Admin removed', { by: caller.uid, target: target.uid });
  return { uid: target.uid, role: grant ? 'admin' : null };
});
