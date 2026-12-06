/**
 * Teen accounts (13–17) and parent linking (PLAN.md decision 3).
 * - requestTeenLink: the teen sets up their athlete profile and invites a parent by email (code in the email).
 * - approveTeenLink: a verified parent approves a request sent to their email, or any request by its code.
 *   Approval unlocks the teen's training data (athlete.parentUid) and gives the parent progress-only access.
 * - declineTeenLink: the invited parent declines.
 */
import { getFirestore, Timestamp, type Firestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { requireVerifiedCaller, type VerifiedCaller } from '../lib/auth.js';
import {
  COLLECTIONS,
  paths,
  type ApproveTeenLinkRequest,
  type ApproveTeenLinkResponse,
  type DeclineTeenLinkRequest,
  type DeclineTeenLinkResponse,
  type RequestTeenLinkRequest,
  type RequestTeenLinkResponse,
} from '../shared/index.js';
import { TEEN_LINK } from '../shared/policy.js';
import type { MailDoc } from '../consent/logic.js';
import {
  generateInviteCode,
  hashInviteCode,
  inviteExpiresAt,
  isWellFormedCode,
  parentInviteEmail,
  parseTeenLinkRequest,
} from './logic.js';

const isDocId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9]{1,64}$/.test(v);

export const requestTeenLink = onCall<RequestTeenLinkRequest, Promise<RequestTeenLinkResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  const parsed = parseTeenLinkRequest(request.data, caller.email);
  if (!parsed.ok) throw new HttpsError('invalid-argument', parsed.reason);
  const { displayName, sport, parentEmail } = parsed.value;

  const db = getFirestore();
  const userRef = db.doc(paths.user(caller.uid));
  const links = db.collection(COLLECTIONS.teenLinks);
  const linkRef = links.doc();
  const code = generateInviteCode();

  await db.runTransaction(async (tx) => {
    const since = Timestamp.fromMillis(Date.now() - 86_400_000);
    const [user, existingAthletes, recent, pending] = await Promise.all([
      tx.get(userRef),
      tx.get(db.collection(COLLECTIONS.athletes).where('ownerUid', '==', caller.uid).where('kind', '==', 'teen').limit(1)),
      tx.get(links.where('teenUid', '==', caller.uid).where('createdAt', '>=', since).count()),
      tx.get(links.where('teenUid', '==', caller.uid).where('status', '==', 'pending')),
    ]);
    if (user.get('accountType') !== 'teen') throw new HttpsError('permission-denied', 'Only teen accounts link to a parent.');
    if (user.get('linkStatus') === 'approved') throw new HttpsError('failed-precondition', 'You’re already linked to a parent.');
    if (recent.data().count >= TEEN_LINK.maxInvitesPerDay) {
      throw new HttpsError('resource-exhausted', 'You’ve sent several invites today. Try again tomorrow.');
    }

    const now = Timestamp.now();
    // The teen's athlete profile: created here so a parent's approval can unlock it.
    const athleteRef = existingAthletes.empty ? db.collection(COLLECTIONS.athletes).doc() : existingAthletes.docs[0].ref;
    if (existingAthletes.empty) {
      tx.create(athleteRef, {
        kind: 'teen',
        ownerUid: caller.uid,
        displayName,
        birthDate: user.get('birthDate'),
        sport,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      tx.update(athleteRef, { displayName, sport, updatedAt: now });
    }

    // Only one invite is live at a time.
    for (const old of pending.docs) tx.update(old.ref, { status: 'expired', resolvedAt: now });

    tx.create(linkRef, {
      teenUid: caller.uid,
      teenAthleteId: athleteRef.id,
      teenDisplayName: displayName,
      parentEmail,
      status: 'pending',
      createdAt: now,
      expiresAt: Timestamp.fromDate(inviteExpiresAt(now.toDate())),
    });
    tx.create(db.collection(COLLECTIONS.teenLinkCodes).doc(hashInviteCode(code)), { linkId: linkRef.id, createdAt: now });
    tx.create(db.collection(COLLECTIONS.mail).doc(), {
      to: parentEmail,
      message: parentInviteEmail(displayName, code),
    } satisfies MailDoc);
  });

  logger.info('Teen link requested', { linkId: linkRef.id });
  return { linkId: linkRef.id };
});

/** Finds the link this parent may act on: by ID (sent to their email) or by an emailed code. */
async function findLink(db: Firestore, caller: VerifiedCaller, data: unknown) {
  const d = (data ?? {}) as Record<string, unknown>;
  if (isDocId(d.linkId)) {
    const ref = db.collection(COLLECTIONS.teenLinks).doc(d.linkId);
    const snap = await ref.get();
    if (!snap.exists || snap.get('parentEmail') !== caller.email) {
      throw new HttpsError('not-found', 'We couldn’t find that request.');
    }
    return ref;
  }
  if (isWellFormedCode(d.code)) {
    const codeDoc = await db.collection(COLLECTIONS.teenLinkCodes).doc(hashInviteCode(d.code)).get();
    if (!codeDoc.exists) throw new HttpsError('not-found', 'That code isn’t valid. Check it and try again.');
    return db.collection(COLLECTIONS.teenLinks).doc(codeDoc.get('linkId'));
  }
  throw new HttpsError('invalid-argument', 'Enter the 8-character code from the email.');
}

async function deleteCodes(db: Firestore, linkId: string) {
  const codes = await db.collection(COLLECTIONS.teenLinkCodes).where('linkId', '==', linkId).get();
  await Promise.all(codes.docs.map((d) => d.ref.delete()));
}

export const approveTeenLink = onCall<ApproveTeenLinkRequest, Promise<ApproveTeenLinkResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  const db = getFirestore();
  const linkRef = await findLink(db, caller, request.data);

  const result = await db.runTransaction(async (tx) => {
    const [parent, link] = await Promise.all([tx.get(db.doc(paths.user(caller.uid))), tx.get(linkRef)]);
    if (parent.get('accountType') !== 'parent') {
      throw new HttpsError('permission-denied', 'Approve from a parent account. Sign up as a parent or guardian first.');
    }
    if (!link.exists || link.get('status') !== 'pending') {
      throw new HttpsError('failed-precondition', 'This request is no longer active. Ask your teen to send a new one.');
    }
    if ((link.get('expiresAt') as Timestamp).toMillis() <= Date.now()) {
      tx.update(linkRef, { status: 'expired', resolvedAt: Timestamp.now() });
      return { expired: true as const };
    }
    const teenUid: string = link.get('teenUid');
    if (teenUid === caller.uid) throw new HttpsError('permission-denied', 'You can’t approve your own request.');
    const teenUserRef = db.doc(paths.user(teenUid));
    const athleteRef = db.doc(paths.athlete(link.get('teenAthleteId')));
    const [teenUser, athlete] = await Promise.all([tx.get(teenUserRef), tx.get(athleteRef)]);
    if (!teenUser.exists || !athlete.exists || teenUser.get('accountType') !== 'teen') {
      throw new HttpsError('not-found', 'This teen’s account no longer exists.');
    }

    const now = Timestamp.now();
    tx.update(linkRef, { status: 'approved', parentUid: caller.uid, resolvedAt: now });
    tx.update(athleteRef, { parentUid: caller.uid, updatedAt: now });
    tx.update(teenUserRef, { linkStatus: 'approved', linkedParentUid: caller.uid, updatedAt: now });
    return { expired: false as const, teenAthleteId: athleteRef.id, teenDisplayName: athlete.get('displayName') as string };
  });

  await deleteCodes(db, linkRef.id);
  if (result.expired) throw new HttpsError('deadline-exceeded', 'This invite has expired. Ask your teen to send a new one.');
  logger.info('Teen link approved', { linkId: linkRef.id });
  return { teenAthleteId: result.teenAthleteId, teenDisplayName: result.teenDisplayName };
});

export const declineTeenLink = onCall<DeclineTeenLinkRequest, Promise<DeclineTeenLinkResponse>>(async (request) => {
  const caller = requireVerifiedCaller(request);
  const db = getFirestore();
  const linkRef = await findLink(db, caller, { linkId: request.data?.linkId });
  await db.runTransaction(async (tx) => {
    const link = await tx.get(linkRef);
    if (link.get('status') !== 'pending') return;
    tx.update(linkRef, { status: 'declined', resolvedAt: Timestamp.now() });
  });
  await deleteCodes(db, linkRef.id);
  logger.info('Teen link declined', { linkId: linkRef.id });
  return { declined: true };
});

