import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, DeleteAccountButton, IconRow, Screen, ScreenHeader } from '@/components';
import { CRISIS_RESOURCE, DISCLAIMER } from '@/constants/policy';
import { levelLabel } from '@/content/sports';
import { deviceAuthMessage, useActiveAthlete, useOpenParentArea } from '@/providers/ActiveAthleteProvider';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { minTouchTarget, palette, useTheme } from '@/theme';

/** More: profile, Commitment, profiles and parent area (parents), support, account. */
export default function More() {
  const { spacing, radii } = useTheme();
  const { user, account, adminRole } = useAuth();
  const { activeAthlete, leaveAthlete } = useActiveAthlete();
  const parentArea = useOpenParentArea();
  const [message, setMessage] = useState<string | null>(null);
  const isParent = account?.accountType === 'parent';

  async function switchProfile() {
    setMessage(null);
    setMessage(deviceAuthMessage(await leaveAthlete()));
  }

  const name = activeAthlete?.displayName ?? '';
  const detail = [activeAthlete?.sport, levelLabel(activeAthlete?.level), activeAthlete?.position].filter(Boolean).join(' · ');
  const error = message ?? parentArea.message;

  return (
    <Screen edges={['top']}>
      <ScreenHeader title="More" subtitle="Profile and settings." />

      <Card>
        <View style={[styles.row, { gap: spacing.md }]}>
          <View style={[styles.avatar, { borderRadius: radii.pill, backgroundColor: palette.orange }]}>
            <AppText variant="h2" style={{ color: palette.navy }}>
              {name.slice(0, 1).toUpperCase()}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="h2">{name}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {detail}
            </AppText>
          </View>
        </View>
        {account?.accountType === 'teen' ? (
          <AppText variant="caption" color="textMuted">
            Linked to your parent. They see your progress, not your journal or reflections.
          </AppText>
        ) : null}
      </Card>

      <View style={{ gap: spacing.sm }}>
        <IconRow icon="document-text" title="My Mental Game Commitment" onPress={() => router.push('/commitment')} />
        {isParent ? (
          <>
            <IconRow icon="people" title="Switch profile" subtitle="Needs Face ID or your passcode" onPress={switchProfile} />
            <IconRow icon="shield-checkmark" title="Parent area" subtitle="Athletes, consent and your account" onPress={parentArea.open} />
          </>
        ) : null}
        <IconRow
          icon="call"
          title={`Need to talk to someone? ${CRISIS_RESOURCE.phone}`}
          subtitle={`${CRISIS_RESOURCE.label}: call or text, free, 24/7`}
          onPress={() => Linking.openURL(`tel:${CRISIS_RESOURCE.phone}`)}
        />
      </View>

      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}

      {!isParent ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color="textMuted">
            Account
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {user?.email}
            {adminRole ? ` · ${adminRole}` : ''}
          </AppText>
          <Button label="Sign out" variant="outline" onPress={() => signOut()} />
          <DeleteAccountButton />
        </View>
      ) : null}

      <AppText variant="caption" color="textMuted">
        {DISCLAIMER}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  avatar: { width: minTouchTarget + 8, height: minTouchTarget + 8, alignItems: 'center', justifyContent: 'center' },
});
