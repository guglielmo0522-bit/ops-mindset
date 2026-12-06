import type { User } from '@react-native-firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { httpsCallable } from '@react-native-firebase/functions';

import type { AgeBand } from '@/constants/policy';
import { db, functions } from '@/lib/firebase';
import { signOut } from '@/services/auth';
import {
  CALLABLES,
  paths,
  type AccountType,
  type DeleteAccountRequest,
  type DeleteAccountResponse,
  type UserDoc,
} from '@/types';

export interface AccountChoice {
  birthDate: string;
  band: AgeBand;
  role: 'athlete' | 'parent';
  /** The unticked "news and offers" checkbox on the sign-up screen. */
  marketingOptIn?: boolean;
}

/** Teens are always teen accounts; adults choose athlete or parent. Under-13s never get an account. */
export function accountTypeFor(choice: AccountChoice): AccountType {
  if (choice.band === 'child') throw new Error('Under-13 athletes are added by a parent.');
  if (choice.band === 'teen') return 'teen';
  return choice.role === 'parent' ? 'parent' : 'adult';
}

/** Fields for users/{uid}, minus timestamps. Matches the validNewUser() security rule. */
export function newUserFields(email: string, choice: AccountChoice) {
  const accountType = accountTypeFor(choice);
  return {
    email,
    accountType,
    // Parents' own date of birth is not kept unless they add an athlete profile for themselves.
    ...(accountType === 'parent' ? {} : { birthDate: choice.birthDate }),
    linkStatus: accountType === 'teen' ? ('pending' as const) : ('none' as const),
  };
}

export async function createAccount(user: User, choice: AccountChoice): Promise<void> {
  await setDoc(doc(db, paths.user(user.uid)), {
    ...newUserFields(user.email ?? '', choice),
    marketingOptIn: { optedIn: choice.marketingOptIn === true, at: serverTimestamp(), source: 'signup' },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Watches users/{uid}. Reports `null` only when the server confirms there is no account,
 * so a cold offline cache never sends an existing user to setup.
 */
export function watchAccount(uid: string, onChange: (account: UserDoc | null) => void, onError: (e: Error) => void) {
  return onSnapshot(
    doc(db, paths.user(uid)),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.exists()) onChange(snap.data() as UserDoc);
      else if (!snap.metadata.fromCache) onChange(null);
    },
    onError,
  );
}

/** Deletes the login and all data (server side), then signs out on this device. Needs a connection. */
export async function deleteAccount(): Promise<void> {
  const call = httpsCallable<DeleteAccountRequest, DeleteAccountResponse>(functions, CALLABLES.deleteAccount);
  await call({});
  await signOut().catch(() => undefined); // The login is already gone; just clear local state.
}

/** Settings switch for OPS news and offers. Works offline; syncs when back online. */
export async function setMarketingOptIn(uid: string, optedIn: boolean): Promise<void> {
  await updateDoc(doc(db, paths.user(uid)), {
    marketingOptIn: { optedIn, at: serverTimestamp(), source: 'settings' },
    updatedAt: serverTimestamp(),
  });
}
