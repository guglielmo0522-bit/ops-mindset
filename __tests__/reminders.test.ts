import {
  daysOf,
  formatTime,
  MAX_SCHEDULED,
  planNotifications,
  REMINDERS,
  scheduleFrom,
  scheduleLabel,
  shiftTime,
  toSystemWeekday,
  triggersFor,
} from '@/utils/reminders';

describe('schedules', () => {
  it('stores all seven days as daily, one day as weekly, others as chosen days', () => {
    expect(scheduleFrom([1, 2, 3, 4, 5, 6, 7], '07:30')).toEqual({ kind: 'daily', time: '07:30' });
    expect(scheduleFrom([6], '08:00')).toEqual({ kind: 'weekly', weekday: 6, time: '08:00' });
    expect(scheduleFrom([5, 1, 3, 3], '16:00')).toEqual({ kind: 'days', weekdays: [1, 3, 5], time: '16:00' });
  });

  it('reads the days back from any schedule', () => {
    expect(daysOf({ kind: 'daily', time: '07:00' })).toHaveLength(7);
    expect(daysOf({ kind: 'weekly', weekday: 2, time: '07:00' })).toEqual([2]);
  });

  it('labels schedules in plain words', () => {
    expect(scheduleLabel({ kind: 'daily', time: '07:30' })).toBe('Every day at 7:30 AM');
    expect(scheduleLabel({ kind: 'days', weekdays: [1, 2, 3, 4, 5], time: '16:00' })).toBe('Weekdays at 4:00 PM');
    expect(scheduleLabel({ kind: 'days', weekdays: [6, 7], time: '00:15' })).toBe('Weekends at 12:15 AM');
    expect(scheduleLabel({ kind: 'days', weekdays: [1, 3], time: '12:00' })).toBe('Mon, Wed at 12:00 PM');
  });

  it('moves times in steps and wraps around midnight', () => {
    expect(shiftTime('23:50', 15)).toBe('00:05');
    expect(shiftTime('00:10', -15)).toBe('23:55');
    expect(shiftTime('07:30', 60)).toBe('08:30');
    expect(formatTime('13:05')).toBe('1:05 PM');
  });
});

describe('notification triggers', () => {
  it('converts ISO weekdays (Monday = 1) to the system’s (Sunday = 1)', () => {
    expect(toSystemWeekday(1)).toBe(2);
    expect(toSystemWeekday(6)).toBe(7);
    expect(toSystemWeekday(7)).toBe(1);
  });

  it('uses one daily trigger, or one weekly trigger per chosen day', () => {
    expect(triggersFor({ kind: 'daily', time: '20:00' })).toEqual([{ kind: 'daily', hour: 20, minute: 0 }]);
    expect(triggersFor({ kind: 'days', weekdays: [1, 7], time: '06:45' })).toEqual([
      { kind: 'weekly', weekday: 2, hour: 6, minute: 45 },
      { kind: 'weekly', weekday: 1, hour: 6, minute: 45 },
    ]);
  });
});

describe('planNotifications', () => {
  const reminders = [
    { type: 'bank_review' as const, schedule: { kind: 'daily' as const, time: '07:30' }, enabled: true },
    { type: 'refocus_practice' as const, schedule: { kind: 'days' as const, weekdays: [1, 3] as (1 | 3)[], time: '16:00' }, enabled: true },
    { type: 'reflection' as const, schedule: { kind: 'weekly' as const, weekday: 7 as const, time: '18:00' }, enabled: false },
    { type: 'daily_tip' as const, schedule: { kind: 'daily' as const, time: '09:00' }, enabled: true },
  ];

  it('plans only enabled v1.0 reminders, named for each profile', () => {
    const planned = planNotifications([{ athleteId: 'a1', name: 'Mia', reminders }]);
    expect(planned.map((p) => p.id)).toEqual(['a1.bank_review.0', 'a1.refocus_practice.0', 'a1.refocus_practice.1']);
    expect(planned[0].body).toBe('Mia, take a minute to read your Confidence Bank.');
    expect(planned[0].data).toEqual({ athleteId: 'a1', type: 'bank_review', opens: 'confidence-bank' });
  });

  it('keeps several profiles on one device apart, and stays under the iOS limit', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ athleteId: `a${i}`, name: `Kid${i}`, reminders }));
    const planned = planNotifications(many);
    expect(planned).toHaveLength(MAX_SCHEDULED);
    expect(new Set(planned.map((p) => p.id)).size).toBe(MAX_SCHEDULED);
  });

  it('offers the five v1.0 reminder types (daily tips are Pro)', () => {
    expect(REMINDERS.map((r) => r.type)).toEqual(['bank_review', 'refocus_practice', 'pregame_warmup', 'reflection', 'challenge_checkin']);
  });
});
