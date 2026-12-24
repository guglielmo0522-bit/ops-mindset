import { collection, deleteField, doc, onSnapshot, orderBy, query, serverTimestamp, writeBatch } from '@react-native-firebase/firestore';
import { httpsCallable } from '@react-native-firebase/functions';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { db, functions, LOCAL_TIMES } from '@/lib/firebase';
import {
  CALLABLES,
  COLLECTIONS,
  paths,
  type AdminDoc,
  type AnnouncementDoc,
  type ClaimOwnerRoleRequest,
  type ExportUsersCsvRequest,
  type ExportUsersCsvResponse,
  type GenerateTipDraftsRequest,
  type GenerateTipDraftsResponse,
  type ListUsersRequest,
  type ListUsersResponse,
  type SaveAnnouncementRequest,
  type SaveAnnouncementResponse,
  type TipDoc,
  type TipHistoryEvent,
  type TipTopic,
  type ClaimOwnerRoleResponse,
  type SetAdminRoleRequest,
  type SetAdminRoleResponse,
  type WithId,
} from '@/types';

export async function claimOwnerRole(): Promise<void> {
  await httpsCallable<ClaimOwnerRoleRequest, ClaimOwnerRoleResponse>(functions, CALLABLES.claimOwnerRole)({});
}

/** Owner only. */
export async function setAdminRole(email: string, grant: boolean): Promise<SetAdminRoleResponse> {
  const call = httpsCallable<SetAdminRoleRequest, SetAdminRoleResponse>(functions, CALLABLES.setAdminRole);
  return (await call({ email, grant })).data;
}

/** Owner and admins: everyone with a role, owner first, then by when access was given. */
export function watchAdmins(onChange: (admins: WithId<AdminDoc>[]) => void) {
  return onSnapshot(
    query(collection(db, COLLECTIONS.admins), orderBy('grantedAt')),
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AdminDoc) }));
      onChange([...list.filter((a) => a.role === 'owner'), ...list.filter((a) => a.role !== 'owner')]);
    },
    () => onChange([]),
  );
}

// ---------------------------------------------------------------- Users (Phase 4)

export async function listUsers(): Promise<ListUsersResponse> {
  return (await httpsCallable<ListUsersRequest, ListUsersResponse>(functions, CALLABLES.listUsers)({})).data;
}

/** Owner only: downloads the user list as CSV and opens the share sheet. The export is recorded on the server. */
export async function exportUsersCsv(): Promise<number> {
  const { data } = await httpsCallable<ExportUsersCsvRequest, ExportUsersCsvResponse>(functions, CALLABLES.exportUsersCsv)({});
  const file = new File(Paths.cache, `ops-mindset-users-${new Date().toISOString().slice(0, 10)}.csv`);
  if (file.exists) file.delete();
  file.create();
  file.write(data.csv);
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing isn’t available on this device.');
    await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle: 'OPS Mindset users' });
  } finally {
    if (file.exists) file.delete();
  }
  return data.rowCount;
}

// ---------------------------------------------------------------- Admin messages

export async function saveAnnouncement(req: SaveAnnouncementRequest): Promise<string> {
  return (await httpsCallable<SaveAnnouncementRequest, SaveAnnouncementResponse>(functions, CALLABLES.saveAnnouncement)(req)).data.id;
}

/** Admins: every message, newest first. */
export function watchAllAnnouncements(onChange: (list: WithId<AnnouncementDoc>[]) => void) {
  return onSnapshot(
    query(collection(db, COLLECTIONS.announcements), orderBy('createdAt', 'desc')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AnnouncementDoc) }))),
    () => onChange([]),
  );
}

// ---------------------------------------------------------------- Tips

export async function generateTipDrafts(req: GenerateTipDraftsRequest): Promise<GenerateTipDraftsResponse> {
  return (await httpsCallable<GenerateTipDraftsRequest, GenerateTipDraftsResponse>(functions, CALLABLES.generateTipDrafts)(req)).data;
}

export function watchTips(onChange: (tips: WithId<TipDoc>[]) => void) {
  return onSnapshot(
    query(collection(db, COLLECTIONS.tips), orderBy('createdAt', 'desc')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as TipDoc) }))),
    () => onChange([]),
  );
}

export function watchTipHistory(tipId: string, onChange: (events: WithId<TipHistoryEvent>[]) => void) {
  return onSnapshot(
    query(collection(db, paths.tipHistory(tipId)), orderBy('at', 'desc')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as TipHistoryEvent) }))),
    () => onChange([]),
  );
}

interface Actor {
  uid: string;
  email: string;
}

/** A hand-written tip, saved as a draft with its "created" history event. */
export async function createTip(by: Actor, text: string, topic: TipTopic): Promise<void> {
  const ref = doc(collection(db, COLLECTIONS.tips));
  const batch = writeBatch(db);
  batch.set(ref, { text, topic, status: 'draft', source: 'manual', createdBy: by.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  batch.set(doc(collection(db, paths.tipHistory(ref.id))), { action: 'created', byUid: by.uid, byEmail: by.email, at: serverTimestamp(), after: { text, topic, status: 'draft' } });
  await batch.commit();
}

/** Approve, reject, edit or re-tag one or more tips; each change is written to the tip's history. */
export async function changeTips(
  by: Actor,
  tips: WithId<TipDoc>[],
  change: { status?: 'approved' | 'rejected' | 'draft'; text?: string; topic?: TipTopic },
): Promise<void> {
  const batch = writeBatch(db);
  for (const tip of tips) {
    const update: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (change.text !== undefined) update.text = change.text;
    if (change.topic) update.topic = change.topic;
    if (change.status) {
      update.status = change.status;
      if (change.status === 'approved') {
        update.approvedBy = by.uid;
        update.approvedAt = serverTimestamp();
      } else {
        update.approvedBy = deleteField();
        update.approvedAt = deleteField();
      }
    }
    const action = change.status === 'approved' ? 'approved' : change.status === 'rejected' ? 'rejected' : change.text !== undefined ? 'edited' : 'retagged';
    batch.update(doc(db, COLLECTIONS.tips, tip.id), update);
    batch.set(doc(collection(db, paths.tipHistory(tip.id))), {
      action,
      byUid: by.uid,
      byEmail: by.email,
      at: serverTimestamp(),
      before: { text: tip.text, topic: tip.topic, status: tip.status },
      after: { text: change.text ?? tip.text, topic: change.topic ?? tip.topic, status: change.status ?? tip.status },
    });
  }
  await batch.commit();
}
