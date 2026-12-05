import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';

/**
 * React Native Firebase reads its configuration from the native
 * GoogleService-Info.plist / google-services.json added by app.config.ts.
 */
export const firebaseApp = getApp();
export const auth = getAuth(firebaseApp);
