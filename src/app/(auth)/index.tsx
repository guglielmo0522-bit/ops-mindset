import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Screen } from '@/components';
import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/theme';

export default function Welcome() {
  const { spacing, radii } = useTheme();
  return (
    <Screen
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/(auth)/age')} />
          <Button label="I already have an account" variant="ghost" onPress={() => router.push('/(auth)/sign-in')} />
        </>
      }
    >
      <View style={[styles.hero, { gap: spacing.md }]}>
        <View style={[styles.logoCard, { borderRadius: radii.lg, padding: spacing.lg }]}>
          <Image
            source={require('@/assets/images/splash-icon.png')}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel="Optimal Performance Solutions logo"
          />
        </View>
        <AppText variant="display" center>
          {APP_NAME}
        </AppText>
        <AppText color="textSecondary" center>
          Train the third pillar. Build confidence, focus and a game-day mindset you can trust.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoCard: { backgroundColor: '#FFFFFF' },
  logo: { width: 240, height: 133 },
});
