import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, DeleteAccountButton, Screen } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { watchOwnedAthletes } from '@/services/family';
import { minTouchTarget, useTheme } from '@/theme';
import type { AthleteDoc, WithId } from '@/types';

/** Temporary signed-in home. Replaced by the profile picker and Home dashboard in later groups. */
export default function Home() {
  const { user, account, adminRole } = useAuth();
  return (
    <Screen
      footer={
        <>
          <Button label="Sign out" variant="outline" onPress={() => signOut()} />
          <DeleteAccountButton isParent={account?.accountType === 'parent'} />
        </>
      }
    >
      <AppText variant="h1">You’re signed in</AppText>
      <AppText color="textSecondary">{user?.email}</AppText>
      <AppText variant="bodySmall" color="textMuted">
        Account: {account?.accountType}
        {account?.accountType === 'teen' ? ` · parent link ${account.linkStatus}` : ''}
      </AppText>
      {adminRole ? (
        <AppText variant="bodySmall" color="textMuted">
          Role: {adminRole}
        </AppText>
      ) : null}
      {account?.accountType === 'parent' && user ? <ParentAthletes uid={user.uid} /> : null}
    </Screen>
  );
}

function ParentAthletes({ uid }: { uid: string }) {
  const { colors, radii, spacing } = useTheme();
  const [athletes, setAthletes] = useState<WithId<AthleteDoc>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () => watchOwnedAthletes(uid, setAthletes, () => setError('We couldn’t load your athletes. Check your connection.')),
    [uid],
  );

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="h2">Your athletes</AppText>
      {error ? <AppText color="error">{error}</AppText> : null}
      {athletes?.length === 0 ? (
        <AppText color="textSecondary">Add your first athlete to get started.</AppText>
      ) : null}
      {athletes?.map((a) => (
        <Pressable
          key={a.id}
          accessibilityRole="button"
          accessibilityLabel={`${a.displayName}, ${a.sport}`}
          onPress={() => router.push({ pathname: '/athlete/[athleteId]', params: { athleteId: a.id } })}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.md, padding: spacing.lg }]}
        >
          <AppText variant="h3">{a.displayName}</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {a.sport}
            {a.kind === 'child' ? ' · under 13' : ''}
          </AppText>
        </Pressable>
      ))}
      <Button label="Add an athlete under 13" variant="secondary" onPress={() => router.push('/add-child')} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: minTouchTarget, borderWidth: 1 },
});
