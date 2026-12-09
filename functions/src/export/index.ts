/**
 * Data export (PLAN.md "Parent area" and Phase 2): a JSON copy of what the app stores about the caller.
 * - No athleteId: the whole account: the users/{uid} record, every profile they own with all training data,
 *   consent records for their children, and teen link invites they sent or approved.
 * - athleteId: one profile they own (a parent exporting an under-13 child's data).
 * A linked teen's data belongs to the teen, so it is never in a parent's export.
 */
import { getFirestore, type DocumentSnapshot } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

import {
  COLLECTIONS,
  paths,
  type DataExport,
  type ExportDataRequest,
  type ExportDataResponse,
  type ExportedAthlete,
  type ExportedRecord,
} from '../shared/index.js';
import { exportFileName, plainRecord } from './logic.js';

function record(snap: DocumentSnapshot): ExportedRecord {
  return { id: snap.id, ...plainRecord(snap.data()) };
}

async function exportAthlete(snap: DocumentSnapshot): Promise<ExportedAthlete> {
  const db = getFirestore();
  const data: Record<string, ExportedRecord[]> = {};
  // Every subcollection that exists, so new features are covered without changing this function.
  for (const collection of await snap.ref.listCollections()) {
    const docs = await collection.get();
    if (!docs.empty) data[collection.id] = docs.docs.map(record);
  }
  const consentId = snap.get('consentId');
  const consent =
    snap.get('kind') === 'child' && typeof consentId === 'string'
      ? await db.collection(COLLECTIONS.consents).doc(consentId).get()
      : undefined;
  return {
    id: snap.id,
    profile: plainRecord(snap.data()),
    ...(consent?.exists ? { consent: plainRecord(consent.data()) } : {}),
    data,
  };
}

export const exportData = onCall<ExportDataRequest, Promise<ExportDataResponse>>(
  { timeoutSeconds: 120 },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in to continue.');
    const athleteId = request.data?.athleteId;
    if (athleteId !== undefined && (typeof athleteId !== 'string' || !athleteId || athleteId.includes('/'))) {
      throw new HttpsError('invalid-argument', 'Choose a profile to export.');
    }

    const db = getFirestore();
    const now = new Date();
    const base = { format: 'ops-mindset-export', version: 1, exportedAt: now.toISOString() } as const;

    if (athleteId) {
      const snap = await db.doc(paths.athlete(athleteId)).get();
      // Same answer for "missing" and "not yours", so ids can't be probed.
      if (!snap.exists || snap.get('ownerUid') !== uid) {
        throw new HttpsError('not-found', 'That profile isn’t in your account.');
      }
      const result: DataExport = { ...base, scope: 'athlete', athletes: [await exportAthlete(snap)] };
      logger.info('Data exported', { uid, scope: 'athlete', athleteId });
      return { fileName: exportFileName(now, snap.get('displayName')), export: result };
    }

    const [user, owned, consents, sentLinks, approvedLinks] = await Promise.all([
      db.doc(paths.user(uid)).get(),
      db.collection(COLLECTIONS.athletes).where('ownerUid', '==', uid).get(),
      db.collection(COLLECTIONS.consents).where('parentUid', '==', uid).get(),
      db.collection(COLLECTIONS.teenLinks).where('teenUid', '==', uid).get(),
      db.collection(COLLECTIONS.teenLinks).where('parentUid', '==', uid).get(),
    ]);
    const athletes = await Promise.all(owned.docs.map(exportAthlete));
    const current = new Set(athletes.map((a) => a.id));
    const result: DataExport = {
      ...base,
      scope: 'account',
      account: plainRecord(user.data()),
      athletes,
      pastConsents: consents.docs.filter((c) => !current.has(c.get('athleteId'))).map(record),
      teenLinks: [...sentLinks.docs, ...approvedLinks.docs].map(record),
    };
    logger.info('Data exported', { uid, scope: 'account', athletes: athletes.length });
    return { fileName: exportFileName(now), export: result };
  },
);
