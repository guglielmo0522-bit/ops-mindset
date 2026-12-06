/**
 * End-to-end: the app's client SDK calls the consent functions running in the emulator,
 * with real security rules. Run with `npm run test:functions:emulator`.
 */
import { createUserWithEmailAndPassword, type Auth } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore';
import { httpsCallable, type Functions } from 'firebase/functions';

import { CONSENT } from '../../src/shared/policy.js';
import { adminList, createAccount, env, errorCode, host, projectId, signInVerified, useEmulators } from './helpers';

useEmulators();

let auth: Auth;
let db: Firestore;
let fns: Functions;
beforeEach(() => {
  ({ auth, db, fns } = env);
});

const child = {
  displayName: 'Mia',
  birthDate: '2016-04-10',
  sport: 'Soccer',
  noticeVersion: CONSENT.noticeVersion,
  agreed: true as const,
};

const addChild = () => httpsCallable<typeof child, { athleteId: string; consentId: string }>(fns, 'addChildProfile');
const withdraw = () => httpsCallable<{ athleteId: string }, { deleted: true }>(fns, 'withdrawChildConsent');

it('adds a child profile with consent, then withdraws consent and deletes everything', async () => {
  const parent = await signInVerified('parent@example.com');
  await createAccount(parent.uid, 'parent@example.com', 'parent');

  const { data } = await addChild()(child);

  // The parent can read the new profile and consent, and has full access to the child's training data.
  const athlete = await getDoc(doc(db, 'athletes', data.athleteId));
  expect(athlete.data()).toMatchObject({ kind: 'child', ownerUid: parent.uid, parentUid: parent.uid, displayName: 'Mia', consentId: data.consentId });
  const consent = await getDoc(doc(db, 'consents', data.consentId));
  expect(consent.data()).toMatchObject({ method: 'email_plus', followUpStatus: 'pending', parentEmail: 'parent@example.com' });
  await setDoc(doc(db, 'athletes', data.athleteId, 'bank', 'b1'), { category: 'strengths', text: 'Fast', createdAt: serverTimestamp() });

  // Confirmation email queued for the Trigger Email extension.
  let mail = await adminList('mail');
  expect(mail).toHaveLength(1);
  expect(mail[0].fields.to.stringValue).toBe('parent@example.com');

  await withdraw()({ athleteId: data.athleteId });

  expect((await getDoc(doc(db, 'consents', data.consentId))).data()).toMatchObject({ followUpStatus: 'cancelled' });
  expect(await adminList('athletes')).toHaveLength(0);
  expect(await adminList(`athletes/${data.athleteId}/bank`)).toHaveLength(0);
  mail = await adminList('mail');
  expect(mail.map((m) => m.fields.message.mapValue.fields.subject.stringValue)).toContain('Mia’s OPS Mindset profile was deleted');
});

it('refuses accounts that are not parents', async () => {
  const adult = await signInVerified('adult@example.com');
  await createAccount(adult.uid, 'adult@example.com', 'adult');
  expect(await errorCode(addChild()(child))).toBe('functions/permission-denied');
  expect(await adminList('athletes')).toHaveLength(0);
});

it('refuses parents whose email is not verified', async () => {
  const { user } = await createUserWithEmailAndPassword(auth, 'new@example.com', 'secret123');
  expect(await errorCode(addChild()(child))).toBe('functions/failed-precondition');
  expect(user.uid).toBeTruthy();
});

it('refuses athletes who are 13 or older', async () => {
  const parent = await signInVerified('parent@example.com');
  await createAccount(parent.uid, 'parent@example.com', 'parent');
  expect(await errorCode(addChild()({ ...child, birthDate: '2010-01-01' }))).toBe('functions/invalid-argument');
});

it('only lets the owning parent withdraw consent', async () => {
  const parent = await signInVerified('parent@example.com');
  await createAccount(parent.uid, 'parent@example.com', 'parent');
  const { data } = await addChild()(child);

  await signInVerified('stranger@example.com');
  expect(await errorCode(withdraw()({ athleteId: data.athleteId }))).toBe('functions/not-found');
  expect(await adminList('athletes')).toHaveLength(1);
});

it('deletes a parent account with its child profiles, training data and login', async () => {
  const parent = await signInVerified('parent@example.com');
  await createAccount(parent.uid, 'parent@example.com', 'parent');
  const { data } = await addChild()(child);
  await setDoc(doc(db, 'athletes', data.athleteId, 'goals', 'g1'), { goalText: 'Next play', createdAt: serverTimestamp() });

  const res = await httpsCallable<Record<string, never>, { deletedAthletes: number }>(fns, 'deleteAccount')({});
  expect(res.data.deletedAthletes).toBe(1);

  expect(await adminList('athletes')).toHaveLength(0);
  expect(await adminList(`athletes/${data.athleteId}/goals`)).toHaveLength(0);
  expect(await adminList('users')).toHaveLength(0);
  const [consent] = await adminList('consents');
  expect(consent.fields.followUpStatus.stringValue).toBe('cancelled');
  expect(consent.fields.revokedAt).toBeDefined();
  expect(consent.fields.parentEmail).toBeUndefined();

  // The login is gone.
  const users = await fetch(`http://${host}:9099/identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:query`, {
    method: 'POST',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: '{}',
  }).then((r) => r.json() as Promise<{ recordsCount?: string }>);
  expect(Number(users.recordsCount ?? 0)).toBe(0);
});

it('lets an unverified user delete their account', async () => {
  await createUserWithEmailAndPassword(auth, 'new@example.com', 'secret123');
  const res = await httpsCallable<Record<string, never>, { deletedAthletes: number }>(fns, 'deleteAccount')({});
  expect(res.data.deletedAthletes).toBe(0);
});
