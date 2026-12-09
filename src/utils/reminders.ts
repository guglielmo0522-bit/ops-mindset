/**
 * Reminder logic (PLAN.md feature K), free of native imports so it can be unit-tested.
 * Settings sync in athletes/{id}/reminders/{type}; each device turns them into local notifications.
 */
import type { LocalTime, ReminderSchedule, ReminderType, Weekday } from '@/types';

/** v1.0 reminder types (daily tips are Pro). */
export type FreeReminderType = Exclude<ReminderType, 'daily_tip'>;

export interface ReminderMeta {
  type: FreeReminderType;
  title: string;
  description: string;
  /** Suggested schedule when first switched on. */
  defaultDays: Weekday[];
  defaultTime: LocalTime;
  /** Notification text. `{name}` is the athlete's first name. */
  notification: { title: string; body: string };
  /** Where tapping the notification goes (an exercise id), if anywhere. */
  opens?: string;
}

const EVERY_DAY: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

export const REMINDERS: readonly ReminderMeta[] = [
  {
    type: 'bank_review',
    title: 'Confidence Bank review',
    description: 'Read your Confidence Bank before training or competing.',
    defaultDays: EVERY_DAY,
    defaultTime: '07:30',
    notification: { title: 'Confidence Bank', body: '{name}, take a minute to read your Confidence Bank.' },
    opens: 'confidence-bank',
  },
  {
    type: 'refocus_practice',
    title: 'Refocus practice',
    description: 'Rehearse your cue word, physical reset or reset breath.',
    defaultDays: [1, 3, 5],
    defaultTime: '16:00',
    notification: { title: 'Refocus practice', body: '{name}, rehearse your refocus technique once today.' },
    opens: 'focus-refocus',
  },
  {
    type: 'pregame_warmup',
    title: 'Pre-game mental warm-up',
    description: 'Run your mental warm-up before competition.',
    defaultDays: [6],
    defaultTime: '08:00',
    notification: { title: 'Pre-game warm-up', body: '{name}, time to warm up your mind. Start your routine.' },
    opens: 'pregame-routine',
  },
  {
    type: 'reflection',
    title: 'Keeps & Tweaks reflection',
    description: 'Reflect the day after a game, once emotions have settled.',
    defaultDays: [7],
    defaultTime: '18:00',
    notification: { title: 'Keeps & Tweaks', body: '{name}, what will you keep, and what will you tweak?' },
    opens: 'keeps-tweaks',
  },
  {
    type: 'challenge_checkin',
    title: 'Challenge check-in',
    description: 'Your daily check-in for a Commitment Challenge.',
    defaultDays: EVERY_DAY,
    defaultTime: '20:00',
    notification: { title: 'Challenge check-in', body: '{name}, how did today go with your challenge?' },
  },
];

export function reminderMeta(type: ReminderType): ReminderMeta | undefined {
  return REMINDERS.find((r) => r.type === type);
}

/** All seven days → daily; one day → weekly; otherwise the chosen days. Days are sorted and unique. */
export function scheduleFrom(days: Weekday[], time: LocalTime): ReminderSchedule {
  const unique = [...new Set(days)].sort((a, b) => a - b) as Weekday[];
  if (unique.length === 7) return { kind: 'daily', time };
  if (unique.length === 1) return { kind: 'weekly', weekday: unique[0], time };
  return { kind: 'days', weekdays: unique, time };
}

export function daysOf(schedule: ReminderSchedule): Weekday[] {
  if (schedule.kind === 'daily') return [...EVERY_DAY];
  if (schedule.kind === 'weekly') return [schedule.weekday];
  return [...schedule.weekdays];
}

export function parseTime(time: LocalTime): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: Math.min(23, Math.max(0, h || 0)), minute: Math.min(59, Math.max(0, m || 0)) };
}

export function formatTime(time: LocalTime): string {
  const { hour, minute } = parseTime(time);
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Moves a time by whole minutes, wrapping around midnight. */
export function shiftTime(time: LocalTime, minutes: number): LocalTime {
  const { hour, minute } = parseTime(time);
  const total = (((hour * 60 + minute + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export const WEEKDAY_SHORT: Record<Weekday, string> = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat', 7: 'Sun' };

export function scheduleLabel(schedule: ReminderSchedule): string {
  const days = daysOf(schedule);
  const when =
    days.length === 7
      ? 'Every day'
      : days.join(',') === '1,2,3,4,5'
        ? 'Weekdays'
        : days.join(',') === '6,7'
          ? 'Weekends'
          : days.map((d) => WEEKDAY_SHORT[d]).join(', ');
  return `${when} at ${formatTime(schedule.time)}`;
}

/** ISO weekday (1 = Monday) → the notification system's weekday (1 = Sunday). */
export function toSystemWeekday(day: Weekday): number {
  return (day % 7) + 1;
}

export type TriggerSpec = { kind: 'daily'; hour: number; minute: number } | { kind: 'weekly'; weekday: number; hour: number; minute: number };

/** One repeating trigger for daily schedules, one weekly trigger per chosen day otherwise. */
export function triggersFor(schedule: ReminderSchedule): TriggerSpec[] {
  const { hour, minute } = parseTime(schedule.time);
  if (schedule.kind === 'daily') return [{ kind: 'daily', hour, minute }];
  return daysOf(schedule).map((d) => ({ kind: 'weekly', weekday: toSystemWeekday(d), hour, minute }));
}

/** iOS keeps at most 64 pending local notifications per app; stay under it. */
export const MAX_SCHEDULED = 60;

export interface PlannedNotification {
  id: string;
  title: string;
  body: string;
  data: { athleteId: string; type: FreeReminderType; opens?: string };
  trigger: TriggerSpec;
}

/** Turns the enabled reminders of the profiles on this device into notifications to schedule. */
export function planNotifications(
  profiles: { athleteId: string; name: string; reminders: { type: ReminderType; schedule: ReminderSchedule; enabled: boolean }[] }[],
): PlannedNotification[] {
  const out: PlannedNotification[] = [];
  for (const p of profiles) {
    for (const r of p.reminders) {
      const meta = reminderMeta(r.type);
      if (!r.enabled || !meta) continue;
      triggersFor(r.schedule).forEach((trigger, i) => {
        out.push({
          id: `${p.athleteId}.${r.type}.${i}`,
          title: meta.notification.title,
          body: meta.notification.body.replace('{name}', p.name),
          data: { athleteId: p.athleteId, type: meta.type, opens: meta.opens },
          trigger,
        });
      });
    }
  }
  return out.slice(0, MAX_SCHEDULED);
}
