import { onAuthStateChanged, type User } from '@react-native-firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AgeBand } from '@/constants/policy';
import { auth } from '@/lib/firebase';
import { getAdminRole, needsEmailVerification, refreshEmailVerified } from '@/services/auth';
import type { AdminRole } from '@/types';

/** What the person chose before creating their login. Saved to their account once the database layer exists. */
export interface SignUpIntent {
  birthDate: string; // "YYYY-MM-DD"
  band: AgeBand;
  /** Adults choose whether they are signing up as an athlete or as a parent. */
  role: 'athlete' | 'parent';
}

interface AuthState {
  initializing: boolean;
  user: User | null;
  emailVerified: boolean;
  adminRole: AdminRole | null;
  signUpIntent: SignUpIntent | null;
  setSignUpIntent: (intent: SignUpIntent | null) => void;
  /** Re-check email verification after the user taps the link. */
  refreshVerification: () => Promise<boolean>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [signUpIntent, setSignUpIntent] = useState<SignUpIntent | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (next) => {
      setUser(next);
      setEmailVerified(next ? !needsEmailVerification(next) : false);
      setAdminRole(next ? await getAdminRole(next).catch(() => null) : null);
      setInitializing(false);
    });
  }, []);

  const refreshVerification = useCallback(async () => {
    const ok = await refreshEmailVerified();
    setEmailVerified(ok);
    return ok;
  }, []);

  const value = useMemo<AuthState>(
    () => ({ initializing, user, emailVerified, adminRole, signUpIntent, setSignUpIntent, refreshVerification }),
    [initializing, user, emailVerified, adminRole, signUpIntent, refreshVerification],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
