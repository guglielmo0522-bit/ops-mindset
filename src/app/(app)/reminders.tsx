import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { ensureNotificationPermission, saveReminder, watchReminders } from '@/services/reminders';
import { minTouchTarget, palette, useTheme } from '@/theme';
import type { ReminderDoc, Weekday, WithId } from '@/types';
import { daysOf, formatTime, REMINDERS, scheduleFrom, scheduleLabel, shiftTime, WEEKDAY_SHORT, type ReminderMeta } from '@/utils/reminders';

const DAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

/** Reminders (PLAN.md feature K): settings sync to every device; each device schedules them locally. */
export default function Reminders() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const [saved, setSaved] = useState<WithId<ReminderDoc>[] | null>(null);
  const [blocked, setBlocked] = useState(false);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchReminders(athleteId, setSaved) : undefined), [athleteId]);

  if (!activeAthlete || !saved) return <Screen>{null}</Screen>;

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <ScreenHeader title="Reminders" subtitle={`For ${activeAthlete.displayName}, on every device they use.`} icon="notifications" />
      {blocked ? (
        <Card>
          <AppText>Notifications are off for OPS Mindset. Turn them on in Settings to get reminders.</AppText>
          <Button label="Open Settings" variant="outline" onPress={() => Linking.openSettings()} />
        </Card>
      ) : null}
      <View style={{ gap: spacing.md }}>
        {REMINDERS.map((meta) => (
          <ReminderCard
            key={meta.type}
            meta={meta}
            saved={saved.find((r) => r.id === meta.type)}
            athleteId={activeAthlete.id}
            onPermissionDenied={() => setBlocked(true)}
          />
        ))}
      </View>
    </Screen>
  );
}

function ReminderCard(props: { meta: ReminderMeta; saved?: WithId<ReminderDoc>; athleteId: string; onPermissionDenied: () => void }) {
  const { meta, saved, athleteId } = props;
  const { colors, spacing, radii } = useTheme();
  const schedule = saved?.schedule ?? scheduleFrom(meta.defaultDays, meta.defaultTime);
  const enabled = saved?.enabled ?? false;
  const days = daysOf(schedule);

  function save(nextDays: Weekday[], time: string, nextEnabled: boolean) {
    if (nextDays.length === 0) return; // At least one day
    saveReminder(athleteId, meta.type, scheduleFrom(nextDays, time), nextEnabled, !saved).catch(() => undefined);
  }

  async function toggle(on: boolean) {
    if (on && !(await ensureNotificationPermission())) props.onPermissionDenied();
    save(days, schedule.time, on);
  }

  return (
    <Card>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{meta.title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {enabled ? scheduleLabel(schedule) : meta.description}
          </AppText>
        </View>
        <Switch
          accessibilityLabel={`${meta.title} reminder`}
          value={enabled}
          onValueChange={toggle}
          trackColor={{ true: palette.orange, false: colors.border }}
          thumbColor={palette.white}
        />
      </View>

      {enabled ? (
        <View style={{ gap: spacing.md }}>
          <View style={[styles.row, { gap: spacing.xs }]} accessibilityLabel="Days">
            {DAYS.map((d) => {
              const on = days.includes(d);
              return (
                <Pressable
                  key={d}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={WEEKDAY_SHORT[d]}
                  onPress={() => save(on ? days.filter((x) => x !== d) : [...days, d], schedule.time, true)}
                  style={[styles.day, { borderRadius: radii.pill, backgroundColor: on ? palette.orange : 'rgba(255,255,255,0.06)', borderColor: on ? palette.orange : colors.border }]}
                >
                  <AppText variant="caption" style={{ color: on ? palette.navy : colors.textSecondary, fontWeight: '700' }}>
                    {WEEKDAY_SHORT[d].slice(0, 2)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <TimeButton label="−1h" onPress={() => save(days, shiftTime(schedule.time, -60), true)} />
            <TimeButton label="−15m" onPress={() => save(days, shiftTime(schedule.time, -15), true)} />
            <AppText variant="h3" style={styles.time} accessibilityLabel={`Time ${formatTime(schedule.time)}`}>
              {formatTime(schedule.time)}
            </AppText>
            <TimeButton label="+15m" onPress={() => save(days, shiftTime(schedule.time, 15), true)} />
            <TimeButton label="+1h" onPress={() => save(days, shiftTime(schedule.time, 60), true)} />
          </View>
        </View>
      ) : null}
    </Card>
  );
}

function TimeButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors, radii } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label.replace('m', ' minutes').replace('h', ' hour')}
      onPress={onPress}
      style={({ pressed }) => [styles.timeButton, { borderRadius: radii.md, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
    >
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  day: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  time: { flex: 1, textAlign: 'center' },
  timeButton: { minWidth: 48, minHeight: minTouchTarget - 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
