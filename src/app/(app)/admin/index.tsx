import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Card, IconRow, Screen, ScreenHeader, TextField } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { setAdminRole, watchAdmins } from '@/services/admin';
import { callableErrorMessage } from '@/services/family';
import { useTheme } from '@/theme';
import type { AdminDoc, WithId } from '@/types';

/**
 * Admin (PLAN.md "Admin screen"): Tips, Users and Messages, and (owner) who has admin access.
 */
export default function Admin() {
  const { spacing } = useTheme();
  const { user, adminRole } = useAuth();
  const isOwner = adminRole === 'owner';
  const [admins, setAdmins] = useState<WithId<AdminDoc>[]>([]);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => watchAdmins(setAdmins), []);

  async function change(target: string, grant: boolean) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await setAdminRole(target, grant);
      if (grant) {
        setEmail('');
        setNotice(`${target} is now an admin. They see the Admin screen the next time they open the app.`);
      } else {
        setNotice(`${target} is no longer an admin and has been signed out.`);
      }
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function confirmRemove(target: string) {
    Alert.alert(`Remove ${target}?`, 'They lose admin access and are signed out on every device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => change(target, false) },
    ]);
  }

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <ScreenHeader
        title="Admin"
        subtitle={isOwner ? 'You’re the owner.' : 'You’re an admin.'}
        icon="key"
      />

      <View style={{ gap: spacing.sm }}>
        <IconRow icon="bulb" title="Tips" subtitle="Draft, review and approve tips from the book" onPress={() => router.push('/admin/tips')} />
        <IconRow icon="people" title="Users" subtitle={isOwner ? 'Accounts, totals and CSV export' : 'Accounts and totals'} onPress={() => router.push('/admin/users')} />
        <IconRow icon="megaphone" title="Messages" subtitle="In-app messages to parents, teens and adults" onPress={() => router.push('/admin/messages')} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" color="textMuted">
          People with access
        </AppText>
        {admins.map((a) => (
          <Card key={a.id}>
            <AppText>{a.email}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {a.role === 'owner' ? 'Owner' : 'Admin'}
              {a.grantedAt ? ` · since ${a.grantedAt.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}` : ''}
            </AppText>
            {isOwner && a.role === 'admin' && a.id !== user?.uid ? (
              <Button label="Remove" variant="ghost" onPress={() => confirmRemove(a.email)} disabled={busy} />
            ) : null}
          </Card>
        ))}
      </View>

      {isOwner ? (
        <Card>
          <AppText variant="h3">Add an admin</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Admins can manage tips, users and messages, but can’t add or remove admins. They need an OPS Mindset
            account with a verified email first.
          </AppText>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Button label="Give admin access" onPress={() => change(email.trim(), true)} loading={busy} disabled={!email.trim()} />
        </Card>
      ) : null}

      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      {notice ? (
        <AppText variant="bodySmall" color="textSecondary" accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      ) : null}
    </Screen>
  );
}
