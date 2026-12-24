import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components';
import { useSaved } from '@/hooks/useSaved';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { logRefocus, watchFocusPlan } from '@/services/refocus';
import { gradients, palette, useTheme } from '@/theme';
import type { FocusPlanDoc } from '@/types';
import { toLocalDate } from '@/utils/dates';
import { feedback } from '@/utils/feedback';
import { resetSteps } from '@/utils/refocus';

/**
 * The in-the-moment reset (Ch. 5): breathe, physical reset, cue word. One big step at a time, tap anywhere to go on.
 * Built to work in a few seconds, offline, with almost nothing to read.
 */
export default function Reset() {
  const { spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  const saved = useSaved();
  const [plan, setPlan] = useState<FocusPlanDoc | null | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const athleteId = activeAthlete?.id;

  useEffect(() => (athleteId ? watchFocusPlan(athleteId, setPlan) : undefined), [athleteId]);
  if (!athleteId || plan === undefined) return <View style={[styles.flex, { backgroundImage: gradients.game }]} />;

  const steps = resetSteps(plan);
  const done = index >= steps.length;

  function next() {
    // The cue word lands with a firmer tap than the steps before it.
    if (steps[index + 1]?.key === 'cue') feedback.impact();
    else feedback.tap();
    setIndex((i) => i + 1);
  }

  function finish(worked: boolean | null) {
    if (athleteId && worked !== null) {
      logRefocus(athleteId, { date: toLocalDate(), used: true, worked });
      saved('Reset logged', 'reset');
    }
    router.back();
  }

  if (done) {
    return (
      <SafeAreaView style={[styles.flex, styles.center, { backgroundImage: gradients.game, padding: spacing.xl, gap: spacing.lg }]}>
        <AppText variant="display" center style={{ color: palette.orange }}>
          Back in it
        </AppText>
        <AppText center style={{ color: palette.textOnDarkSecondary }}>
          Did it help?
        </AppText>
        <View style={{ alignSelf: 'stretch', gap: spacing.sm }}>
          <Button label="Yes, I’m back" onPress={() => finish(true)} />
          <Button label="Not really" variant="outline" onPress={() => finish(false)} />
          <Button label="Skip" variant="ghost" onPress={() => finish(null)} />
        </View>
      </SafeAreaView>
    );
  }

  const step = steps[index];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${step.title}. ${step.detail}. Tap to continue.`}
      onPress={next}
      style={[styles.flex, { backgroundImage: gradients.game }]}
    >
      <SafeAreaView style={[styles.flex, styles.center, { padding: spacing.xl, gap: spacing.lg }]}>
        <AppText variant="label" style={{ color: palette.slate }}>
          {index + 1} of {steps.length}
        </AppText>
        <AppText variant="display" center style={{ color: step.key === 'cue' ? palette.orange : palette.white, fontSize: 48, lineHeight: 56 }}>
          {step.title}
        </AppText>
        <AppText variant="h3" center style={{ color: palette.textOnDarkSecondary }}>
          {step.detail}
        </AppText>
        <AppText variant="caption" style={{ color: palette.slate, position: 'absolute', bottom: spacing.xl }}>
          Tap anywhere
        </AppText>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
});
