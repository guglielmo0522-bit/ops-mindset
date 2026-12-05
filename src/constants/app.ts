import Constants from 'expo-constants';

/** Build flavor from app.config.ts: development | preview | production. */
export const appVariant = (Constants.expoConfig?.extra?.appVariant as string | undefined) ?? 'development';
export const isProduction = appVariant === 'production';

export const APP_NAME = 'OPS Mindset';
export const COMPANY_NAME = 'Optimal Performance Solutions';
export const WEBSITE_URL = 'https://www.optimalperformancesolutions.com';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'optimalperformance.info@gmail.com';

/** Owner account (Alex). Granted the `owner` role by a server-side bootstrap script, never by the app. */
export const OWNER_EMAIL = 'alex@optimalperformancesolutions.com';
