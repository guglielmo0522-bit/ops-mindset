import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

/** Temporary welcome screen until onboarding and sign-in are built. */
export default function Welcome() {
  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/images/splash-icon.png')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="Optimal Performance Solutions logo"
      />
      <Text style={styles.title}>OPS Mindset</Text>
      <Text style={styles.subtitle}>Master your mind. Master your game.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA', padding: 24 },
  logo: { width: 280, height: 155 },
  title: { marginTop: 24, fontSize: 32, fontWeight: '700', color: '#0F172A' },
  subtitle: { marginTop: 8, fontSize: 16, color: '#2F2927' },
});
