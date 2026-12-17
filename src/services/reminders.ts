import { collection, doc, onSnapshot, serverTimestamp, setDoc } from '@react-native-firebase/firestore';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { paths, type ReminderDoc, type ReminderSchedule, type ReminderType, type WithId } from '@/types';
import { planNotifications, type TriggerSpec } from '@/utils/reminders';

const CHANNEL_ID = 'reminders';

/** Show reminders as banners even when the app is open. Call once at startup. */
export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Reminders',
      importance: AndroidImportance.DEFAULT,
    }).catch(() => undefined);
  }
}

/** Asks once, when someone first switches a reminder on. Returns whether notifications are allowed. */
export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** athletes/{id}/reminders, one document per reminder type. Works offline. */
export function watchReminders(athleteId: string, onChange: (reminders: WithId<ReminderDoc>[]) => void) {
  return onSnapshot(
    collection(db, paths.athleteCollection(athleteId, 'reminders')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as ReminderDoc) }))),
    () => onChange([]),
  );
}

/** Saves one reminder's settings. Not awaited by the UI: Firestore applies it on the device and syncs later. */
export function saveReminder(athleteId: string, type: ReminderType, schedule: ReminderSchedule, enabled: boolean, isNew: boolean) {
  return setDoc(
    doc(db, paths.athleteCollection(athleteId, 'reminders'), type),
    { type, schedule, enabled, updatedAt: serverTimestamp(), ...(isNew ? { createdAt: serverTimestamp() } : {}) },
    { merge: true },
  );
}

function toTrigger(t: TriggerSpec): Notifications.NotificationTriggerInput {
  const channelId = Platform.OS === 'android' ? CHANNEL_ID : undefined;
  return t.kind === 'daily'
    ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.hour, minute: t.minute, channelId }
    : { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: t.weekday, hour: t.hour, minute: t.minute, channelId };
}

/**
 * Replaces every scheduled reminder on this device with the given profiles' enabled reminders.
 * Skipped silently when notifications aren't allowed.
 */
export async function rescheduleDevice(profiles: Parameters<typeof planNotifications>[0]): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const planned = planNotifications(profiles);
  if (planned.length === 0) return 0;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return 0;
  for (const n of planned) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: { title: n.title, body: n.body, data: n.data },
      trigger: toTrigger(n.trigger),
    });
  }
  return planned.length;
}

/** On sign-out: this device stops reminding anyone. */
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}
