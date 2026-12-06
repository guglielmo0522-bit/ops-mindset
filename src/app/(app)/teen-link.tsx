import { useEffect, useState } from 'react';

import { AppText, Button, DeleteAccountButton, Screen, TextField } from '@/components';
import { TEEN_LINK } from '@/constants/policy';
import { useAuth } from '@/providers/AuthProvider';
import { signOut } from '@/services/auth';
import { callableErrorMessage } from '@/services/family';
import { requestTeenLink, watchMyLatestTeenLink } from '@/services/teenLinks';
import { CHILD_PROFILE_LIMITS, type TeenLinkDoc, type WithId } from '@/types';
import { isValidEmail } from '@/utils/validation';

/**
 * Teens (13–17) can use the app only after a parent approves (PLAN.md decision 3).
 * Shown instead of the app until the account's linkStatus is 'approved'.
 */
export default function TeenLink() {
  const { user } = useAuth();
  const [link, setLink] = useState<WithId<TeenLinkDoc> | null | undefined>(undefined);
  const [editing, setEditing] = useState(false);

  useEffect(() => (user ? watchMyLatestTeenLink(user.uid, setLink) : undefined), [user]);

  if (link === undefined) return <Screen>{null}</Screen>;

  const waiting = link?.status === 'pending';

  if (waiting && !editing) {
    return (
      <Screen
        footer={
          <>
            <Button label="Change email or send again" variant="outline" onPress={() => setEditing(true)} />
            <Button label="Sign out" variant="ghost" onPress={() => signOut()} />
            <DeleteAccountButton />
          </>
        }
      >
        <AppText variant="h1">Waiting for your parent</AppText>
        <AppText color="textSecondary">
          We emailed {link.parentEmail}. Once they approve in OPS Mindset, this screen opens up on its own.
        </AppText>
        <AppText variant="bodySmall" color="textMuted">
          The invite expires {link.expiresAt?.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}. If they
          can’t find it, ask them to check their spam folder.
        </AppText>
      </Screen>
    );
  }

  return (
    <RequestForm
      previous={link}
      notice={
        link?.status === 'declined'
          ? 'Your parent declined the last request. Talk with them, then send a new one.'
          : link?.status === 'expired'
            ? 'Your last invite expired. Send a new one.'
            : null
      }
      onSent={() => setEditing(false)}
      onCancel={waiting ? () => setEditing(false) : undefined}
    />
  );
}

function RequestForm({
  previous,
  notice,
  onSent,
  onCancel,
}: {
  previous: WithId<TeenLinkDoc> | null;
  notice: string | null;
  onSent: () => void;
  onCancel?: () => void;
}) {
  const [displayName, setDisplayName] = useState(previous?.teenDisplayName ?? '');
  const [sport, setSport] = useState('');
  const [parentEmail, setParentEmail] = useState(previous?.parentEmail ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!displayName.trim() || !sport.trim()) return setError('Enter your name and sport.');
    if (!isValidEmail(parentEmail)) return setError('Enter your parent’s email address.');
    setBusy(true);
    setError(null);
    try {
      await requestTeenLink({ displayName, sport, parentEmail });
      onSent();
    } catch (e) {
      setError(callableErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      footer={
        <>
          {error ? (
            <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          ) : null}
          <Button label="Send to my parent" onPress={send} loading={busy} />
          {onCancel ? (
            <Button label="Cancel" variant="ghost" onPress={onCancel} disabled={busy} />
          ) : (
            <Button label="Sign out" variant="ghost" onPress={() => signOut()} disabled={busy} />
          )}
        </>
      }
    >
      <AppText variant="h1">Link a parent</AppText>
      <AppText color="textSecondary">
        Athletes 13 to 17 need a parent or guardian to approve before training. They’ll see your progress, like streaks
        and goals completed, but never your journal or reflections.
      </AppText>
      {notice ? <AppText color="error">{notice}</AppText> : null}
      <TextField
        label="Your first name or nickname"
        value={displayName}
        onChangeText={setDisplayName}
        maxLength={CHILD_PROFILE_LIMITS.displayNameMax}
        autoCapitalize="words"
      />
      <TextField
        label="Your sport"
        value={sport}
        onChangeText={setSport}
        maxLength={CHILD_PROFILE_LIMITS.sportMax}
        autoCapitalize="words"
        placeholder="Soccer, tennis, swimming…"
      />
      <TextField
        label="Parent’s email"
        value={parentEmail}
        onChangeText={setParentEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        hint={`We’ll email them a code. It expires in ${TEEN_LINK.inviteExpiryDays} days.`}
      />
    </Screen>
  );
}
