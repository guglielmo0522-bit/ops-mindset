import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/providers/AuthProvider';
import { confirmDeviceOwner, deviceHasLock, isAllowed, resetDeviceAuth, type DeviceAuthResult } from '@/services/deviceAuth';
import { watchOwnedAthletes } from '@/services/family';
import type { AthleteDoc, WithId } from '@/types';

/**
 * Mount with key={uid} so switching accounts starts from a clean state.
 *
 * Which athlete is training on this device, and whether the parent area is open.
 * - The active profile is remembered on the device, so reopening the app goes straight back to it.
 * - Leaving or switching profiles and opening the parent area need Face ID, Touch ID or the passcode.
 * - The parent area locks again whenever the app goes to the background.
 */
interface ActiveAthleteState {
  /** undefined while loading */
  athletes: WithId<AthleteDoc>[] | undefined;
  activeAthlete: WithId<AthleteDoc> | null;
  /** Profiles used on this device (reminders are scheduled for these). Teens and adults: their own. */
  deviceAthletes: WithId<AthleteDoc>[];
  ready: boolean;
  parentUnlocked: boolean;
  /** The device has no passcode, so profiles can't be protected. Shown as a warning to the parent. */
  deviceUnlocked: boolean;
  loadError: string | null;
  selectAthlete: (athleteId: string) => Promise<DeviceAuthResult>;
  leaveAthlete: () => Promise<DeviceAuthResult>;
  unlockParentArea: () => Promise<DeviceAuthResult>;
  lockParentArea: () => void;
}

const ActiveAthleteContext = createContext<ActiveAthleteState | null>(null);

const storageKey = (uid: string) => `ops.activeAthlete.${uid}`;
const deviceProfilesKey = (uid: string) => `ops.deviceProfiles.${uid}`;

export function ActiveAthleteProvider({ children }: { children: ReactNode }) {
  const { user, account } = useAuth();
  const uid = user?.uid ?? null;
  const isParent = account?.accountType === 'parent';
  const [athletes, setAthletes] = useState<WithId<AthleteDoc>[] | undefined>(undefined);
  const [activeId, setActiveId] = useState<string | null | undefined>(undefined);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [deviceUnlocked, setDeviceUnlocked] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deviceProfileIds, setDeviceProfileIds] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) return;
    return watchOwnedAthletes(
      uid,
      (list) => {
        setAthletes(list);
        setLoadError(null);
      },
      () => setLoadError('We couldn’t load your athletes. Check your connection and try again.'),
    );
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    SecureStore.getItemAsync(storageKey(uid))
      .then((id) => setActiveId(id))
      .catch(() => setActiveId(null));
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    SecureStore.getItemAsync(deviceProfilesKey(uid))
      .then((raw) => setDeviceProfileIds(raw ? (JSON.parse(raw) as string[]) : []))
      .catch(() => setDeviceProfileIds([]));
  }, [uid]);

  useEffect(() => {
    deviceHasLock()
      .then((hasLock) => setDeviceUnlocked(!hasLock))
      .catch(() => setDeviceUnlocked(false));
  }, []);

  // Lock the parent area and forget recent checks when the app leaves the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        setParentUnlocked(false);
        resetDeviceAuth();
      }
    });
    return () => sub.remove();
  }, []);

  const persist = useCallback(
    (id: string | null) => {
      setActiveId(id);
      if (!uid) return;
      const write = id ? SecureStore.setItemAsync(storageKey(uid), id) : SecureStore.deleteItemAsync(storageKey(uid));
      write.catch(() => undefined); // Only costs a profile pick next launch
    },
    [uid],
  );

  // Parents pick a profile; teens and adults always use their own.
  const activeAthlete = useMemo(() => {
    if (!athletes) return null;
    if (!isParent) return athletes.find((a) => a.kind !== 'child') ?? null;
    return activeId ? (athletes.find((a) => a.id === activeId) ?? null) : null;
  }, [activeId, athletes, isParent]);

  // The remembered profile was deleted (here or on another device): forget it on the device.
  // activeAthlete is already null, so the picker shows.
  useEffect(() => {
    if (uid && athletes && activeId && !athletes.some((a) => a.id === activeId)) {
      SecureStore.deleteItemAsync(storageKey(uid)).catch(() => undefined);
    }
  }, [uid, athletes, activeId]);

  const selectAthlete = useCallback(
    async (athleteId: string) => {
      const result = await confirmDeviceOwner('Confirm it’s you to open this profile');
      if (isAllowed(result)) {
        setParentUnlocked(false);
        persist(athleteId);
        // Remember that this profile trains on this device, so its reminders are scheduled here.
        setDeviceProfileIds((ids) => {
          if (ids.includes(athleteId)) return ids;
          const next = [...ids, athleteId];
          if (uid) SecureStore.setItemAsync(deviceProfilesKey(uid), JSON.stringify(next)).catch(() => undefined);
          return next;
        });
      }
      return result;
    },
    [persist, uid],
  );

  const deviceAthletes = useMemo(() => {
    if (!athletes) return [];
    if (!isParent) return athletes.filter((a) => a.kind !== 'child');
    return athletes.filter((a) => deviceProfileIds.includes(a.id) || a.id === activeAthlete?.id);
  }, [athletes, isParent, deviceProfileIds, activeAthlete]);

  const leaveAthlete = useCallback(async () => {
    const result = await confirmDeviceOwner('Confirm it’s you to switch profiles');
    if (isAllowed(result)) persist(null);
    return result;
  }, [persist]);

  const unlockParentArea = useCallback(async () => {
    const result = await confirmDeviceOwner('Confirm it’s you to open the parent area');
    if (isAllowed(result)) setParentUnlocked(true);
    return result;
  }, []);

  const lockParentArea = useCallback(() => setParentUnlocked(false), []);

  const value = useMemo<ActiveAthleteState>(
    () => ({
      athletes,
      activeAthlete,
      deviceAthletes,
      ready: athletes !== undefined && (!isParent || activeId !== undefined),
      parentUnlocked,
      deviceUnlocked,
      loadError,
      selectAthlete,
      leaveAthlete,
      unlockParentArea,
      lockParentArea,
    }),
    [athletes, activeAthlete, deviceAthletes, activeId, isParent, parentUnlocked, deviceUnlocked, loadError, selectAthlete, leaveAthlete, unlockParentArea, lockParentArea],
  );

  return <ActiveAthleteContext.Provider value={value}>{children}</ActiveAthleteContext.Provider>;
}

export function useActiveAthlete(): ActiveAthleteState {
  const ctx = useContext(ActiveAthleteContext);
  if (!ctx) throw new Error('useActiveAthlete must be used inside <ActiveAthleteProvider>');
  return ctx;
}

/** Friendly message for a refused device check, or null when it went ahead or was cancelled. */
export function deviceAuthMessage(result: DeviceAuthResult): string | null {
  return result === 'failed' ? 'We couldn’t confirm it’s you. Try again.' : null;
}

/**
 * Opens the parent area after the device check. Navigation waits for the unlocked state to render,
 * because the parent screens are protected routes.
 */
export function useOpenParentArea() {
  const { unlockParentArea, parentUnlocked } = useActiveAthlete();
  const pending = useRef(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (pending.current && parentUnlocked) {
      pending.current = false;
      router.push('/parent');
    }
  }, [parentUnlocked]);

  const open = useCallback(async () => {
    setMessage(null);
    if (parentUnlocked) {
      router.push('/parent');
      return;
    }
    // Set before unlocking: the unlocked render can land before this function resumes.
    pending.current = true;
    const result = await unlockParentArea();
    if (!isAllowed(result)) {
      pending.current = false;
      setMessage(deviceAuthMessage(result));
    }
  }, [unlockParentArea, parentUnlocked]);

  return { open, message };
}
