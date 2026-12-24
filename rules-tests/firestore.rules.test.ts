import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

let env: RulesTestEnvironment;

const now = Timestamp.fromDate(new Date('2026-12-01T12:00:00Z'));

type Claims = { email?: string; email_verified?: boolean; role?: string; provider?: 'password' | 'apple.com' | 'google.com' };
function as(uid: string, c: Claims = {}) {
  return env
    .authenticatedContext(uid, {
      email: c.email ?? `${uid}@example.com`,
      email_verified: c.email_verified ?? true,
      ...(c.role ? { role: c.role } : {}),
      firebase: { sign_in_provider: c.provider ?? 'password' },
    })
    .firestore();
}

async function seed(path: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), path), data);
  });
}

const user = (accountType: string, extra: Record<string, unknown> = {}) => ({
  email: 'x@example.com',
  accountType,
  linkStatus: 'none', // Teen parent approval is off (PLAN.md decision 16)
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

const selfAthlete = (ownerUid: string, kind: string, birthDate: string, extra: Record<string, unknown> = {}) => ({
  kind,
  ownerUid,
  displayName: 'Sam',
  birthDate,
  sport: 'Soccer',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-ops-mindset',
    firestore: { rules: readFileSync(resolve(__dirname, '../firestore.rules'), 'utf8') },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
});

// ---------------------------------------------------------------------------
describe('users', () => {
  it('lets a person create their own adult, parent or teen account', async () => {
    await assertSucceeds(setDoc(doc(as('adult1'), 'users/adult1'), user('adult', { birthDate: '1990-04-02' })));
    await assertSucceeds(setDoc(doc(as('parent1'), 'users/parent1'), user('parent')));
    await assertSucceeds(setDoc(doc(as('teen1'), 'users/teen1'), user('teen', { birthDate: '2011-06-01' })));
  });

  it('blocks a teen from marking themselves as approved', async () => {
    await assertFails(
      setDoc(doc(as('teen1'), 'users/teen1'), user('teen', { birthDate: '2011-06-01', linkStatus: 'approved' })),
    );
  });

  it('starts teens unlocked while parent approval is off', async () => {
    await assertFails(setDoc(doc(as('teen1'), 'users/teen1'), user('teen', { birthDate: '2011-06-01', linkStatus: 'pending' })));
  });

  it('requires a date of birth for teens and adults', async () => {
    await assertFails(setDoc(doc(as('teen1'), 'users/teen1'), user('teen')));
  });

  it('blocks creating someone else’s account or adding unknown fields', async () => {
    await assertFails(setDoc(doc(as('mallory'), 'users/adult1'), user('adult', { birthDate: '1990-04-02' })));
    await assertFails(
      setDoc(doc(as('adult1'), 'users/adult1'), user('adult', { birthDate: '1990-04-02', role: 'owner' })),
    );
  });

  it('only lets people read their own account', async () => {
    await seed('users/adult1', { email: 'a@x.com', accountType: 'adult', linkStatus: 'none', createdAt: now, updatedAt: now });
    await assertSucceeds(getDoc(doc(as('adult1'), 'users/adult1')));
    await assertFails(getDoc(doc(as('mallory'), 'users/adult1')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/adult1')));
  });

  it('keeps account type and date of birth fixed', async () => {
    await seed('users/teen1', {
      email: 't@x.com',
      accountType: 'teen',
      birthDate: '2011-06-01',
      linkStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    });
    await assertFails(updateDoc(doc(as('teen1'), 'users/teen1'), { accountType: 'adult', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('teen1'), 'users/teen1'), { linkStatus: 'approved', updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(as('teen1'), 'users/teen1'), { updatedAt: serverTimestamp() }));
  });
});

// ---------------------------------------------------------------------------
describe('athletes', () => {
  beforeEach(async () => {
    await seed('users/adult1', { email: 'a@x.com', accountType: 'adult', birthDate: '1990-04-02', linkStatus: 'none', createdAt: now, updatedAt: now });
    await seed('users/teen1', { email: 't@x.com', accountType: 'teen', birthDate: '2011-06-01', linkStatus: 'pending', createdAt: now, updatedAt: now });
    await seed('users/parent1', { email: 'p@x.com', accountType: 'parent', linkStatus: 'none', createdAt: now, updatedAt: now });
  });

  it('lets adults and teens create their own athlete record', async () => {
    await assertSucceeds(setDoc(doc(as('adult1'), 'athletes/a1'), selfAthlete('adult1', 'adult', '1990-04-02')));
    await assertSucceeds(setDoc(doc(as('teen1'), 'athletes/t1'), selfAthlete('teen1', 'teen', '2011-06-01')));
  });

  it('lets a parent add an adult athlete profile for themselves', async () => {
    await assertSucceeds(setDoc(doc(as('parent1'), 'athletes/p1'), selfAthlete('parent1', 'adult', '1985-01-01')));
  });

  it('blocks child profiles, fake kinds, parent links and mismatched birthdays from the app', async () => {
    await assertFails(setDoc(doc(as('parent1'), 'athletes/c1'), selfAthlete('parent1', 'child', '2016-01-01')));
    await assertFails(setDoc(doc(as('teen1'), 'athletes/t1'), selfAthlete('teen1', 'adult', '2011-06-01')));
    await assertFails(setDoc(doc(as('teen1'), 'athletes/t1'), selfAthlete('teen1', 'teen', '2011-06-01', { parentUid: 'parent1' })));
    await assertFails(setDoc(doc(as('teen1'), 'athletes/t1'), selfAthlete('teen1', 'teen', '2005-06-01')));
    await assertFails(setDoc(doc(as('adult1'), 'athletes/a1'), selfAthlete('someoneelse', 'adult', '1990-04-02')));
  });

  it('lets the owner edit profile fields but not ownership, kind or parent', async () => {
    await seed('athletes/a1', { kind: 'adult', ownerUid: 'adult1', displayName: 'Sam', birthDate: '1990-04-02', sport: 'Soccer', createdAt: now, updatedAt: now });
    const db = as('adult1');
    await assertSucceeds(updateDoc(doc(db, 'athletes/a1'), { sport: 'Tennis', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'athletes/a1'), { ownerUid: 'mallory', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'athletes/a1'), { parentUid: 'x', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'athletes/a1'), { displayName: 'x'.repeat(41), updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('mallory'), 'athletes/a1'), { sport: 'Golf', updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db, 'athletes/a1')));
  });

  it('saves onboarding: an adult creates their profile with the signed Commitment', async () => {
    const signed = {
      position: 'Midfielder',
      level: 'club',
      commitmentSignedName: 'Sam Smith',
      commitmentVersion: '2026-12-book',
      commitmentSignedAt: serverTimestamp(),
      onboardingCompletedAt: serverTimestamp(),
    };
    await assertSucceeds(setDoc(doc(as('adult1'), 'athletes/a1'), selfAthlete('adult1', 'adult', '1990-04-02', signed)));
    await assertFails(
      setDoc(doc(as('adult1'), 'athletes/a2'), selfAthlete('adult1', 'adult', '1990-04-02', { ...signed, level: 'olympic' })),
    );
    await assertFails(
      setDoc(doc(as('adult1'), 'athletes/a3'), selfAthlete('adult1', 'adult', '1990-04-02', { ...signed, commitmentVersion: 'x'.repeat(41) })),
    );
  });

  it('saves onboarding: a parent completes an under-13 profile they manage', async () => {
    await seed('athletes/c1', { kind: 'child', ownerUid: 'parent1', parentUid: 'parent1', displayName: 'Mia', birthDate: '2016-01-01', sport: 'Soccer', consentId: 'k1', createdAt: now, updatedAt: now });
    const onboarding = {
      sport: 'Tennis',
      level: 'recreational',
      commitmentSignedName: 'Mia',
      commitmentVersion: '2026-12-book',
      commitmentSignedAt: serverTimestamp(),
      onboardingCompletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await assertSucceeds(updateDoc(doc(as('parent1'), 'athletes/c1'), onboarding));
    await assertFails(updateDoc(doc(as('parent1'), 'athletes/c1'), { birthDate: '2010-01-01', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('stranger'), 'athletes/c1'), onboarding));
  });

  it('lets the profile picker list a user’s own athletes but not others', async () => {
    await seed('athletes/c1', { kind: 'child', ownerUid: 'parent1', parentUid: 'parent1', displayName: 'Kid', birthDate: '2016-01-01', sport: 'Soccer', consentId: 'k1', createdAt: now, updatedAt: now });
    await seed('athletes/x1', { kind: 'adult', ownerUid: 'other', displayName: 'X', birthDate: '1990-01-01', sport: 'Golf', createdAt: now, updatedAt: now });
    await assertSucceeds(getDocs(query(collection(as('parent1'), 'athletes'), where('ownerUid', '==', 'parent1'))));
    await assertFails(getDocs(collection(as('parent1'), 'athletes')));
  });
});

// ---------------------------------------------------------------------------
describe('training data privacy', () => {
  beforeEach(async () => {
    // Adult athlete
    await seed('athletes/a1', { kind: 'adult', ownerUid: 'adult1', displayName: 'Sam', birthDate: '1990-04-02', sport: 'Soccer', createdAt: now, updatedAt: now });
    // Under-13 profile managed by parent1
    await seed('athletes/c1', { kind: 'child', ownerUid: 'parent1', parentUid: 'parent1', displayName: 'Kid', birthDate: '2016-01-01', sport: 'Soccer', consentId: 'k1', createdAt: now, updatedAt: now });
    // Teen with no parent link
    await seed('athletes/t1', { kind: 'teen', ownerUid: 'teen1', displayName: 'Teen', birthDate: '2011-06-01', sport: 'Tennis', createdAt: now, updatedAt: now });
    // Teen approved by parent2
    await seed('athletes/t2', { kind: 'teen', ownerUid: 'teen2', parentUid: 'parent2', displayName: 'Teen2', birthDate: '2010-06-01', sport: 'Golf', createdAt: now, updatedAt: now });
    await seed('athletes/t2/goals/g1', { goalText: 'Stay loose', status: 'active' });
    await seed('athletes/t2/summary/progress', { streakDays: 3 });
  });

  it('lets adult athletes use their own training data', async () => {
    const db = as('adult1');
    await assertSucceeds(addDoc(collection(db, 'athletes/a1/bank'), { category: 'strength', text: 'Work ethic' }));
    await assertSucceeds(getDocs(collection(db, 'athletes/a1/bank')));
  });

  it('gives parents full access to their under-13 athlete’s data', async () => {
    const db = as('parent1');
    await assertSucceeds(setDoc(doc(db, 'athletes/c1/reflections/r1'), { keeps: [], tweaks: [] }));
    await assertSucceeds(getDoc(doc(db, 'athletes/c1/reflections/r1')));
    await assertSucceeds(setDoc(doc(db, 'athletes/c1/summary/progress'), { streakDays: 1 }));
  });

  it('lets a teen with no parent link train (parent approval is off)', async () => {
    await assertSucceeds(addDoc(collection(as('teen1'), 'athletes/t1/goals'), { goalText: 'x' }));
    await assertSucceeds(getDoc(doc(as('teen1'), 'athletes/t1')));
  });

  it('keeps an unlinked teen’s data from any parent', async () => {
    await assertFails(getDoc(doc(as('parent2'), 'athletes/t1')));
    await assertFails(getDocs(collection(as('parent1'), 'athletes/t1/goals')));
  });

  it('lets an approved teen train', async () => {
    await assertSucceeds(addDoc(collection(as('teen2'), 'athletes/t2/goals'), { goalText: 'Set feet' }));
  });

  it('gives a teen’s parent the profile and progress summary only', async () => {
    const db = as('parent2');
    await assertSucceeds(getDoc(doc(db, 'athletes/t2')));
    await assertSucceeds(getDoc(doc(db, 'athletes/t2/summary/progress')));
    await assertFails(getDoc(doc(db, 'athletes/t2/goals/g1')));
    await assertFails(getDocs(collection(db, 'athletes/t2/reflections')));
    await assertFails(setDoc(doc(db, 'athletes/t2/summary/progress'), { streakDays: 99 }));
  });

  it('blocks strangers and signed-out users', async () => {
    await assertFails(getDoc(doc(as('mallory'), 'athletes/a1/bank/b1')));
    await assertFails(getDoc(doc(as('mallory'), 'athletes/c1')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'athletes/t2/summary/progress')));
  });

  it('only allows known collections and the single progress summary', async () => {
    const db = as('adult1');
    await assertFails(setDoc(doc(db, 'athletes/a1/secrets/s1'), { x: 1 }));
    await assertFails(setDoc(doc(db, 'athletes/a1/summary/other'), { x: 1 }));
  });
});

// ---------------------------------------------------------------------------
describe('consents and teen links (server-written)', () => {
  beforeEach(async () => {
    await seed('consents/k1', { parentUid: 'parent1', athleteId: 'c1', method: 'email_plus' });
    await seed('teenLinks/l1', { teenUid: 'teen1', parentEmail: 'mom@example.com', status: 'pending' });
  });

  it('lets a parent read their own consent records only', async () => {
    await assertSucceeds(getDoc(doc(as('parent1'), 'consents/k1')));
    await assertFails(getDoc(doc(as('parent9'), 'consents/k1')));
    await assertFails(setDoc(doc(as('parent1'), 'consents/k2'), { parentUid: 'parent1' }));
  });

  it('lets the teen and the invited, verified parent read a link', async () => {
    await assertSucceeds(getDoc(doc(as('teen1'), 'teenLinks/l1')));
    await assertSucceeds(getDoc(doc(as('mom', { email: 'mom@example.com' }), 'teenLinks/l1')));
    await assertFails(getDoc(doc(as('mom', { email: 'mom@example.com', email_verified: false }), 'teenLinks/l1')));
    await assertFails(getDoc(doc(as('other', { email: 'other@example.com' }), 'teenLinks/l1')));
    await assertFails(updateDoc(doc(as('teen1'), 'teenLinks/l1'), { status: 'approved' }));
  });

  it('keeps invite code hashes server-only, even from the teen and the invited parent', async () => {
    await seed('teenLinkCodes/abc123', { linkId: 'l1' });
    await assertFails(getDoc(doc(as('teen1'), 'teenLinkCodes/abc123')));
    await assertFails(getDoc(doc(as('mom', { email: 'mom@example.com' }), 'teenLinkCodes/abc123')));
    await assertFails(getDocs(collection(as('teen1'), 'teenLinkCodes')));
    await assertFails(setDoc(doc(as('teen1'), 'teenLinkCodes/x'), { linkId: 'l1' }));
  });

  it('lets a parent list requests sent to their email, and a teen list their own', async () => {
    await assertSucceeds(
      getDocs(query(collection(as('mom', { email: 'mom@example.com' }), 'teenLinks'), where('parentEmail', '==', 'mom@example.com'))),
    );
    await assertFails(getDocs(collection(as('mom', { email: 'mom@example.com' }), 'teenLinks')));
    await assertSucceeds(getDocs(query(collection(as('teen1'), 'teenLinks'), where('teenUid', '==', 'teen1'))));
  });

  it('keeps the email outbox server-only', async () => {
    await seed('mail/m1', { to: 'parent1@example.com', message: { subject: 'Hi' } });
    await assertFails(getDoc(doc(as('parent1'), 'mail/m1')));
    await assertFails(getDocs(collection(as('parent1'), 'mail')));
    await assertFails(addDoc(collection(as('parent1'), 'mail'), { to: 'anyone@example.com', message: { subject: 'Spam' } }));
  });

  it('never lets the app create a child profile directly', async () => {
    await seed('users/parent1', { accountType: 'parent', email: 'parent1@example.com', linkStatus: 'none' });
    await assertFails(
      setDoc(doc(as('parent1'), 'athletes/c9'), {
        kind: 'child',
        ownerUid: 'parent1',
        parentUid: 'parent1',
        displayName: 'Mia',
        birthDate: '2016-04-10',
        sport: 'Soccer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  });
});

// ---------------------------------------------------------------------------
describe('tips and admins', () => {
  const draft = (by: string) => ({
    text: 'Next play. Leave the last one behind.',
    topic: 'mistakes',
    status: 'draft',
    source: 'manual',
    createdBy: by,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  it('lets admins create and approve tips', async () => {
    const db = as('admin1', { role: 'admin' });
    await assertSucceeds(setDoc(doc(db, 'tips/t1'), draft('admin1')));
    await assertSucceeds(
      updateDoc(doc(db, 'tips/t1'), { status: 'approved', approvedBy: 'admin1', approvedAt: serverTimestamp(), updatedAt: serverTimestamp() }),
    );
  });

  it('requires an approver when approving', async () => {
    const db = as('admin1', { role: 'admin' });
    await assertSucceeds(setDoc(doc(db, 'tips/t1'), draft('admin1')));
    await assertFails(updateDoc(doc(db, 'tips/t1'), { status: 'approved', updatedAt: serverTimestamp() }));
  });

  it('hides tips from athletes and parents', async () => {
    await assertFails(setDoc(doc(as('adult1'), 'tips/t1'), draft('adult1')));
    await assertFails(getDocs(collection(as('adult1'), 'tips')));
  });

  it('keeps change history append-only', async () => {
    const db = as('owner1', { role: 'owner' });
    await assertSucceeds(
      setDoc(doc(db, 'tips/t1/history/e1'), { action: 'created', byUid: 'owner1', byEmail: 'o@x.com', at: serverTimestamp() }),
    );
    await assertFails(updateDoc(doc(db, 'tips/t1/history/e1'), { action: 'approved' }));
    await assertFails(deleteDoc(doc(db, 'tips/t1/history/e1')));
  });

  it('never lets the app grant admin access', async () => {
    await assertFails(setDoc(doc(as('owner1', { role: 'owner' }), 'admins/x'), { role: 'admin' }));
    await assertFails(setDoc(doc(as('adult1'), 'admins/adult1'), { role: 'owner' }));
  });

  it('shows the audit log to the owner only, and no one can write it', async () => {
    await assertSucceeds(getDoc(doc(as('owner1', { role: 'owner' }), 'adminAuditLog/e1')));
    await assertFails(getDoc(doc(as('admin1', { role: 'admin' }), 'adminAuditLog/e1')));
    await assertFails(getDoc(doc(as('adult1'), 'adminAuditLog/e1')));
    await assertFails(setDoc(doc(as('owner1', { role: 'owner' }), 'adminAuditLog/e2'), { action: 'admin_granted' }));
  });
});

// ---------------------------------------------------------------------------
describe('admin messages', () => {
  beforeEach(async () => {
    await seed('announcements/sent1', { title: 'Hi', body: 'Welcome', audience: ['parent'], status: 'sent' });
    await seed('announcements/draft1', { title: 'Soon', body: 'Draft', audience: ['teen'], status: 'draft' });
    await seed('users/adult1', { email: 'a@x.com', accountType: 'adult', birthDate: '1990-04-02', linkStatus: 'none', createdAt: now, updatedAt: now });
  });

  it('lets signed-in users read sent messages only', async () => {
    await assertSucceeds(getDoc(doc(as('adult1'), 'announcements/sent1')));
    await assertFails(getDoc(doc(as('adult1'), 'announcements/draft1')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'announcements/sent1')));
  });

  it('lets admins read drafts, and nobody write from the app', async () => {
    await assertSucceeds(getDoc(doc(as('admin1', { role: 'admin' }), 'announcements/draft1')));
    await assertFails(setDoc(doc(as('admin1', { role: 'admin' }), 'announcements/new1'), { title: 'x', status: 'sent' }));
  });

  it('lets users mark their messages read, at the server time only', async () => {
    await assertSucceeds(updateDoc(doc(as('adult1'), 'users/adult1'), { messagesReadAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('adult1'), 'users/adult1'), { messagesReadAt: new Date(2000, 0, 1), updatedAt: serverTimestamp() }));
  });
});
