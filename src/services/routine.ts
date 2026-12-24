import { doc, onSnapshot, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { recordActivity } from '@/services/progress';
import { paths, type RoutineDoc } from '@/types';
import { REPS } from '@/utils/game';

/**
 * Pre-game mental routine (PLAN.md feature F): one routine per athlete at athletes/{id}/routines/main.
 * Works offline, like the rest of the training data.
 */
const routineRef = (athleteId: string) => doc(db, paths.athleteCollection(athleteId, 'routines'), 'main');

export function watchRoutine(athleteId: string, onChange: (routine: RoutineDoc | null) => void) {
  return onSnapshot(
    routineRef(athleteId),
    (snap) => onChange(snap.exists() ? (snap.data(LOCAL_TIMES) as RoutineDoc) : null),
    () => onChange(null),
  );
}

export function saveRoutine(athleteId: string, routine: Pick<RoutineDoc, 'name' | 'phases' | 'thoughts' | 'phaseNotes'>, isNew: boolean) {
  setDoc(routineRef(athleteId), { ...routine, updatedAt: serverTimestamp(), ...(isNew ? { createdAt: serverTimestamp() } : {}) }, { merge: true }).catch(
    () => undefined,
  );
}

export function markRoutineRun(athleteId: string) {
  setDoc(routineRef(athleteId), { lastRunAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true }).catch(() => undefined);
  recordActivity(athleteId, { reps: REPS.warmUp });
}
