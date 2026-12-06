import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, DeleteAccountButton, MarketingOptInSetting, ProfileCard, Screen, TeenRequests } from '@/components';
import { useActiveAthlete } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { watchLinkedTeens } from '@/services/teenLinks';
import { useTheme } from '@/theme';
import type { AthleteDoc, WithId } from '@/types';
import { athleteDetail } from '@/utils/athletes';

/** Parent area home: manage athletes and the account. Opened with a device check; Done locks it again. */
export default function ParentHome() {
  const { spacing } = useTheme();
  const { user } = useAuth();
  const { athletes, lockParentArea, deviceUnlocked } = useActiveAthlete();
  const [teens, setTeens] = useState<WithId<AthleteDoc>[]>([]);
  const uid = user?.uid;
  useEffect(() => (uid ? watchLinkedTeens(uid, setTeens) : undefined), [uid]);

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

      {user?.email ? <TeenRequests email={user.email} /> : null}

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

      <AppText variant="h2">Linked teens</AppText>
      {teens.length === 0 ? (
        <AppText color="textSecondary">
          Teens 13 to 17 sign up on their own device and send you a request. It appears here, or use the code from
          their email.
        </AppText>
      ) : null}
      <View style={{ gap: spacing.md }}>
        {teens.map((t) => (
          <ProfileCard
            key={t.id}
            name={t.displayName}
            detail={athleteDetail(t)}
            onPress={() => router.push({ pathname: '/athlete/[athleteId]', params: { athleteId: t.id } })}
          />
        ))}
      </View>
      <Button label="Enter a code" variant="outline" onPress={() => router.push('/approve-teen')} />

      <AppText variant="h2">Email</AppText>
      <MarketingOptInSetting />
    </Screen>
  );
}
