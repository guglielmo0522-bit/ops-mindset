import { collection, onSnapshot, query, where } from '@react-native-firebase/firestore';
import { httpsCallable } from '@react-native-firebase/functions';

import { db, functions, LOCAL_TIMES } from '@/lib/firebase';
import {
  CALLABLES,
  COLLECTIONS,
  type ApproveTeenLinkRequest,
  type ApproveTeenLinkResponse,
  type AthleteDoc,
  type DeclineTeenLinkRequest,
  type DeclineTeenLinkResponse,
  type RequestTeenLinkRequest,
  type RequestTeenLinkResponse,
  type TeenLinkDoc,
  type WithId,
} from '@/types';
import { normalizeEmail } from '@/utils/validation';

// ---------- Teen side ----------

export async function requestTeenLink(req: RequestTeenLinkRequest): Promise<string> {
  const call = httpsCallable<RequestTeenLinkRequest, RequestTeenLinkResponse>(functions, CALLABLES.requestTeenLink);
  const { data } = await call({ ...req, parentEmail: normalizeEmail(req.parentEmail) });
  return data.linkId;
}

/** The teen's most recent invite, or null if they haven't sent one. A pending invite past its expiry reads as 'expired'. */
export function watchMyLatestTeenLink(uid: string, onChange: (link: WithId<TeenLinkDoc> | null) => void) {
  const q = query(collection(db, COLLECTIONS.teenLinks), where('teenUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const links = snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as TeenLinkDoc) }));
      links.sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity));
      const latest = links[0] ?? null;
      const lapsed = latest?.status === 'pending' && latest.expiresAt && latest.expiresAt.toDate().getTime() <= Date.now();
      onChange(lapsed ? { ...latest, status: 'expired' } : latest);
    },
    () => onChange(null),
  );
}

// ---------- Parent side ----------

export async function approveTeenLink(req: ApproveTeenLinkRequest): Promise<ApproveTeenLinkResponse> {
  const call = httpsCallable<ApproveTeenLinkRequest, ApproveTeenLinkResponse>(functions, CALLABLES.approveTeenLink);
  const { data } = await call(req);
  return data;
}

export async function declineTeenLink(linkId: string): Promise<void> {
  const call = httpsCallable<DeclineTeenLinkRequest, DeclineTeenLinkResponse>(functions, CALLABLES.declineTeenLink);
  await call({ linkId });
}

/** Pending requests addressed to this parent's email, still within their expiry. */
export function watchTeenRequests(email: string, onChange: (links: WithId<TeenLinkDoc>[]) => void) {
  const q = query(
    collection(db, COLLECTIONS.teenLinks),
    where('parentEmail', '==', normalizeEmail(email)),
    where('status', '==', 'pending'),
  );
  return onSnapshot(
    q,
    (snap) => {
      const now = Date.now();
      onChange(
        snap.docs
          .map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as TeenLinkDoc) }))
          .filter((l) => !l.expiresAt || l.expiresAt.toDate().getTime() > now),
      );
    },
    () => onChange([]),
  );
}

/** Teens linked to this parent (progress-only access). */
export function watchLinkedTeens(uid: string, onChange: (teens: WithId<AthleteDoc>[]) => void) {
  const q = query(collection(db, COLLECTIONS.athletes), where('parentUid', '==', uid), where('kind', '==', 'teen'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AthleteDoc) }))),
    () => onChange([]),
  );
}
