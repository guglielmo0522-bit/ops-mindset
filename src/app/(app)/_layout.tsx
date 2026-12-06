import { Stack } from 'expo-router';

import { AppText, Button, Screen } from '@/components';
import { ActiveAthleteProvider, useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { useTheme } from '@/theme';

export default function AppLayout() {
  const { user } = useAuth();
  return (
    <ActiveAthleteProvider key={user?.uid}>
      <AppStack />
    </ActiveAthleteProvider>
  );
}

/**
 * Parent accounts: "Who's training?" picker → the athlete's space; the parent area needs a device check.
 * Teen and adult accounts: their own space (onboarding and Home come in later groups).
 */
function AppStack() {
  const { colors } = useTheme();
  const { account } = useAuth();
  const { ready, activeAthlete, parentUnlocked, loadError } = useActiveAthlete();
  const isParent = account?.accountType === 'parent';
  const teenLocked = account?.accountType === 'teen' && account.linkStatus !== 'approved';

  if (isParent && !ready) {
    return (
      <Screen footer={loadError ? <Button label="Sign out" variant="ghost" onPress={() => signOut()} /> : undefined}>
        {loadError ? <AppText color="error">{loadError}</AppText> : null}
      </Screen>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!isParent && !teenLocked}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      {/* Teens can't use the app until a parent approves the link. */}
      <Stack.Protected guard={teenLocked}>
        <Stack.Screen name="teen-link" />
      </Stack.Protected>
      <Stack.Protected guard={isParent && !activeAthlete}>
        <Stack.Screen name="profile-picker" />
      </Stack.Protected>
      <Stack.Protected guard={isParent && !!activeAthlete}>
        <Stack.Screen name="training" />
      </Stack.Protected>
      {/* Parent area: unlocked with Face ID, Touch ID or the passcode; locks when the app is backgrounded. */}
      <Stack.Protected guard={isParent && parentUnlocked}>
        <Stack.Screen name="parent" />
        <Stack.Screen name="add-child" />
        <Stack.Screen name="athlete/[athleteId]" />
        <Stack.Screen name="approve-teen" />
      </Stack.Protected>
    </Stack>
  );
}
