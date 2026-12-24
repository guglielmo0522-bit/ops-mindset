import { arrayUnion, doc, increment, onSnapshot, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { paths, type MindsetCheck, type ProgressSummary } from '@/types';
import { toLocalDate } from '@/utils/dates';

/**
 * Progress summary (PLAN.md feature L): athletes/{id}/summary/progress. Every training action marks today active
 * and bumps its counters with merge writes, so it works offline and never needs a read first. The streak is worked
 * out from activeDates when shown.
 */
export type ProgressCounter =
  | 'sessionsCompleted'
  | 'goalsCreated'
  | 'goalsWorkedOn'
  | 'reflectionsCompleted'
  | 'tweaksTurnedIntoGoals'
  | 'mindsetChecks'
  | 'mindsetCorrect'
  | 'challengesCompleted'
  | 'reps';

export function recordActivity(athleteId: string, counters: Partial<Record<ProgressCounter, number>> = {}): void {
  const today = toLocalDate();
  const bumps = Object.fromEntries(Object.entries(counters).filter(([, n]) => n).map(([k, n]) => [k, increment(n as number)]));
  setDoc(
    doc(db, paths.progressSummary(athleteId)),
    { activeDates: arrayUnion(today), lastActiveDate: today, ...bumps, updatedAt: serverTimestamp() },
    { merge: true },
  ).catch(() => undefined);
}

/** Counter bumps for a mindset check: "yes" counts as the right mindset. */
export function mindsetCounters(check: MindsetCheck | undefined): Partial<Record<ProgressCounter, number>> {
  if (!check) return {};
  return { mindsetChecks: 1, mindsetCorrect: check.usedRightMindset === 'yes' ? 1 : 0 };
}

export function watchProgress(athleteId: string, onChange: (summary: ProgressSummary | null) => void) {
  return onSnapshot(
    doc(db, paths.progressSummary(athleteId)),
    (snap) => onChange(snap.exists() ? (snap.data(LOCAL_TIMES) as ProgressSummary) : null),
    () => onChange(null),
  );
}
