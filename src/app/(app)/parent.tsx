import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, DeleteAccountButton, ProfileCard, Screen } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { useTheme } from '@/theme';
import { athleteDetail } from '@/utils/athletes';

/** Parent area home: manage athletes and the account. Opened with a device check; Done locks it again. */
export default function ParentHome() {
  const { spacing } = useTheme();
  const { user } = useAuth();
  const { athletes, lockParentArea, deviceUnlocked } = useActiveAthlete();

  return (
    <Screen
      footer={
        <>
          <Button label="Done" onPress={lockParentArea} />
          <Button label="Sign out" variant="outline" onPress={() => signOut()} />
          <DeleteAccountButton isParent />
        </>
      }
    >
      <AppText variant="h1">Parent area</AppText>
      <AppText color="textSecondary">{user?.email}</AppText>
      {deviceUnlocked ? (
        <AppText variant="bodySmall" color="error">
          This device has no passcode, so anyone holding it can open this area. Set a passcode in the device settings.
        </AppText>
      ) : null}

      <AppText variant="h2">Your athletes</AppText>
      {athletes?.length === 0 ? (
        <AppText color="textSecondary">Add your first athlete to get started.</AppText>
      ) : null}
      <View style={{ gap: spacing.md }}>
        {athletes?.map((a) => (
          <ProfileCard
            key={a.id}
            name={a.displayName}
            detail={athleteDetail(a)}
            onPress={() => router.push({ pathname: '/athlete/[athleteId]', params: { athleteId: a.id } })}
          />
        ))}
      </View>
      <Button label="Add an athlete under 13" variant="secondary" onPress={() => router.push('/add-child')} />
    </Screen>
  );
}
