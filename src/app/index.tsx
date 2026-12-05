import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { APP_NAME } from '@/constants/app';
import { minTouchTarget, useTheme } from '@/theme';

/** Temporary welcome screen that previews the design system until onboarding is built. */
export default function Welcome() {
  const { colors, typography, spacing, radii, mode } = useTheme();
  const practice = mode('practice');
  const game = mode('game');

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <View style={[styles.logoCard, { borderRadius: radii.lg, padding: spacing.lg }]}>
        <Image
          source={require('@/assets/images/splash-icon.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Optimal Performance Solutions logo"
        />
      </View>
      <Text style={[typography.display, { color: colors.text, marginTop: spacing.xl }]}>{APP_NAME}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' }]}>
        Master your mind. Master your game.
      </Text>

      <View style={[styles.row, { marginTop: spacing.xxl, gap: spacing.md }]}>
        <Pressable
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: practice.headerBackground, borderRadius: radii.md }]}
        >
          <Text style={[typography.button, { color: practice.onHeader }]}>Practice</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: game.headerBackground, borderRadius: radii.md }]}
        >
          <Text style={[typography.button, { color: game.accent }]}>Game</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        style={[styles.button, styles.wide, { backgroundColor: colors.primary, borderRadius: radii.md, marginTop: spacing.md }]}
      >
        <Text style={[typography.button, { color: colors.onPrimary }]}>Get started</Text>
      </Pressable>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.lg }]}>
        Design system preview — temporary screen
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoCard: { backgroundColor: '#FFFFFF' },
  logo: { width: 240, height: 133 },
  row: { flexDirection: 'row' },
  button: { minHeight: minTouchTarget, minWidth: 140, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  wide: { minWidth: 292 },
});
