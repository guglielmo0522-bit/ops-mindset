import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Screen } from '@/components';
import { AAR } from '@/content/intro';
import { levelLabel } from '@/content/sports';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { minTouchTarget, palette, useTheme } from '@/theme';

/** Home dashboard (PLAN.md Phase 2). Streaks, goals and today's plan fill in as Phase 3 features land. */
export default function Home() {
  const { colors, radii, spacing } = useTheme();
  const { activeAthlete } = useActiveAthlete();
  if (!activeAthlete) return <Screen>{null}</Screen>;

  const card = { gap: spacing.sm, padding: spacing.lg, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface };
  const detail = [activeAthlete.sport, levelLabel(activeAthlete.level), activeAthlete.position].filter(Boolean).join(' · ');
  const signedAt = activeAthlete.commitmentSignedAt?.toDate();

  return (
    <Screen>
      <View style={[styles.header, { gap: spacing.md }]}>
        <View style={styles.flex}>
          <AppText variant="h1">Hi, {activeAthlete.displayName}</AppText>
          <AppText color="textSecondary">{detail}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Account and profiles"
          onPress={() => router.push('/account')}
          style={[styles.iconButton, { borderRadius: radii.pill, backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="person-circle-outline" size={28} color={colors.icon} />
        </Pressable>
      </View>

      {activeAthlete.kind === 'child' ? (
        <AppText variant="bodySmall" color="textMuted">
          Your parent can see what you write in OPS Mindset.
        </AppText>
      ) : null}

      <View style={card}>
        <AppText variant="h3">Training or competing today?</AppText>
        <View style={[styles.row, { gap: spacing.sm }]}>
          <ModeButton label="Practice" background={palette.blue} color={palette.white} />
          <ModeButton label="Game" background={palette.navy} color={palette.orange} />
        </View>
      </View>

      <View style={card}>
        <AppText variant="label" color="textMuted">
          EVERY EXERCISE
        </AppText>
        {AAR.map((a) => (
          <AppText key={a.key}>
            <AppText style={{ fontWeight: '700' }}>{a.title}: </AppText>
            {a.body}
          </AppText>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reread your Mental Game Commitment"
        onPress={() => router.push('/commitment')}
        style={({ pressed }) => [card, { opacity: pressed ? 0.85 : 1 }]}
      >
        <AppText variant="h3">Your Mental Game Commitment</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {signedAt ? `Signed ${signedAt.toLocaleDateString(undefined, { dateStyle: 'long' })}. ` : ''}Tap to reread it.
        </AppText>
      </Pressable>
    </Screen>
  );
}

function ModeButton({ label, background, color }: { label: string; background: string; color: string }) {
  const { radii } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} mode`}
      onPress={() => router.push('/train')}
      style={({ pressed }) => [styles.mode, { backgroundColor: background, borderRadius: radii.md, opacity: pressed ? 0.85 : 1 }]}
    >
      <AppText variant="button" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
  row: { flexDirection: 'row' },
  iconButton: { width: minTouchTarget, height: minTouchTarget, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  mode: { flex: 1, minHeight: minTouchTarget + 8, alignItems: 'center', justifyContent: 'center' },
});
