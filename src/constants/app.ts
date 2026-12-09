import Constants from 'expo-constants';

/** Build flavor from app.config.ts: development | preview | production. */
export const appVariant = (Constants.expoConfig?.extra?.appVariant as string | undefined) ?? 'development';
export const isProduction = appVariant === 'production';

export const APP_NAME = 'OPS Mindset';
export const COMPANY_NAME = 'Optimal Performance Solutions';
export const WEBSITE_URL = 'https://www.optimalperformancesolutions.com';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'optimalperformance.info@gmail.com';

/**
 * Owner account (Alex). When this account signs in, the app asks the claimOwnerRole function for the owner role;
 * the function checks its own OWNER_EMAIL setting, so this value only decides when to ask.
 * Development builds can point it at a test account with EXPO_PUBLIC_OWNER_EMAIL (comma-separated for several).
 */
export const OWNER_EMAILS = (process.env.EXPO_PUBLIC_OWNER_EMAIL ?? 'alex@optimalperformancesolutions.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
