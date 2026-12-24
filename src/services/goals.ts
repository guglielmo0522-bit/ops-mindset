import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { recordActivity } from '@/services/progress';
import { paths, type GoalDoc, type GoalStatus, type LocalDate, type WithId } from '@/types';
import { REPS } from '@/utils/game';
import { sortGoals } from '@/utils/goals';

/**
 * Performance Goals (PLAN.md feature C): athletes/{id}/goals. Works offline: writes apply on the device straight
 * away and sync later, so the UI never waits on them.
 */
const goalsOf = (athleteId: string) => collection(db, paths.athleteCollection(athleteId, 'goals'));

export function watchGoals(athleteId: string, onChange: (goals: WithId<GoalDoc>[]) => void) {
  return onSnapshot(
    goalsOf(athleteId),
    (snap) => onChange(sortGoals(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as GoalDoc) })))),
    () => onChange([]),
  );
}

export interface NewGoal {
  goalText: string;
  outcomeExpectation?: string;
  fromReflectionId?: string;
  fromTweakIndex?: number;
}

/** Returns the new goal's id straight away (offline-safe). */
export function createGoal(athleteId: string, goal: NewGoal, onSyncError: (e: Error) => void = () => undefined): string {
  const ref = doc(goalsOf(athleteId));
  setDoc(ref, {
    ...goal,
    actions: [],
    status: 'active' satisfies GoalStatus,
    workedOnDates: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(onSyncError);
  recordActivity(athleteId, {
    goalsCreated: 1,
    tweaksTurnedIntoGoals: goal.fromReflectionId ? 1 : 0,
    reps: goal.fromReflectionId ? REPS.tweakToGoal : REPS.goalCreated,
  });
  return ref.id;
}

export function setWorkedOn(athleteId: string, goalId: string, date: LocalDate, worked: boolean) {
  updateDoc(doc(goalsOf(athleteId), goalId), {
    workedOnDates: worked ? arrayUnion(date) : arrayRemove(date),
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  if (worked) recordActivity(athleteId, { goalsWorkedOn: 1, reps: REPS.goalWorkedOn });
}

export function setGoalStatus(athleteId: string, goalId: string, status: GoalStatus) {
  updateDoc(doc(goalsOf(athleteId), goalId), { status, updatedAt: serverTimestamp() }).catch(() => undefined);
}

export function deleteGoal(athleteId: string, goalId: string) {
  deleteDoc(doc(goalsOf(athleteId), goalId)).catch(() => undefined);
}
