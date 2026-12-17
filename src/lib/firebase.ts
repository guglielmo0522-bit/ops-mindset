import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { initializeFirestore } from '@react-native-firebase/firestore';
import { getFunctions } from '@react-native-firebase/functions';

/**
 * React Native Firebase reads its configuration from the native
 * GoogleService-Info.plist / google-services.json added by app.config.ts.
 */
export const firebaseApp = getApp();
export const auth = getAuth(firebaseApp);

/**
 * Offline persistence keeps data on disk so the Confidence Bank, refocus technique and
 * pre-game routine work in locker rooms with no signal; writes sync when back online.
 */
export const db = initializeFirestore(firebaseApp, {
  persistence: true,
  ignoreUndefinedProperties: true,
});

/** Callable Cloud Functions (consent, teen links, deletion). They need a connection, unlike Firestore. */
export const functions = getFunctions(firebaseApp, 'us-central1');

/**
 * Read options for snapshots: a time set with serverTimestamp() that the server hasn't confirmed yet
 * (for example, onboarding finished offline) reads as the device's clock instead of null,
 * so the app doesn't treat "signed offline" as "not signed".
 */
export const LOCAL_TIMES = { serverTimestamps: 'estimate' } as const;
