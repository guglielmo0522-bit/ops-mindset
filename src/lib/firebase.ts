import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { initializeFirestore } from '@react-native-firebase/firestore';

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
