import { Stack } from 'expo-router';

import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme';

export default function AppLayout() {
  const { colors } = useTheme();
  const { account } = useAuth();
  const isParent = account?.accountType === 'parent';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      {/* Parent area. Device authentication (Face ID / passcode) is added with the profile picker. */}
      <Stack.Protected guard={isParent}>
        <Stack.Screen name="add-child" />
        <Stack.Screen name="athlete/[athleteId]" />
      </Stack.Protected>
    </Stack>
  );
}
