/**
 * Shared setup for end-to-end tests: the app's client SDK against the Auth, Firestore and Functions emulators.
 * Call useEmulators() at the top of a test file; it gives every test a fresh app and empty emulators.
 */
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getFirestore, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, httpsCallable, type Functions } from 'firebase/functions';

export const projectId = 'demo-ops-mindset';
export const host = '127.0.0.1';
const firestoreUrl = `http://${host}:8080/v1/projects/${projectId}/databases/(default)/documents`;

export interface EmulatorEnv {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  fns: Functions;
}

export const env = {} as EmulatorEnv;
let n = 0;

export function useEmulators() {
  beforeEach(async () => {
    env.app = initializeApp({ projectId, apiKey: 'demo-key' }, `test-${++n}`);
    env.auth = getAuth(env.app);
    connectAuthEmulator(env.auth, `http://${host}:9099`, { disableWarnings: true });
    env.db = getFirestore(env.app);
    connectFirestoreEmulator(env.db, host, 8080);
    env.fns = getFunctions(env.app, 'us-central1');
    connectFunctionsEmulator(env.fns, host, 5001);
    await fetch(`http://${host}:8080/emulator/v1/projects/${projectId}/databases/(default)/documents`, { method: 'DELETE' });
    await fetch(`http://${host}:9099/emulator/v1/projects/${projectId}/accounts`, { method: 'DELETE' });
  });
  afterEach(async () => {
    await deleteApp(env.app);
  });
}

/** Google sign-in against the Auth emulator (accepts unsigned test tokens). Counts as a verified email. */
export async function signInVerified(email: string) {
  const token = JSON.stringify({ sub: email, email, email_verified: true });
  const { user } = await signInWithCredential(env.auth, GoogleAuthProvider.credential(token));
  return user;
}

/** Creates users/{uid} through the security rules, as the app does after sign-up. */
export async function createAccount(uid: string, email: string, accountType: 'parent' | 'adult' | 'teen') {
  await setDoc(doc(env.db, 'users', uid), {
    email,
    accountType,
    ...(accountType === 'adult' ? { birthDate: '1990-01-01' } : {}),
    ...(accountType === 'teen' ? { birthDate: '2011-03-15' } : {}),
    linkStatus: accountType === 'teen' ? 'pending' : 'none',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Signs in a verified user and creates their account record. */
export async function signUp(email: string, accountType: 'parent' | 'adult' | 'teen') {
  const user = await signInVerified(email);
  await createAccount(user.uid, email, accountType);
  return user;
}

type AdminDoc = { name: string; fields: Record<string, any> };

/** Reads bypassing security rules ("Bearer owner" is an emulator-only admin token). */
export async function adminList(collection: string): Promise<AdminDoc[]> {
  const res = await fetch(`${firestoreUrl}/${collection}`, { headers: { Authorization: 'Bearer owner' } });
  const body = (await res.json()) as { documents?: AdminDoc[] };
  return body.documents ?? [];
}

export async function adminGet(path: string): Promise<AdminDoc | null> {
  const res = await fetch(`${firestoreUrl}/${path}`, { headers: { Authorization: 'Bearer owner' } });
  return res.ok ? ((await res.json()) as AdminDoc) : null;
}

export function callable<Req, Res>(name: string) {
  return (data: Req) => httpsCallable<Req, Res>(env.fns, name)(data).then((r) => r.data);
}

/** Resolves to the callable error code, or fails the test if the call succeeded. */
export async function errorCode(call: Promise<unknown>): Promise<string> {
  try {
    await call;
  } catch (e) {
    return (e as { code?: string }).code ?? 'no-code';
  }
  throw new Error('Expected the call to be refused');
}
