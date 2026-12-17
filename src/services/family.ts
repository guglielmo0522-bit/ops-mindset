import { collection, doc, onSnapshot, query, where } from '@react-native-firebase/firestore';
import { httpsCallable } from '@react-native-firebase/functions';

import { CONSENT } from '@/constants/policy';
import { db, functions, LOCAL_TIMES } from '@/lib/firebase';
import {
  CALLABLES,
  COLLECTIONS,
  paths,
  type AddChildProfileRequest,
  type AddChildProfileResponse,
  type AthleteDoc,
  type ConsentDoc,
  type WithdrawChildConsentRequest,
  type WithdrawChildConsentResponse,
  type WithId,
} from '@/types';

export interface NewChild {
  displayName: string;
  birthDate: string;
  sport: string;
}

/** Creates an under-13 profile and records the parent's "email plus" consent (Cloud Function). */
export async function addChildProfile(child: NewChild): Promise<AddChildProfileResponse> {
  const call = httpsCallable<AddChildProfileRequest, AddChildProfileResponse>(functions, CALLABLES.addChildProfile);
  const { data } = await call({ ...child, noticeVersion: CONSENT.noticeVersion, agreed: true });
  return data;
}

/** Withdraws consent: the server deletes the child's profile and all of its data. */
export async function withdrawChildConsent(athleteId: string): Promise<void> {
  const call = httpsCallable<WithdrawChildConsentRequest, WithdrawChildConsentResponse>(
    functions,
    CALLABLES.withdrawChildConsent,
  );
  await call({ athleteId });
}

/** Athlete profiles this account owns (its own, and under-13 profiles for parents). Works offline. */
export function watchOwnedAthletes(
  uid: string,
  onChange: (athletes: WithId<AthleteDoc>[]) => void,
  onError: (e: Error) => void,
) {
  const q = query(collection(db, COLLECTIONS.athletes), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AthleteDoc) }));
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
      onChange(list);
    },
    onError,
  );
}

export function watchAthlete(athleteId: string, onChange: (athlete: WithId<AthleteDoc> | null) => void) {
  return onSnapshot(doc(db, paths.athlete(athleteId)), (snap) =>
    onChange(snap.exists() ? { id: snap.id, ...(snap.data(LOCAL_TIMES) as AthleteDoc) } : null),
  );
}

export function watchConsent(consentId: string, onChange: (consent: ConsentDoc | null) => void) {
  return onSnapshot(doc(db, COLLECTIONS.consents, consentId), (snap) =>
    onChange(snap.exists() ? (snap.data(LOCAL_TIMES) as ConsentDoc) : null),
  );
}

const SERVER_MESSAGE_CODES = ['invalid-argument', 'permission-denied', 'failed-precondition', 'resource-exhausted', 'not-found'];

/** The native SDKs report some dropped connections as 'internal' with the system's network message. */
function isNetworkError(message?: string): boolean {
  return !!message && /offline|network|internet|connection|timed out|could not connect/i.test(message);
}

/** Friendly message for a failed callable. Our own server messages are written for people, so show them. */
export function callableErrorMessage(e: unknown): string {
  const err = e as { code?: string; message?: string };
  const code = (err.code ?? '').replace(/^functions\//, '');
  if (SERVER_MESSAGE_CODES.includes(code) && err.message) return err.message;
  if (code === 'unavailable' || code === 'deadline-exceeded' || isNetworkError(err.message)) {
    return 'You need an internet connection for this. Try again when you’re back online.';
  }
  return 'Something went wrong. Please try again.';
}
