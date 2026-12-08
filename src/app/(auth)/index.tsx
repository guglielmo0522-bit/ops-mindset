import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Screen } from '@/components';
import { APP_NAME } from '@/constants/app';
import { palette, useTheme } from '@/theme';

/** Welcome / sign up (OPS screen preview): logo, tagline, Get started, Log in. */
export default function Welcome() {
  const { spacing } = useTheme();
  return (
    <Screen
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/(auth)/age')} />
          <Button label="Log in" variant="outline" onPress={() => router.push('/(auth)/sign-in')} />
        </>
      }
    >
      <View style={[styles.hero, { gap: spacing.lg }]}>
        <Image
          source={require('@/assets/images/ops-logo.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Optimal Performance Solutions logo"
        />
        <AppText variant="display" center>
          {APP_NAME}
        </AppText>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="h2" center>
            Train your mind.
          </AppText>
          <AppText variant="h2" center style={{ color: palette.orange }}>
            Elevate your game.
          </AppText>
        </View>
        <AppText color="textSecondary" center>
          Mental performance training for athletes: confidence, focus and a game-day mindset you can trust.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 300, height: 165 },
});
