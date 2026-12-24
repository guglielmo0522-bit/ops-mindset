/**
 * Parental consent for athletes under 18 added to a parent's account ("email plus", PLAN.md decisions 1 and 17).
 * - addChildProfile: a verified parent consents in the app; the consent record, the child profile and the
 *   confirmation email are written together.
 * - sendConsentFollowUps: hourly; sends the delayed follow-up email.
 * - withdrawChildConsent: revokes consent and deletes the child's profile and all of its data.
 */
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';

import { requireVerifiedCaller } from '../lib/auth.js';
import {
  CHILD_PROFILE_LIMITS,
  COLLECTIONS,
  paths,
  type AddChildProfileRequest,
  type AddChildProfileResponse,
  type WithdrawChildConsentRequest,
  type WithdrawChildConsentResponse,
} from '../shared/index.js';
import { CONSENT } from '../shared/policy.js';
import {
  confirmationEmail,
  followUpDueAt,
  followUpEmail,
  parseAddChildRequest,
  withdrawalEmail,
  type MailDoc,
} from './logic.js';

export const addChildProfile = onCall<AddChildProfileRequest, Promise<AddChildProfileResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  const parsed = parseAddChildRequest(request.data);
  if (!parsed.ok) throw new HttpsError('invalid-argument', parsed.reason);
  const child = parsed.value;

  const db = getFirestore();
  const athletes = db.collection(COLLECTIONS.athletes);
  const athleteRef = athletes.doc();
  const consentRef = db.collection(COLLECTIONS.consents).doc();
  const mailRef = db.collection(COLLECTIONS.mail).doc();

  await db.runTransaction(async (tx) => {
    const [user, existing] = await Promise.all([
      tx.get(db.doc(paths.user(caller.uid))),
      tx.get(athletes.where('ownerUid', '==', caller.uid).where('kind', '==', 'child').count()),
    ]);
    if (user.get('accountType') !== 'parent') {
      throw new HttpsError('permission-denied', 'Only parent accounts can add an athlete under 18.');
    }
    if (existing.data().count >= CHILD_PROFILE_LIMITS.maxChildrenPerParent) {
      throw new HttpsError('resource-exhausted', `A parent account can hold up to ${CHILD_PROFILE_LIMITS.maxChildrenPerParent} athletes under 18.`);
    }

    const now = Timestamp.now();
    tx.create(consentRef, {
      parentUid: caller.uid,
      athleteId: athleteRef.id,
      method: CONSENT.method,
      noticeVersion: child.noticeVersion,
      parentEmail: caller.email,
      grantedAt: now,
      confirmationSentAt: now, // Queued in the mail outbox in this same transaction
      followUpDueAt: Timestamp.fromDate(followUpDueAt(now.toDate())),
      followUpStatus: 'pending',
    });
    tx.create(athleteRef, {
      kind: 'child',
      ownerUid: caller.uid,
      parentUid: caller.uid,
      displayName: child.displayName,
      birthDate: child.birthDate,
      sport: child.sport,
      consentId: consentRef.id,
      createdAt: now,
      updatedAt: now,
    });
    tx.create(mailRef, { to: caller.email, message: confirmationEmail(child.displayName) } satisfies MailDoc);
  });

  logger.info('Child profile added', { athleteId: athleteRef.id, consentId: consentRef.id });
  return { athleteId: athleteRef.id, consentId: consentRef.id };
});

export const sendConsentFollowUps = onSchedule({ schedule: 'every 60 minutes', timeoutSeconds: 300 }, async () => {
  const db = getFirestore();
  const due = await db
    .collection(COLLECTIONS.consents)
    .where('followUpStatus', '==', 'pending')
    .where('followUpDueAt', '<=', Timestamp.now())
    .orderBy('followUpDueAt')
    .limit(200)
    .get();

  let sent = 0;
  for (const consent of due.docs) {
    try {
      const didSend = await db.runTransaction(async (tx) => {
        const fresh = await tx.get(consent.ref);
        if (fresh.get('followUpStatus') !== 'pending') return false;
        const athlete = await tx.get(db.doc(paths.athlete(fresh.get('athleteId'))));
        if (fresh.get('revokedAt') || !athlete.exists) {
          tx.update(consent.ref, { followUpStatus: 'cancelled' });
          return false;
        }
        tx.create(db.collection(COLLECTIONS.mail).doc(), {
          to: fresh.get('parentEmail'),
          message: followUpEmail(athlete.get('displayName')),
        } satisfies MailDoc);
        tx.update(consent.ref, { followUpStatus: 'sent', followUpSentAt: Timestamp.now() });
        return true;
      });
      if (didSend) sent += 1;
    } catch (e) {
      // Leave it pending; the next run retries.
      logger.error('Consent follow-up failed', { consentId: consent.id, error: String(e) });
    }
  }
  if (due.size) logger.info('Consent follow-ups', { due: due.size, sent });
});

export const withdrawChildConsent = onCall<WithdrawChildConsentRequest, Promise<WithdrawChildConsentResponse>>(
  async (request) => {
    const caller = requireVerifiedCaller(request);
    const athleteId = request.data?.athleteId;
    if (typeof athleteId !== 'string' || !/^[A-Za-z0-9]{1,64}$/.test(athleteId)) {
      throw new HttpsError('invalid-argument', 'Missing athlete.');
    }

    const db = getFirestore();
    const athleteRef = db.doc(paths.athlete(athleteId));
    const athlete = await athleteRef.get();
    if (!athlete.exists || athlete.get('ownerUid') !== caller.uid || athlete.get('kind') !== 'child') {
      throw new HttpsError('not-found', 'We couldn’t find that athlete.');
    }
    const childName: string = athlete.get('displayName');
    const consentId: string | undefined = athlete.get('consentId');

    // Revoke first, so no follow-up email goes out even if deletion has to be retried.
    if (consentId) {
      const consentRef = db.collection(COLLECTIONS.consents).doc(consentId);
      await db.runTransaction(async (tx) => {
        const consent = await tx.get(consentRef);
        if (!consent.exists) return;
        tx.update(consentRef, {
          revokedAt: consent.get('revokedAt') ?? Timestamp.now(),
          ...(consent.get('followUpStatus') === 'pending' ? { followUpStatus: 'cancelled' } : {}),
        });
      });
    }

    await db.recursiveDelete(athleteRef);
    await db.collection(COLLECTIONS.mail).add({ to: caller.email, message: withdrawalEmail(childName) } satisfies MailDoc);

    logger.info('Child consent withdrawn and profile deleted', { athleteId, consentId });
    return { deleted: true };
  },
);
