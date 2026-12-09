import { existsSync, readFileSync } from 'node:fs';

import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * OPS Mindset app config.
 * APP_VARIANT selects the build flavor so dev and production builds can live
 * side by side on one device: development | preview | production.
 */
const variant = process.env.APP_VARIANT ?? 'development';
const isProd = variant === 'production';

/** EAS project (not secret). Overridable with EXPO_OWNER / EAS_PROJECT_ID, e.g. after a transfer to an OPS account. */
const EAS_OWNER = 'linogugdev71s-team';
const EAS_PROJECT_ID = '23c78531-b83e-4483-adaa-1798aa63474b';

const BUNDLE_ID = 'com.optimalperformancesolutions.opsmindset';
const bundleId = isProd ? BUNDLE_ID : `${BUNDLE_ID}.${variant}`;
const name = isProd ? 'OPS Mindset' : `OPS Mindset (${variant === 'development' ? 'Dev' : 'Preview'})`;

/**
 * Firebase native config files. Locally they live in private/firebase (git-ignored);
 * on EAS they come from "file" environment variables with the same names.
 */
const googleServicesJson = process.env.GOOGLE_SERVICES_JSON ?? './private/firebase/google-services.json';
const googleServiceInfoPlist = process.env.GOOGLE_SERVICE_INFO_PLIST ?? './private/firebase/GoogleService-Info.plist';

/**
 * Google Sign-In needs REVERSED_CLIENT_ID, which Firebase adds to the plist only after the
 * Google provider is enabled. Add the plugin only when it is present so builds keep working until then.
 */
function plistHasReversedClientId(path: string): boolean {
  try {
    return existsSync(path) && readFileSync(path, 'utf8').includes('<key>REVERSED_CLIENT_ID</key>');
  } catch {
    return false;
  }
}
const googleSignInReady = plistHasReversedClientId(googleServiceInfoPlist);

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name,
  slug: 'ops-mindset',
  owner: process.env.EXPO_OWNER || EAS_OWNER,
  version: '1.0.0',
  orientation: 'default',
  icon: './assets/images/icon.png',
  scheme: 'opsmindset',
  userInterfaceStyle: 'dark', // Always the dark navy look (2026-12-07)
  ios: {
    bundleIdentifier: bundleId,
    supportsTablet: true,
    usesAppleSignIn: true,
    googleServicesFile: googleServiceInfoPlist,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: bundleId,
    googleServicesFile: googleServicesJson,
    adaptiveIcon: {
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundColor: '#FFFFFF',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 240,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
        dark: { backgroundColor: '#FFFFFF' },
      },
    ],
    // Firebase Apple SDK 13+ is Swift Package Manager only and needs dynamic frameworks (RN Firebase v27 README).
    ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    'expo-apple-authentication',
    // Face ID / Touch ID / passcode for switching profiles and opening the parent area.
    ['expo-local-authentication', { faceIDPermission: 'OPS Mindset uses Face ID so only you can switch athlete profiles or open the parent area.' }],
    'expo-secure-store',
    // Local reminders only: no push notifications, so no push entitlement (PLAN.md: no server push).
    ['expo-notifications', { enableRemoteNotifications: false, color: '#F7901E' }],
    ...(googleSignInReady ? ['@react-native-google-signin/google-signin'] : []),
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    appVariant: variant,
    googleSignInReady,
    eas: { projectId: process.env.EAS_PROJECT_ID || EAS_PROJECT_ID },
  },
});
