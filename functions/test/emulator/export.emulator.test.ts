/**
 * End-to-end: exportData returns the caller's own data, a parent can export one child,
 * and nobody can export a profile they don't own (including a linked teen's).
 */
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

import { CONSENT } from '../../src/shared/policy.js';
import type { ExportDataResponse } from '../../src/shared/index.js';
import { adminList, callable, env, errorCode, signInVerified, signUp, useEmulators } from './helpers';

useEmulators();

const exportData = callable<{ athleteId?: string }, ExportDataResponse>('exportData');
const addChild = callable<Record<string, unknown>, { athleteId: string; consentId: string }>('addChildProfile');
const requestLink = callable<Record<string, string>, { linkId: string }>('requestTeenLink');
const approve = callable<{ linkId: string }, unknown>('approveTeenLink');

async function parentWithChild() {
  const parent = await signUp('parent@example.com', 'parent');
  const { athleteId, consentId } = await addChild({
    displayName: 'Mia',
    birthDate: '2016-04-10',
    sport: 'Soccer',
    noticeVersion: CONSENT.noticeVersion,
    agreed: true,
  });
  await setDoc(doc(env.db, 'athletes', athleteId, 'bank', 'b1'), {
    category: 'strengths',
    text: 'Fast',
    createdAt: serverTimestamp(),
  });
  return { parent, athleteId, consentId };
}

it('exports the whole account: account record, child profile, consent and training data', async () => {
  const { athleteId, consentId } = await parentWithChild();

  const { fileName, export: data } = await exportData({});

  expect(fileName).toMatch(/^ops-mindset-data-\d{4}-\d{2}-\d{2}\.json$/);
  expect(data).toMatchObject({ format: 'ops-mindset-export', version: 1, scope: 'account' });
  expect(data.account).toMatchObject({ email: 'parent@example.com', accountType: 'parent' });
  expect(data.account!.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(data.athletes).toHaveLength(1);
  const [mia] = data.athletes;
  expect(mia).toMatchObject({ id: athleteId, profile: { displayName: 'Mia', kind: 'child', consentId } });
  expect(mia.consent).toMatchObject({ method: 'email_plus', parentEmail: 'parent@example.com' });
  expect(mia.data.bank).toEqual([expect.objectContaining({ id: 'b1', text: 'Fast' })]);
  expect(data.pastConsents).toEqual([]);
});

it('exports one child profile for its parent, and refuses anyone else', async () => {
  const { athleteId } = await parentWithChild();

  const { fileName, export: data } = await exportData({ athleteId });
  expect(fileName).toMatch(/^ops-mindset-mia-/);
  expect(data.scope).toBe('athlete');
  expect(data.account).toBeUndefined();
  expect(data.athletes.map((a) => a.id)).toEqual([athleteId]);

  await signOut(env.auth);
  await signUp('stranger@example.com', 'adult');
  expect(await errorCode(exportData({ athleteId }))).toBe('functions/not-found');
  expect(await errorCode(exportData({ athleteId: 'does-not-exist' }))).toBe('functions/not-found');
  expect(await errorCode(exportData({ athleteId: 'a/b' }))).toBe('functions/invalid-argument');
});

it('keeps a linked teen’s data out of the parent’s export, and gives the teen their own', async () => {
  const teen = await signUp('sam@example.com', 'teen');
  const { linkId } = await requestLink({ displayName: 'Sam', sport: 'Tennis', parentEmail: 'mom@example.com' });
  await signOut(env.auth);
  await signUp('mom@example.com', 'parent');
  await approve({ linkId });

  const teenAthleteId = (await adminList('athletes'))[0].name.split('/').pop()!;
  const mom = await exportData({});
  expect(mom.export.athletes).toEqual([]);
  expect(mom.export.teenLinks).toEqual([expect.objectContaining({ id: linkId, status: 'approved' })]);
  expect(await errorCode(exportData({ athleteId: teenAthleteId }))).toBe('functions/not-found');

  await signOut(env.auth);
  const again = await signInVerified('sam@example.com');
  expect(again.uid).toBe(teen.uid);
  const sam = await exportData({});
  expect(sam.export.account).toMatchObject({ accountType: 'teen', linkStatus: 'approved' });
  expect(sam.export.athletes.map((a) => a.id)).toEqual([teenAthleteId]);
  expect(sam.export.teenLinks).toEqual([expect.objectContaining({ id: linkId })]);
});

it('requires sign-in', async () => {
  expect(await errorCode(exportData({}))).toBe('functions/unauthenticated');
});
