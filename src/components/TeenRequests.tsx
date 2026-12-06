import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { callableErrorMessage } from '@/services/family';
import { approveTeenLink, declineTeenLink, watchTeenRequests } from '@/services/teenLinks';
import { useTheme } from '@/theme';
import type { TeenLinkDoc, WithId } from '@/types';

import { AppText } from './AppText';
import { Button } from './Button';

/** Parent area: pending teen link requests sent to this parent's email. */
export function TeenRequests({ email }: { email: string }) {
  const { colors, radii, spacing } = useTheme();
  const [requests, setRequests] = useState<WithId<TeenLinkDoc>[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => watchTeenRequests(email, setRequests), [email]);

  if (requests.length === 0) return null;

  async function act(link: WithId<TeenLinkDoc>, approve: boolean) {
    setBusy(link.id);
    setError(null);
    try {
      if (approve) await approveTeenLink({ linkId: link.id });
      else await declineTeenLink(link.id);
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="h2">Teen requests</AppText>
      {requests.map((r) => (
        <View
          key={r.id}
          style={{ gap: spacing.sm, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.surface }}
        >
          <AppText variant="h3">{r.teenDisplayName}</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Wants to link to you. You’ll see their progress, not their journal or reflections.
          </AppText>
          <Button label={`Approve ${r.teenDisplayName}`} onPress={() => act(r, true)} loading={busy === r.id} disabled={busy !== null} />
          <Button label="Decline" variant="ghost" onPress={() => act(r, false)} disabled={busy !== null} />
        </View>
      ))}
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
