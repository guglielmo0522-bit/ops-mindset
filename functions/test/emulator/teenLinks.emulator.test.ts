/**
 * End-to-end: teen requests a parent link, the parent approves (by request or by code) or declines,
 * and security rules then give the teen training access and the parent progress-only access.
 */
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

import { adminList, callable, env, errorCode, signInVerified, signUp, useEmulators } from './helpers';

useEmulators();

const request = callable<{ displayName: string; sport: string; parentEmail: string }, { linkId: string }>('requestTeenLink');
const approve = callable<{ linkId: string } | { code: string }, { teenAthleteId: string; teenDisplayName: string }>(
  'approveTeenLink',
);
const decline = callable<{ linkId: string }, { declined: true }>('declineTeenLink');

/** The invite code only exists in the queued email. */
async function inviteCodeFromMail(): Promise<string> {
  const mail = await adminList('mail');
  const text: string = mail[mail.length - 1].fields.message.mapValue.fields.text.stringValue;
  return text.match(/type: ([A-Z0-9]{4}-[A-Z0-9]{4})/)![1];
}

async function teenRequests(parentEmail = 'mom@example.com') {
  const teen = await signUp('sam@example.com', 'teen');
  const { linkId } = await request({ displayName: 'Sam', sport: 'Tennis', parentEmail });
  return { teen, linkId };
}

it('lets a parent approve a request sent to their email, unlocking the teen with progress-only access', async () => {
  const { teen, linkId } = await teenRequests();

  // The teen's athlete profile exists but training data is locked until approval.
  const [athlete] = await adminList('athletes');
  const athleteId = athlete.name.split('/').pop()!;
  await expect(setDoc(doc(env.db, 'athletes', athleteId, 'bank', 'b1'), { text: 'Fast' })).rejects.toThrow();
  expect((await adminList('mail'))[0].fields.to.stringValue).toBe('mom@example.com');

  await signOut(env.auth);
  const mom = await signUp('mom@example.com', 'parent');
  // The parent sees the pending request addressed to their email.
  const pending = await getDocs(
    query(collection(env.db, 'teenLinks'), where('parentEmail', '==', 'mom@example.com'), where('status', '==', 'pending')),
  );
  expect(pending.docs.map((d) => d.id)).toEqual([linkId]);

  expect(await approve({ linkId })).toEqual({ teenAthleteId: athleteId, teenDisplayName: 'Sam' });

  // Parent: profile and progress summary only, never training data.
  expect((await getDoc(doc(env.db, 'athletes', athleteId))).data()).toMatchObject({ parentUid: mom.uid });
  await expect(getDocs(collection(env.db, 'athletes', athleteId, 'bank'))).rejects.toThrow();

  // Teen: now unlocked.
  await signOut(env.auth);
  await signInVerified('sam@example.com');
  expect((await getDoc(doc(env.db, 'users', teen.uid))).data()).toMatchObject({ linkStatus: 'approved', linkedParentUid: mom.uid });
  await setDoc(doc(env.db, 'athletes', athleteId, 'bank', 'b1'), { text: 'Fast', createdAt: serverTimestamp() });
  expect(await adminList('teenLinkCodes')).toHaveLength(0);
});

it('lets a parent with a different email approve using the emailed code', async () => {
  await teenRequests('mom.work@example.com');
  const code = await inviteCodeFromMail();

  await signOut(env.auth);
  await signUp('mom.personal@example.com', 'parent');
  expect(await errorCode(approve({ code: 'ZZZZ-ZZZZ' }))).toBe('functions/not-found');
  const result = await approve({ code: code.toLowerCase() });
  expect(result.teenDisplayName).toBe('Sam');
  // Single use.
  expect(await errorCode(approve({ code }))).toBe('functions/not-found');
});

it('only lets the invited parent see or approve a request by ID', async () => {
  const { linkId } = await teenRequests();
  await signOut(env.auth);
  await signUp('stranger@example.com', 'parent');
  expect(await errorCode(approve({ linkId }))).toBe('functions/not-found');
  await expect(getDoc(doc(env.db, 'teenLinks', linkId))).rejects.toThrow();
});

it('requires a parent account to approve', async () => {
  const { linkId } = await teenRequests('adult@example.com');
  await signOut(env.auth);
  await signUp('adult@example.com', 'adult');
  expect(await errorCode(approve({ linkId }))).toBe('functions/permission-denied');
});

it('lets the parent decline, and keeps only one live invite per teen', async () => {
  const { linkId: first } = await teenRequests('mom@example.com');
  const { linkId: second } = await request({ displayName: 'Sam', sport: 'Tennis', parentEmail: 'mom@example.com' });
  const statuses = Object.fromEntries((await adminList('teenLinks')).map((d) => [d.name.split('/').pop(), d.fields.status.stringValue]));
  expect(statuses).toEqual({ [first]: 'expired', [second]: 'pending' });
  expect(await adminList('athletes')).toHaveLength(1); // The profile is reused

  await signOut(env.auth);
  await signUp('mom@example.com', 'parent');
  expect(await errorCode(approve({ linkId: first }))).toBe('functions/failed-precondition');
  await decline({ linkId: second });
  expect(await errorCode(approve({ linkId: second }))).toBe('functions/failed-precondition');
});

it('refuses the teen’s own email, non-teen accounts and too many invites', async () => {
  await signUp('sam@example.com', 'teen');
  expect(await errorCode(request({ displayName: 'Sam', sport: 'Tennis', parentEmail: 'sam@example.com' }))).toBe(
    'functions/invalid-argument',
  );
  for (let i = 0; i < 5; i++) await request({ displayName: 'Sam', sport: 'Tennis', parentEmail: 'mom@example.com' });
  expect(await errorCode(request({ displayName: 'Sam', sport: 'Tennis', parentEmail: 'mom@example.com' }))).toBe(
    'functions/resource-exhausted',
  );

  await signOut(env.auth);
  await signUp('dad@example.com', 'parent');
  expect(await errorCode(request({ displayName: 'Dad', sport: 'Golf', parentEmail: 'x@example.com' }))).toBe(
    'functions/permission-denied',
  );
});
