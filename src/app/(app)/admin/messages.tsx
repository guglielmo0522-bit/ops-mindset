import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { AppText, Button, Card, Checkbox, Screen, ScreenHeader, TextField } from '@/components';
import { useToast } from '@/providers/ToastProvider';
import { saveAnnouncement, watchAllAnnouncements } from '@/services/admin';
import { callableErrorMessage } from '@/services/family';
import { palette, useTheme } from '@/theme';
import { ANNOUNCEMENT_LIMITS, type AnnouncementDoc, type Audience, type WithId } from '@/types';

const AUDIENCES: { key: Audience; label: string }[] = [
  { key: 'parent', label: 'Parents' },
  { key: 'teen', label: 'Teens (13–17)' },
  { key: 'adult', label: 'Adult athletes' },
];

/**
 * Admin messages (PLAN.md): one-way, in-app only. Write a draft, preview it, then send. Never shown on under-13
 * profiles; no advertising aimed at children. Sends, ends and deletes are recorded in the audit log.
 */
export default function Messages() {
  const { spacing } = useTheme();
  const toast = useToast();
  const [list, setList] = useState<WithId<AnnouncementDoc>[] | null>(null);
  const [editing, setEditing] = useState<WithId<AnnouncementDoc> | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => watchAllAnnouncements(setList), []);
  if (!list) return <Screen>{null}</Screen>;
  if (editing) return <Compose message={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />;

  async function act(m: WithId<AnnouncementDoc>, action: 'send' | 'end' | 'delete', done: string) {
    setError(null);
    try {
      await saveAnnouncement({ action, id: m.id });
      toast({ title: done });
    } catch (e) {
      setError(callableErrorMessage(e));
    }
  }

  function confirm(m: WithId<AnnouncementDoc>, action: 'send' | 'end' | 'delete') {
    const words = {
      send: ['Send this message?', `It appears in the app for ${audienceLabel(m.audience)}.`, 'Send', 'Message sent'],
      end: ['End this message?', 'It stops showing in the app.', 'End now', 'Message ended'],
      delete: ['Delete this message?', 'It’s removed for everyone.', 'Delete', 'Message deleted'],
    }[action];
    Alert.alert(words[0], words[1], [
      { text: 'Cancel', style: 'cancel' },
      { text: words[2], style: action === 'send' ? 'default' : 'destructive', onPress: () => act(m, action, words[3]) },
    ]);
  }

  return (
    <Screen
      footer={
        <>
          <Button label="New message" onPress={() => setEditing('new')} />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <ScreenHeader title="Messages" icon="megaphone" />
      {error ? <AppText color="error">{error}</AppText> : null}
      <View style={{ gap: spacing.md }}>
        {list.map((m) => (
          <Card key={m.id}>
            <AppText variant="label" style={{ color: m.status === 'sent' ? palette.orange : palette.slate }}>
              {m.status} · {audienceLabel(m.audience)}
              {m.sentAt ? ` · ${m.sentAt.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}` : ''}
            </AppText>
            <AppText variant="bodyStrong">{m.title}</AppText>
            <AppText color="textSecondary">{m.body}</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {m.status === 'draft' ? <Button label="Send" onPress={() => confirm(m, 'send')} /> : null}
              {m.status === 'draft' ? <Button label="Edit" variant="ghost" onPress={() => setEditing(m)} /> : null}
              {m.status === 'sent' ? <Button label="End early" variant="ghost" onPress={() => confirm(m, 'end')} /> : null}
              <Button label="Delete" variant="ghost" onPress={() => confirm(m, 'delete')} />
            </View>
          </Card>
        ))}
        {list.length === 0 ? <AppText color="textMuted">No messages yet.</AppText> : null}
      </View>
    </Screen>
  );
}

function audienceLabel(a: Audience[]): string {
  return a.length === 3 ? 'everyone' : a.map((x) => AUDIENCES.find((y) => y.key === x)?.label.toLowerCase()).join(', ');
}

function Compose({ message, onClose }: { message: WithId<AnnouncementDoc> | null; onClose: () => void }) {
  const { spacing, radii, colors } = useTheme();
  const toast = useToast();
  const [title, setTitle] = useState(message?.title ?? '');
  const [body, setBody] = useState(message?.body ?? '');
  const [link, setLink] = useState(message?.link ?? '');
  const [audience, setAudience] = useState<Audience[]>(message?.audience ?? ['parent', 'teen', 'adult']);
  const [days, setDays] = useState<string>(''); // Optional: show for N days from sending
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const n = Number(days);
      await saveAnnouncement({
        action: 'save',
        ...(message ? { id: message.id } : {}),
        title,
        body,
        ...(link.trim() ? { link: link.trim() } : {}),
        audience,
        ...(n > 0 ? { endsAt: new Date(Date.now() + n * 86_400_000).toISOString() } : {}),
      });
      toast({ title: 'Draft saved', detail: 'Send it from the list' });
      onClose();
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
          <Button label="Save draft" onPress={save} loading={busy} disabled={!title.trim() || !body.trim() || audience.length === 0} />
          <Button label="Cancel" variant="ghost" onPress={onClose} disabled={busy} />
        </>
      }
    >
      <ScreenHeader title={message ? 'Edit message' : 'New message'} icon="megaphone" />
      <TextField label={`Title (${title.length}/${ANNOUNCEMENT_LIMITS.titleMax})`} value={title} onChangeText={setTitle} maxLength={ANNOUNCEMENT_LIMITS.titleMax} />
      <TextField label={`Message (${body.length}/${ANNOUNCEMENT_LIMITS.bodyMax})`} value={body} onChangeText={setBody} maxLength={ANNOUNCEMENT_LIMITS.bodyMax} multiline />
      <TextField label="Link (optional, optimalperformancesolutions.com only)" value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" placeholder="https://optimalperformancesolutions.com/…" />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" color="textSecondary">
          Who sees it
        </AppText>
        {AUDIENCES.map((a) => (
          <Checkbox key={a.key} label={a.label} checked={audience.includes(a.key)} onChange={(on) => setAudience(on ? [...audience, a.key] : audience.filter((x) => x !== a.key))} />
        ))}
        <AppText variant="caption" color="textMuted">
          Never shown on under-13 profiles. Messages that reach teens must suit a teen audience; no advertising to children.
        </AppText>
      </View>
      <TextField label="Show for how many days? (optional)" value={days} onChangeText={(v) => setDays(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="Until ended" />
      {error ? <AppText color="error">{error}</AppText> : null}
      <AppText variant="label" color="textMuted">
        Preview
      </AppText>
      <Pressable style={{ padding: spacing.lg, gap: spacing.xs, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.orange, backgroundColor: colors.surface }}>
        <AppText variant="bodyStrong">{title || 'Title'}</AppText>
        <AppText color="textSecondary">{body || 'Your message'}</AppText>
        {link.trim() ? (
          <AppText variant="bodySmall" color="link">
            {link.trim()}
          </AppText>
        ) : null}
      </Pressable>
    </Screen>
  );
}
