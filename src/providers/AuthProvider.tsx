import { onAuthStateChanged, type User } from '@react-native-firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { OWNER_EMAILS } from '@/constants/app';
import { createAccount, watchAccount, type AccountChoice } from '@/services/accounts';
import { claimOwnerRole } from '@/services/admin';
import { getAdminRole, needsEmailVerification, refreshEmailVerified, syncVerifiedToken } from '@/services/auth';
import { auth } from '@/lib/firebase';
import type { AdminRole, UserDoc } from '@/types';

/** What the person chose before creating their login (date of birth, age band, athlete or parent). */
export type SignUpIntent = AccountChoice;

interface AuthState {
  initializing: boolean;
  user: User | null;
  emailVerified: boolean;
  adminRole: AdminRole | null;
  /** undefined = still loading, null = signed in but no account record yet (finish setup). */
  account: UserDoc | null | undefined;
  accountError: string | null;
  signUpIntent: SignUpIntent | null;
  setSignUpIntent: (intent: SignUpIntent | null) => void;
  refreshVerification: () => Promise<boolean>;
  /** Re-reads the role after it changes on the server. */
  refreshAdminRole: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [account, setAccount] = useState<UserDoc | null | undefined>(undefined);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [signUpIntent, setSignUpIntent] = useState<SignUpIntent | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (next) => {
      setUser(next);
      setEmailVerified(next ? !needsEmailVerification(next) : false);
      // A verified user can still hold a token from before verifying; renew it so server calls accept it.
      await syncVerifiedToken(next).catch(() => {
        // Offline: the token renews on its own later.
      });
      setAdminRole(next ? await getAdminRole(next).catch(() => null) : null);
      setAccount(undefined);
      setAccountError(null);
      setInitializing(false);
    });
  }, []);

  // Load the account record once the person is signed in and verified.
  useEffect(() => {
    if (!user || !emailVerified) return;
    return watchAccount(
      user.uid,
      (doc) => setAccount(doc),
      () => setAccountError('We couldn’t load your account. Check your connection and try again.'),
    );
  }, [user, emailVerified]);

  // New sign-ups: create the account record from the choices made before sign-up.
  useEffect(() => {
    if (!user || account !== null || !signUpIntent) return;
    createAccount(user, signUpIntent)
      .then(() => setSignUpIntent(null))
      .catch(() => setAccountError('We couldn’t finish creating your account. Please try again.'));
  }, [user, account, signUpIntent]);

  // The owner account gets its role the first time it signs in with a verified email.
  useEffect(() => {
    const email = user?.email?.toLowerCase();
    if (!user || !emailVerified || adminRole === 'owner' || !email || !OWNER_EMAILS.includes(email)) return;
    claimOwnerRole()
      .then(() => getAdminRole(user, true))
      .then(setAdminRole)
      .catch(() => {
        // Offline or not configured on the server; tried again at the next sign-in.
      });
  }, [user, emailVerified, adminRole]);

  const refreshAdminRole = useCallback(async () => {
    if (user) setAdminRole(await getAdminRole(user, true).catch(() => null));
  }, [user]);

  const refreshVerification = useCallback(async () => {
    const ok = await refreshEmailVerified();
    setEmailVerified(ok);
    return ok;
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      initializing,
      user,
      emailVerified,
      adminRole,
      account,
      accountError,
      signUpIntent,
      setSignUpIntent,
      refreshVerification,
      refreshAdminRole,
    }),
    [initializing, user, emailVerified, adminRole, account, accountError, signUpIntent, refreshVerification, refreshAdminRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
