import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { recordActivity } from '@/services/progress';
import { paths, type BankCategory, type BankEntryDoc, type DrainerDoc, type WithId } from '@/types';
import { sortEntries } from '@/utils/bank';
import { REPS } from '@/utils/game';

/**
 * Confidence Bank and Drainers (PLAN.md feature D): athletes/{id}/bank and athletes/{id}/drainers.
 * Everything works offline, so "Make a Withdrawal" is there in a locker room with no signal.
 */
const bankOf = (athleteId: string) => collection(db, paths.athleteCollection(athleteId, 'bank'));
const drainersOf = (athleteId: string) => collection(db, paths.athleteCollection(athleteId, 'drainers'));

export function watchBank(athleteId: string, onChange: (entries: WithId<BankEntryDoc>[]) => void) {
  return onSnapshot(
    bankOf(athleteId),
    (snap) => onChange(sortEntries(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as BankEntryDoc) })))),
    () => onChange([]),
  );
}

/** Returns the new entry's id straight away, so a drainer can be paired with it before it syncs. */
export function addBankEntry(athleteId: string, category: BankCategory, text: string): string {
  const ref = doc(bankOf(athleteId));
  setDoc(ref, { category, text, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }).catch(() => undefined);
  recordActivity(athleteId, { reps: REPS.deposit });
  return ref.id;
}

export function updateBankEntry(athleteId: string, id: string, text: string) {
  setDoc(doc(bankOf(athleteId), id), { text, updatedAt: serverTimestamp() }, { merge: true }).catch(() => undefined);
}

export function deleteBankEntry(athleteId: string, id: string) {
  deleteDoc(doc(bankOf(athleteId), id)).catch(() => undefined);
}

export function watchDrainers(athleteId: string, onChange: (drainers: WithId<DrainerDoc>[]) => void) {
  return onSnapshot(
    drainersOf(athleteId),
    (snap) => onChange(sortEntries(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as DrainerDoc) })))),
    () => onChange([]),
  );
}

/** Creates a drainer (no id) or updates one. */
export function saveDrainer(athleteId: string, id: string | null, text: string, pairedBankIds: string[]) {
  const ref = id ? doc(drainersOf(athleteId), id) : doc(drainersOf(athleteId));
  setDoc(
    ref,
    { text, pairedBankIds, updatedAt: serverTimestamp(), ...(id ? {} : { createdAt: serverTimestamp() }) },
    { merge: true },
  ).catch(() => undefined);
}

export function deleteDrainer(athleteId: string, id: string) {
  deleteDoc(doc(drainersOf(athleteId), id)).catch(() => undefined);
}
