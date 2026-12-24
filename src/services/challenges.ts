import { arrayUnion, collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';

import type { Challenge } from '@/content/challenges';
import { db, LOCAL_TIMES } from '@/lib/firebase';
import { recordActivity } from '@/services/progress';
import { paths, type ChallengeCheckIn, type ChallengeChapter, type ChallengeDoc, type LocalDate, type WithId } from '@/types';
import { CHALLENGE_RULES, finishesChallenge } from '@/utils/challenges';
import { REPS } from '@/utils/game';

/** Commitment Challenges (PLAN.md feature H): athletes/{id}/challenges/{challengeId}, one document per challenge. */
const challengesOf = (athleteId: string) => collection(db, paths.athleteCollection(athleteId, 'challenges'));

export function watchChallenges(athleteId: string, onChange: (docs: WithId<ChallengeDoc>[]) => void) {
  return onSnapshot(
    challengesOf(athleteId),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as ChallengeDoc) }))),
    () => onChange([]),
  );
}

/** Starts (or restarts) a challenge today. */
export function startChallenge(athleteId: string, challenge: Challenge, today: LocalDate) {
  setDoc(doc(challengesOf(athleteId), challenge.id), {
    chapter: challenge.chapter as ChallengeChapter,
    startedOn: today,
    checkIns: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(() => undefined);
  recordActivity(athleteId);
}

/** Today's check-in. Finishing the week stores whether the badge was earned. Returns whether it finished. */
export function checkInChallenge(athleteId: string, current: WithId<ChallengeDoc>, checkIn: ChallengeCheckIn, today: LocalDate): { finished: boolean; badge: boolean } {
  const finished = finishesChallenge(current, today);
  const badge = finished && current.checkIns.length + 1 >= CHALLENGE_RULES.badgeCheckIns;
  updateDoc(doc(challengesOf(athleteId), current.id), {
    checkIns: arrayUnion(checkIn),
    updatedAt: serverTimestamp(),
    ...(finished ? { completedAt: serverTimestamp(), badge } : {}),
  }).catch(() => undefined);
  recordActivity(athleteId, { reps: REPS.challengeDay + (badge ? REPS.challengeDone : 0), challengesCompleted: badge ? 1 : 0 });
  return { finished, badge };
}
