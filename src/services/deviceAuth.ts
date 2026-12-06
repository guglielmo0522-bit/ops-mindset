import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Device owner check (Face ID, Touch ID or the device passcode) for switching athlete profiles
 * and opening the parent area (PLAN.md decision 2).
 */

export type DeviceAuthResult =
  | 'ok' // Confirmed now, or recently enough
  | 'no-lock' // The device has no passcode, so there is nothing to check against. Allowed, with a warning.
  | 'cancelled'
  | 'failed';

/** One check covers follow-on steps (leave a profile, then pick another) without asking twice. */
export const DEVICE_AUTH_GRACE_MS = 60_000;

let lastConfirmedAt = 0;

export function isWithinGrace(lastAt: number, now: number, graceMs = DEVICE_AUTH_GRACE_MS): boolean {
  return lastAt > 0 && now - lastAt >= 0 && now - lastAt < graceMs;
}

/** Forget the last check, e.g. when the app goes to the background or the user signs out. */
export function resetDeviceAuth(): void {
  lastConfirmedAt = 0;
}

/** True when the device has a passcode or enrolled biometrics, so profiles can be protected. */
export async function deviceHasLock(): Promise<boolean> {
  return (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;
}

export async function confirmDeviceOwner(promptMessage: string): Promise<DeviceAuthResult> {
  if (isWithinGrace(lastConfirmedAt, Date.now())) return 'ok';
  if (!(await deviceHasLock())) return 'no-lock';

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: 'Cancel',
    disableDeviceFallback: false, // Allow the device passcode when Face ID or Touch ID fails
  });
  if (result.success) {
    lastConfirmedAt = Date.now();
    return 'ok';
  }
  if (result.error === 'passcode_not_set' || result.error === 'not_enrolled') return 'no-lock';
  if (result.error === 'user_cancel' || result.error === 'system_cancel' || result.error === 'app_cancel') {
    return 'cancelled';
  }
  return 'failed';
}

/** 'ok' and 'no-lock' both let the action go ahead. */
export const isAllowed = (r: DeviceAuthResult) => r === 'ok' || r === 'no-lock';
