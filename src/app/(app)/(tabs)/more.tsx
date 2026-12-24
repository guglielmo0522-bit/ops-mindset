import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText, Button, Card, DeleteAccountButton, ExportDataButton, IconRow, Screen, ScreenHeader } from '@/components';
import { DISCLAIMER } from '@/constants/policy';
import { levelLabel } from '@/content/sports';
import { deviceAuthMessage, useActiveAthlete, useOpenParentArea } from '@/providers/ActiveAthleteProvider';
import { useMessages } from '@/hooks/useMessages';
import { useAuth } from '@/providers/AuthProvider';
import { useGame } from '@/providers/GameProvider';
import { signOut } from '@/services/auth';
import { minTouchTarget, palette, useTheme } from '@/theme';

/** More: profile, Commitment, profiles and parent area (parents), account. */
export default function More() {
  const { spacing, radii } = useTheme();
  const { user, account, adminRole } = useAuth();
  const { activeAthlete, leaveAthlete } = useActiveAthlete();
  const { unread } = useMessages();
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
        {account?.accountType === 'teen' && account.linkStatus === 'approved' ? (
          <AppText variant="caption" color="textMuted">
            Linked to your parent. They see your progress, not your journal or reflections.
          </AppText>
        ) : null}
      </Card>

      <View style={{ gap: spacing.sm }}>
        <IconRow icon="document-text" title="My Mental Game Commitment" onPress={() => router.push('/commitment')} />
        <IconRow icon="notifications" title="Reminders" subtitle="Confidence Bank, refocus, pre-game and more" onPress={() => router.push('/reminders')} />
        <CelebrationsSwitch />
        {activeAthlete?.kind !== 'child' ? (
          <IconRow icon="mail" title={unread ? `Messages · ${unread} new` : 'Messages'} subtitle="From the OPS team" onPress={() => router.push('/messages')} />
        ) : null}
        {adminRole ? (
          <IconRow
            icon="key"
            title="Admin"
            subtitle={adminRole === 'owner' ? 'Owner tools and admin access' : 'Admin tools'}
            onPress={() => router.push('/admin')}
          />
        ) : null}
        {isParent ? (
          <>
            <IconRow icon="people" title="Switch profile" subtitle="Needs Face ID or your passcode" onPress={switchProfile} />
            <IconRow icon="shield-checkmark" title="Parent area" subtitle="Athletes, consent and your account" onPress={parentArea.open} />
          </>
        ) : null}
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
          <ExportDataButton />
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
  switchRow: { flexDirection: 'row', alignItems: 'center', minHeight: minTouchTarget },
  flex: { flex: 1 },
  avatar: { width: minTouchTarget + 8, height: minTouchTarget + 8, alignItems: 'center', justifyContent: 'center' },
});

/** Turns full-screen level-up and streak celebrations on or off on this device (UX review 2). */
function CelebrationsSwitch() {
  const { colors, spacing, radii } = useTheme();
  const { celebrationsOn, setCelebrationsOn } = useGame();
  return (
    <View style={[styles.switchRow, { gap: spacing.md, padding: spacing.lg, borderRadius: radii.lg, backgroundColor: colors.row }]}>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ color: colors.onRow }}>
          Show celebrations
        </AppText>
        <AppText variant="caption" style={{ color: colors.onRowSecondary }}>
          Level-ups and streak milestones
        </AppText>
      </View>
      <Switch
        accessibilityLabel="Show celebrations"
        value={celebrationsOn}
        onValueChange={setCelebrationsOn}
        trackColor={{ true: palette.orange, false: colors.border }}
        thumbColor={palette.white}
      />
    </View>
  );
}
