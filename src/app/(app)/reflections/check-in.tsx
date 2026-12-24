import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, ChoiceChips, Screen, ScreenHeader, TextField } from '@/components';
import { EMOTIONS, QUICK_CHECK_IN_INTRO } from '@/content/reflection';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { startReflection } from '@/services/reflections';
import { minTouchTarget, useTheme } from '@/theme';
import { addDays, toLocalDate } from '@/utils/dates';
import { cleanGoalText } from '@/utils/goals';
import { REFLECTION_LIMITS } from '@/utils/reflections';

const WHEN = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
] as const;

/** Quick post-game check-in (Ch. 9): emotions only, no analysis. The full reflection comes later. */
export default function CheckIn() {
  const { spacing, colors, radii } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const saved = useSaved();
  const [when, setWhen] = useState<'today' | 'yesterday' | null>('today');
  const [felt, setFelt] = useState<string[]>([]);
  const [note, setNote] = useState('');
  if (!activeAthlete) return <Screen>{null}</Screen>;

  function save(reflectNow: boolean) {
    if (!activeAthlete) return;
    const today = toLocalDate();
    const cleanNote = cleanGoalText(note, REFLECTION_LIMITS.noteMax);
    const id = startReflection(activeAthlete.id, when === 'yesterday' ? addDays(today, -1) : today, {
      emotions: felt,
      ...(cleanNote ? { note: cleanNote } : {}),
    });
    saved('Check-in saved', 'checkIn');
    if (reflectNow) router.replace({ pathname: '/reflections/[id]', params: { id } });
    else router.back();
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Save, reflect later" onPress={() => save(false)} disabled={felt.length === 0} />
          <Button label="I’m ready to reflect now" variant="outline" onPress={() => save(true)} disabled={felt.length === 0} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Quick check-in" subtitle="How do you feel after the game?" icon="clipboard" />
      <AppText color="textSecondary">{QUICK_CHECK_IN_INTRO}</AppText>
      <ChoiceChips label="When was the game?" options={WHEN} value={when} onChange={setWhen} />
      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" color="textSecondary">
          I feel… (pick any)
        </AppText>
        <View style={[styles.wrap, { gap: spacing.sm }]}>
          {EMOTIONS.map((e) => {
            const on = felt.includes(e);
            return (
              <Pressable
                key={e}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={e}
                onPress={() => setFelt(on ? felt.filter((x) => x !== e) : [...felt, e])}
                style={[
                  styles.chip,
                  {
                    borderRadius: radii.pill,
                    paddingHorizontal: spacing.lg,
                    backgroundColor: on ? colors.secondary : colors.surface,
                    borderColor: on ? colors.secondary : colors.border,
                  },
                ]}
              >
                <AppText variant="bodySmall" style={{ color: on ? colors.onSecondary : colors.text, fontWeight: on ? '700' : '400' }}>
                  {e}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
      <TextField
        label="Anything else? (optional)"
        value={note}
        onChangeText={setNote}
        maxLength={REFLECTION_LIMITS.noteMax}
        multiline
        placeholder="One line is enough."
      />
      <AppText variant="bodySmall" color="textMuted">
        Tip: turn on the Keeps & Tweaks reminder in More → Reminders to be prompted the next day.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: minTouchTarget - 8, borderWidth: 1.5, justifyContent: 'center' },
});
