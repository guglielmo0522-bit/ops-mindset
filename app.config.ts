import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * OPS Mindset app config.
 * APP_VARIANT selects the build flavor so dev and production builds can live
 * side by side on one device: development | preview | production.
 */
const variant = process.env.APP_VARIANT ?? 'development';
const isProd = variant === 'production';

const BUNDLE_ID = 'com.optimalperformancesolutions.opsmindset';
const bundleId = isProd ? BUNDLE_ID : `${BUNDLE_ID}.${variant}`;
const name = isProd ? 'OPS Mindset' : `OPS Mindset (${variant === 'development' ? 'Dev' : 'Preview'})`;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name,
  slug: 'ops-mindset',
  owner: process.env.EXPO_OWNER || undefined,
  version: '1.0.0',
  orientation: 'default',
  icon: './assets/images/icon.png',
  scheme: 'opsmindset',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: bundleId,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: bundleId,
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
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    appVariant: variant,
    eas: process.env.EAS_PROJECT_ID ? { projectId: process.env.EAS_PROJECT_ID } : undefined,
  },
});
