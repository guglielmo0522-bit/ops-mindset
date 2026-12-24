import { collection, doc, onSnapshot, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { recordActivity } from '@/services/progress';
import { REPS } from '@/utils/game';
import { paths, type FocusPlanDoc, type LocalDate, type RefocusLogDoc, type SessionModeKey, type WithId } from '@/types';

/**
 * Focus and Refocus (PLAN.md feature E): the plan at athletes/{id}/focus/plan and the usage log in refocusLogs.
 * Reads come from the device's copy, so the reset works with no signal.
 */
export function watchFocusPlan(athleteId: string, onChange: (plan: FocusPlanDoc | null) => void) {
  return onSnapshot(
    doc(db, paths.focusPlan(athleteId)),
    (snap) => onChange(snap.exists() ? (snap.data(LOCAL_TIMES) as FocusPlanDoc) : null),
    () => onChange(null),
  );
}

export function saveFocusPlan(
  athleteId: string,
  plan: Omit<FocusPlanDoc, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
): void {
  setDoc(
    doc(db, paths.focusPlan(athleteId)),
    { ...plan, updatedAt: serverTimestamp(), ...(isNew ? { createdAt: serverTimestamp() } : {}) },
    { merge: true },
  ).catch(() => undefined);
}

export function watchRefocusLogs(athleteId: string, onChange: (logs: WithId<RefocusLogDoc>[]) => void) {
  return onSnapshot(
    collection(db, paths.athleteCollection(athleteId, 'refocusLogs')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as RefocusLogDoc) }))),
    () => onChange([]),
  );
}

export function logRefocus(athleteId: string, log: { date: LocalDate; used: boolean; worked?: boolean; mode?: SessionModeKey }): void {
  setDoc(doc(collection(db, paths.athleteCollection(athleteId, 'refocusLogs'))), {
    ...log,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  if (log.used) recordActivity(athleteId, { reps: REPS.reset });
}
