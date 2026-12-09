import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { rescheduleDevice, watchReminders } from '@/services/reminders';
import type { ReminderDoc, WithId } from '@/types';

/**
 * Keeps this device's local notifications in step with the reminder settings of every profile
 * used on it (PLAN.md feature K). Renders nothing. Rescheduling happens on sign-in, profile changes
 * and settings changes, from any device, because the settings sync through Firestore.
 */
export function ReminderScheduler() {
  const { deviceAthletes, activeAthlete } = useActiveAthlete();
  const [byAthlete, setByAthlete] = useState<Record<string, WithId<ReminderDoc>[]>>({});

  const ids = useMemo(() => deviceAthletes.map((a) => a.id).sort().join(','), [deviceAthletes]);

  useEffect(() => {
    if (!ids) return;
    const unsubs = ids.split(',').map((id) => watchReminders(id, (list) => setByAthlete((prev) => ({ ...prev, [id]: list }))));
    return () => unsubs.forEach((u) => u());
  }, [ids]);

  // Debounced, so a burst of changes reschedules once.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const profiles = deviceAthletes.map((a) => ({ athleteId: a.id, name: a.displayName, reminders: byAthlete[a.id] ?? [] }));
      rescheduleDevice(profiles).catch(() => undefined);
    }, 600);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [deviceAthletes, byAthlete]);

  // Tapping a reminder opens its tool when it belongs to the profile that's open.
  const activeId = activeAthlete?.id;
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { athleteId?: string; opens?: string };
      if (data.opens && data.athleteId === activeId) router.push({ pathname: '/tool/[id]', params: { id: data.opens } });
    });
    return () => sub.remove();
  }, [activeId]);

  return null;
}
