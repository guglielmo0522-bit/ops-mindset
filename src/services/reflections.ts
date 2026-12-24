import { collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { mindsetCounters, recordActivity } from '@/services/progress';
import { paths, type LocalDate, type MindsetCheck, type ReflectionDoc, type ReflectionItem, type WithId } from '@/types';
import { REPS } from '@/utils/game';
import { sortReflections } from '@/utils/reflections';

/** Keeps & Tweaks (PLAN.md feature G): athletes/{id}/reflections. Writes apply on the device and sync later. */
const reflectionsOf = (athleteId: string) => collection(db, paths.athleteCollection(athleteId, 'reflections'));

export function watchReflections(athleteId: string, onChange: (list: WithId<ReflectionDoc>[]) => void) {
  return onSnapshot(
    reflectionsOf(athleteId),
    (snap) => onChange(sortReflections(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as ReflectionDoc) })))),
    () => onChange([]),
  );
}

/** Starts a reflection for a game, with or without the quick emotions check-in. Returns its id straight away. */
export function startReflection(
  athleteId: string,
  gameDate: LocalDate,
  checkIn?: { emotions: string[]; note?: string },
): string {
  const ref = doc(reflectionsOf(athleteId));
  setDoc(ref, {
    gameDate,
    keeps: [],
    tweaks: [],
    ...(checkIn ? { quickCheckIn: { ...checkIn, at: serverTimestamp() } } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  recordActivity(athleteId, { reps: REPS.checkIn });
  return ref.id;
}

export function saveKeepsAndTweaks(
  athleteId: string,
  id: string,
  keeps: ReflectionItem[],
  tweaks: ReflectionItem[],
  extra: { mindsetCheck?: MindsetCheck; refocus?: { used: boolean; worked?: boolean } } = {},
) {
  updateDoc(doc(reflectionsOf(athleteId), id), {
    keeps,
    tweaks,
    ...extra,
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  recordActivity(athleteId, { reflectionsCompleted: 1, reps: REPS.reflection, ...mindsetCounters(extra.mindsetCheck) });
}

export function saveFollowUp(athleteId: string, id: string, followUp: { workedOnGoals: boolean; progress?: string; stillToImprove?: string }) {
  updateDoc(doc(reflectionsOf(athleteId), id), {
    followUp: { ...followUp, at: serverTimestamp() },
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  recordActivity(athleteId, { reps: REPS.followUp });
}
