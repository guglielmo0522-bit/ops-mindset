import { collection, doc, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';

import { db } from '@/lib/firebase';
import { mindsetCounters, recordActivity } from '@/services/progress';
import { REPS } from '@/utils/game';
import { paths, type LocalDate, type MindsetCheck, type SessionModeKey } from '@/types';

/** Practice and Game sessions (PLAN.md feature B): athletes/{id}/sessions. Saved when the athlete finishes.
 * Game sessions carry no mindset check: it is asked in the next-day reflection. */
export function saveSession(
  athleteId: string,
  session: { mode: SessionModeKey; date: LocalDate; goalIds: string[]; mindsetCheck?: MindsetCheck; refocus?: { used: boolean; worked?: boolean } },
  onSyncError: (e: Error) => void = () => undefined,
): void {
  setDoc(doc(collection(db, paths.athleteCollection(athleteId, 'sessions'))), {
    ...session,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(onSyncError);
  recordActivity(athleteId, { sessionsCompleted: 1, reps: REPS.session, ...mindsetCounters(session.mindsetCheck) });
}

/** The athlete's own reminder for each mode, kept on the athlete profile. */
export function saveModeReminder(athleteId: string, mode: SessionModeKey, text: string): void {
  const field = mode === 'practice' ? 'practiceReminderText' : 'gameReminderText';
  updateDoc(doc(db, paths.athlete(athleteId)), { [field]: text, updatedAt: serverTimestamp() }).catch(() => undefined);
}
