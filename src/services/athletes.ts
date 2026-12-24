import { addDoc, collection, doc, serverTimestamp, updateDoc } from '@react-native-firebase/firestore';

import { COMMITMENT_VERSION } from '@/content/commitment';
import { db } from '@/lib/firebase';
import { COLLECTIONS, paths, type AthleteDoc, type CompetitiveLevel, type UserDoc, type WithId } from '@/types';

export interface OnboardingInput {
  displayName: string;
  sport: string;
  position?: string;
  level?: CompetitiveLevel;
  /** The athlete's typed name on the Mental Game Commitment. */
  commitmentSignedName: string;
}

/** Profile and Commitment fields, tidied. Only fields the security rules allow; empty optionals are left out. */
export function onboardingFields(input: OnboardingInput) {
  const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
  const position = input.position ? tidy(input.position) : '';
  return {
    displayName: tidy(input.displayName),
    sport: tidy(input.sport),
    ...(position ? { position } : {}),
    ...(input.level ? { level: input.level } : {}),
    commitmentSignedName: tidy(input.commitmentSignedName),
    commitmentVersion: COMMITMENT_VERSION,
  };
}

/**
 * Saves onboarding in one write. Returns once the write is queued, not when the server confirms it:
 * Firestore applies it on the device straight away (the profile snapshot updates and the app moves on)
 * and syncs when there's a connection. A later rejection is reported through onSyncError.
 * - Existing profile (under-13s added by a parent, teens created at linking): updated.
 * - Adults signing up for themselves: their athlete profile is created here.
 */
export function completeOnboarding(
  uid: string,
  account: UserDoc,
  existing: WithId<AthleteDoc> | null,
  input: OnboardingInput,
  onSyncError: (e: Error) => void = () => undefined,
): void {
  const fields = onboardingFields(input);
  const stamps = { commitmentSignedAt: serverTimestamp(), onboardingCompletedAt: serverTimestamp(), updatedAt: serverTimestamp() };
  if (existing) {
    updateDoc(doc(db, paths.athlete(existing.id)), { ...fields, ...stamps }).catch(onSyncError);
    return;
  }
  if (account.accountType === 'parent' || !account.birthDate) throw new Error('No athlete profile to set up.');
  addDoc(collection(db, COLLECTIONS.athletes), {
    kind: account.accountType, // 'adult' or 'teen', matching validSelfAthlete() in firestore.rules
    ownerUid: uid,
    birthDate: account.birthDate,
    ...fields,
    ...stamps,
    createdAt: serverTimestamp(),
  }).catch(onSyncError);
}
