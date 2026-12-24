import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { GameProvider } from '@/providers/GameProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { configureNotifications } from '@/services/reminders';
import { fontAssets, ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();
configureNotifications();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Fonts are bundled, so this resolves almost instantly. If loading fails we fall back to system fonts.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider>
      <ToastProvider>
        <GameProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </GameProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

function RootStack() {
  const { scheme, colors } = useTheme();
  const { initializing, user, emailVerified, account } = useAuth();

  const signedIn = !!user;
  const ready = signedIn && emailVerified;
  // Keep the splash up while a verified user's account record loads.
  const loading = initializing || (ready && account === undefined);

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !emailVerified}>
          <Stack.Screen name="verify-email" />
        </Stack.Protected>
        <Stack.Protected guard={ready && account === null}>
          <Stack.Screen name="finish-setup" />
        </Stack.Protected>
        <Stack.Protected guard={ready && !!account}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
