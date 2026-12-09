/**
 * End-to-end: the configured owner claims the owner role, then gives and removes admin access.
 * The emulator uses the default OWNER_EMAIL (Alex's address).
 */
import { signOut } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';

import { adminList, callable, env, errorCode, signInVerified, signUp, useEmulators } from './helpers';

useEmulators();

const OWNER = 'alex@optimalperformancesolutions.com';
const claimOwner = callable<Record<string, never>, { role: 'owner' }>('claimOwnerRole');
const setAdmin = callable<{ email: string; grant: boolean }, { uid: string; role: 'admin' | null }>('setAdminRole');

async function roleOf() {
  const token = await env.auth.currentUser!.getIdTokenResult(true);
  return token.claims.role ?? null;
}

it('lets only the configured owner claim the owner role', async () => {
  await signUp('someone@example.com', 'adult');
  expect(await errorCode(claimOwner({}))).toBe('functions/permission-denied');
  expect(await roleOf()).toBeNull();

  await signOut(env.auth);
  await signUp(OWNER, 'adult');
  expect(await claimOwner({})).toEqual({ role: 'owner' });
  expect(await roleOf()).toBe('owner');
  expect(await claimOwner({})).toEqual({ role: 'owner' }); // Safe to repeat

  const admins = await getDocs(collection(env.db, 'admins'));
  expect(admins.docs.map((d) => d.data())).toEqual([expect.objectContaining({ email: OWNER, role: 'owner' })]);
  const log = await getDocs(collection(env.db, 'adminAuditLog'));
  expect(log.docs.map((d) => d.get('action'))).toEqual(['owner_claimed']);
});

it('lets the owner give and remove admin access, and nobody else', async () => {
  const coach = await signUp('coach@example.com', 'adult');
  expect(await errorCode(setAdmin({ email: 'coach@example.com', grant: true }))).toBe('functions/permission-denied');

  await signOut(env.auth);
  await signUp(OWNER, 'adult');
  await claimOwner({});
  await roleOf(); // Refresh the token so it carries the owner claim

  expect(await setAdmin({ email: ' Coach@Example.com', grant: true })).toEqual({ uid: coach.uid, role: 'admin' });
  expect((await adminList('admins')).map((d) => d.fields.role.stringValue).sort()).toEqual(['admin', 'owner']);
  expect(await errorCode(setAdmin({ email: 'nobody@example.com', grant: true }))).toBe('functions/not-found');
  expect(await errorCode(setAdmin({ email: OWNER, grant: false }))).toBe('functions/failed-precondition');

  // The new admin has the claim, but can't manage admins.
  await signOut(env.auth);
  await signInVerified('coach@example.com');
  expect(await roleOf()).toBe('admin');
  expect(await errorCode(setAdmin({ email: 'other@example.com', grant: true }))).toBe('functions/permission-denied');

  await signOut(env.auth);
  await signInVerified(OWNER);
  await roleOf();
  expect(await setAdmin({ email: 'coach@example.com', grant: false })).toEqual({ uid: coach.uid, role: null });
  expect((await adminList('admins')).map((d) => d.fields.role.stringValue)).toEqual(['owner']);
  const actions = (await adminList('adminAuditLog')).map((d) => d.fields.action.stringValue).sort();
  expect(actions).toEqual(['admin_granted', 'admin_revoked', 'owner_claimed']);
});
