import {
  createUserWithEmailAndPassword,
  getIdTokenResult,
  GoogleAuthProvider,
  OAuthProvider,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from '@react-native-firebase/auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

import { auth } from '@/lib/firebase';
import { cancelAllReminders } from '@/services/reminders';
import type { AdminRole } from '@/types';
import { normalizeEmail } from '@/utils/validation';

// ---------- Email ----------

export async function signUpWithEmail(email: string, password: string): Promise<User> {
  const { user } = await createUserWithEmailAndPassword(auth, normalizeEmail(email), password);
  await sendEmailVerification(user);
  return user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const { user } = await signInWithEmailAndPassword(auth, normalizeEmail(email), password);
  return user;
}

export function sendPasswordReset(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, normalizeEmail(email));
}

export async function resendVerificationEmail(): Promise<void> {
  if (auth.currentUser) await sendEmailVerification(auth.currentUser);
}

/** Reloads the user from the server and reports whether the email is now verified. */
export async function refreshEmailVerified(): Promise<boolean> {
  if (!auth.currentUser) return false;
  await reload(auth.currentUser);
  const verified = auth.currentUser?.emailVerified ?? false;
  if (verified) await syncVerifiedToken(auth.currentUser);
  return verified;
}

/**
 * reload() updates user.emailVerified but not the cached ID token, whose email_verified claim is what
 * Cloud Functions and security rules check. Without a fresh token, a just-verified parent is refused
 * ("Verify your email address first") until the token renews on its own, up to an hour later.
 */
export async function syncVerifiedToken(user: User | null): Promise<void> {
  if (!user?.emailVerified) return;
  const { claims } = await getIdTokenResult(user);
  if (claims.email_verified !== true) await getIdTokenResult(user, true);
}

/** Apple and Google accounts come with a verified email; only password accounts need the email step. */
export function needsEmailVerification(user: User): boolean {
  const usesPassword = user.providerData.some((p) => p.providerId === 'password');
  return usesPassword && !user.emailVerified;
}

// ---------- Apple (iOS) ----------

export async function isAppleSignInAvailable(): Promise<boolean> {
  return Platform.OS === 'ios' && (await AppleAuthentication.isAvailableAsync());
}

export async function signInWithApple(): Promise<User> {
  // A random nonce, hashed for Apple, raw for Firebase, prevents replayed tokens.
  const rawNonce = Crypto.randomUUID() + Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  const result = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
    nonce: hashedNonce,
  });
  if (!result.identityToken) throw new Error('Apple did not return an identity token.');
  const credential = new OAuthProvider('apple.com').credential({ idToken: result.identityToken, rawNonce });
  const { user } = await signInWithCredential(auth, credential);
  return user;
}

// ---------- Google ----------

/** False until the Google provider is enabled in Firebase and the config files are refreshed. */
export const isGoogleSignInConfigured =
  Boolean(Constants.expoConfig?.extra?.googleSignInReady) && Boolean(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);

let googleConfigured = false;

async function google() {
  // Loaded lazily so builds without the Google plugin never touch the native module.
  const mod = await import('@react-native-google-signin/google-signin');
  if (!googleConfigured) {
    mod.GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID });
    googleConfigured = true;
  }
  return mod;
}

/** Returns null if the user closed the Google sheet. */
export async function signInWithGoogle(): Promise<User | null> {
  if (!isGoogleSignInConfigured) throw new Error('Google sign-in is not set up yet.');
  const { GoogleSignin, isSuccessResponse } = await google();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return null;
  const idToken = response.data.idToken;
  if (!idToken) throw new Error('Google did not return an ID token.');
  const { user } = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  return user;
}

// ---------- Session ----------

export async function signOut(): Promise<void> {
  await cancelAllReminders(); // This device stops reminding the account's profiles
  if (isGoogleSignInConfigured) {
    try {
      const { GoogleSignin } = await google();
      await GoogleSignin.signOut();
    } catch {
      // Not signed in with Google; nothing to do.
    }
  }
  await firebaseSignOut(auth);
}

/** Admin role from custom claims (set only by Cloud Functions). */
export async function getAdminRole(user: User, forceRefresh = false): Promise<AdminRole | null> {
  const token = await getIdTokenResult(user, forceRefresh);
  const role = token.claims.role;
  return role === 'owner' || role === 'admin' ? role : null;
}
