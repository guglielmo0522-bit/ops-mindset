import { Stack } from 'expo-router';

import { AppText, Button, Screen } from '@/components';
import { TEEN_LINK } from '@/constants/policy';
import { ActiveAthleteProvider, useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { ReminderScheduler } from '@/providers/ReminderScheduler';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { useTheme } from '@/theme';

export default function AppLayout() {
  const { user } = useAuth();
  return (
    <ActiveAthleteProvider key={user?.uid}>
      <ReminderScheduler />
      <AppStack />
    </ActiveAthleteProvider>
  );
}

/**
 * Who sees what:
 * - Teens waiting for a parent (only when TEEN_LINK.parentApprovalRequired): the link screen only.
 * - Parents: "Who's training?" picker until a profile is chosen; the parent area needs a device check.
 * - Any athlete profile (child, teen, adult): onboarding once, then the tabs.
 */
function AppStack() {
  const { colors } = useTheme();
  const { account, adminRole } = useAuth();
  const { ready, activeAthlete, parentUnlocked, loadError } = useActiveAthlete();
  const isParent = account?.accountType === 'parent';
  const teenLocked = TEEN_LINK.parentApprovalRequired && account?.accountType === 'teen' && account.linkStatus !== 'approved';

  if (!ready) {
    return (
      <Screen footer={loadError ? <Button label="Sign out" variant="ghost" onPress={() => signOut()} /> : undefined}>
        {loadError ? <AppText color="error">{loadError}</AppText> : null}
      </Screen>
    );
  }

  const onboarded = !!activeAthlete?.onboardingCompletedAt;
  // Adults and teens set up their own profile during onboarding (a teen linked through a parent already has one);
  // children's profiles are made by the parent.
  const ownsProfile = account?.accountType === 'adult' || account?.accountType === 'teen';
  const needsOnboarding = !teenLocked && (activeAthlete ? !onboarded : ownsProfile);
  const inAthleteSpace = !teenLocked && !!activeAthlete && onboarded;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={teenLocked}>
        <Stack.Screen name="teen-link" />
      </Stack.Protected>
      <Stack.Protected guard={isParent && !activeAthlete}>
        <Stack.Screen name="profile-picker" />
      </Stack.Protected>
      <Stack.Protected guard={needsOnboarding}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={inAthleteSpace}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="commitment" options={{ presentation: 'modal' }} />
        <Stack.Screen name="tool/[id]" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="goals/index" />
        <Stack.Screen name="goals/new" />
        <Stack.Screen name="session/[mode]" />
        <Stack.Screen name="reflections/index" />
        <Stack.Screen name="reflections/check-in" />
        <Stack.Screen name="reflections/[id]" />
        <Stack.Screen name="bank/index" />
        <Stack.Screen name="bank/drainers" />
        <Stack.Screen name="bank/withdraw" />
        <Stack.Screen name="refocus/index" />
        <Stack.Screen name="pregame/index" />
        <Stack.Screen name="pregame/edit" />
        <Stack.Screen name="pregame/run" />
        <Stack.Screen name="challenges/[id]" />
        <Stack.Screen name="refocus/plan" />
        <Stack.Screen name="refocus/reset" options={{ animation: 'fade' }} />
      </Stack.Protected>
      {/* Parent area: unlocked with Face ID, Touch ID or the passcode; locks when the app is backgrounded. */}
      <Stack.Protected guard={!!adminRole}>
        <Stack.Screen name="admin/index" />
        <Stack.Screen name="admin/tips" />
        <Stack.Screen name="admin/users" />
        <Stack.Screen name="admin/messages" />
      </Stack.Protected>
      <Stack.Protected guard={!!account && !teenLocked}>
        <Stack.Screen name="messages" />
      </Stack.Protected>
      <Stack.Protected guard={isParent && parentUnlocked}>
        <Stack.Screen name="parent" />
        <Stack.Screen name="add-child" />
        <Stack.Screen name="athlete/[athleteId]" />
        <Stack.Screen name="approve-teen" />
      </Stack.Protected>
    </Stack>
  );
}
