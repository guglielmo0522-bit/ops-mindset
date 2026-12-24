import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader, StatTile, TextField } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { exportUsersCsv, listUsers } from '@/services/admin';
import { callableErrorMessage } from '@/services/family';
import { useTheme } from '@/theme';
import type { ListUsersResponse } from '@/types';

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—');

/**
 * Users (owner and admins): every account with type, sign-up, last active, verification, teen link and the number
 * of under-18 profiles. Never children's names, birth dates or training data. CSV export is owner only and logged.
 */
export default function Users() {
  const { spacing } = useTheme();
  const { adminRole } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<ListUsersResponse | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listUsers()
      .then(setData)
      .catch((e) => setError(callableErrorMessage(e)));
  }, []);

  async function exportCsv() {
    setBusy(true);
    setError(null);
    try {
      const rows = await exportUsersCsv();
      toast({ title: 'Export ready', detail: `${rows} accounts · recorded in the audit log` });
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const q = search.trim().toLowerCase();
  const rows = (data?.users ?? []).filter((u) => !q || u.email.toLowerCase().includes(q) || u.accountType.includes(q));

  return (
    <Screen
      footer={
        <>
          {adminRole === 'owner' ? <Button label="Export CSV" variant="secondary" onPress={exportCsv} loading={busy} disabled={!data} /> : null}
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Users" icon="people" />
      {error ? <AppText color="error">{error}</AppText> : null}
      {!data && !error ? <AppText color="textSecondary">Loading…</AppText> : null}
      {data ? (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <StatTile icon="people" value={String(data.totals.parent)} label="Parents" />
            <StatTile icon="school" value={String(data.totals.teen)} label="Teens" />
            <StatTile icon="person" value={String(data.totals.adult)} label="Adults" />
          </View>
          <AppText variant="bodySmall" color="textSecondary">
            {data.users.length} accounts · {data.totals.newThisWeek} new this week
          </AppText>
          <TextField label="Search" value={search} onChangeText={setSearch} placeholder="Email or account type" autoCapitalize="none" />
          <View style={{ gap: spacing.sm }}>
            {rows.map((u) => (
              <Card key={u.uid}>
                <AppText variant="bodyStrong">{u.email || '(no email)'}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {u.accountType} · joined {date(u.createdAt)} · active {date(u.lastActiveAt)}
                  {u.emailVerified ? '' : ' · not verified'}
                  {u.accountType === 'parent' ? ` · ${u.childProfiles} ${u.childProfiles === 1 ? 'profile' : 'profiles'}` : ''}
                  {u.accountType === 'teen' && u.linkStatus !== 'none' ? ` · parent link ${u.linkStatus}` : ''}
                </AppText>
              </Card>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
