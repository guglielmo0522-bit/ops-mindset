/**
 * In-app account deletion (App Store and Google Play requirement; PLAN.md "Account deletion").
 * Deletes everything the caller owns, then the login itself:
 *  - athlete profiles they own (their own and any under-13 profiles) with all training data
 *  - consent records for those children are marked withdrawn and stripped of the parent's email
 *  - linked teens are unlinked (their app locks again until another parent approves)
 *  - teen link invites they sent, their admin listing, their users/{uid} record, their Auth user
 */
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { COLLECTIONS, paths, type DeleteAccountRequest, type DeleteAccountResponse } from '../shared/index.js';

export const deleteAccount = onCall<DeleteAccountRequest, Promise<DeleteAccountResponse>>(
  { timeoutSeconds: 300 },
  async (request) => {
    // Any signed-in user, verified or not, can delete their account.
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in to continue.');

    const db = getFirestore();
    const athletes = db.collection(COLLECTIONS.athletes);

    // 1. Profiles they own, with every subcollection.
    const owned = await athletes.where('ownerUid', '==', uid).get();
    for (const athlete of owned.docs) {
      const consentId = athlete.get('consentId');
      if (athlete.get('kind') === 'child' && typeof consentId === 'string') {
        // Keep the consent history without the parent's email.
        await db
          .collection(COLLECTIONS.consents)
          .doc(consentId)
          .set(
            { revokedAt: Timestamp.now(), followUpStatus: 'cancelled', parentEmail: FieldValue.delete() },
            { merge: true },
          );
      }
      await db.recursiveDelete(athlete.ref);
    }

    // 2. Teens linked to this parent: unlink, which locks their training data again.
    const linkedTeens = await athletes.where('parentUid', '==', uid).where('kind', '==', 'teen').get();
    for (const teen of linkedTeens.docs) {
      const batch = db.batch();
      batch.update(teen.ref, { parentUid: FieldValue.delete(), updatedAt: Timestamp.now() });
      batch.set(
        db.doc(paths.user(teen.get('ownerUid'))),
        { linkStatus: 'pending', linkedParentUid: FieldValue.delete(), updatedAt: Timestamp.now() },
        { merge: true },
      );
      await batch.commit();
    }

    // 3. Teen link invites this user sent.
    const links = await db.collection(COLLECTIONS.teenLinks).where('teenUid', '==', uid).get();
    await Promise.all(links.docs.map((d) => d.ref.delete()));

    // 4. Admin listing, account record, then the login.
    await db.collection(COLLECTIONS.admins).doc(uid).delete();
    await db.doc(paths.user(uid)).delete();
    try {
      await getAuth().deleteUser(uid);
    } catch (e) {
      if ((e as { code?: string }).code !== 'auth/user-not-found') throw e;
    }

    logger.info('Account deleted', { uid, deletedAthletes: owned.size, unlinkedTeens: linkedTeens.size });
    return { deletedAthletes: owned.size };
  },
);
