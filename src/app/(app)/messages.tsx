import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components';
import { useMessages } from '@/hooks/useMessages';
import { useAuth } from '@/providers/AuthProvider';
import { markMessagesRead } from '@/services/messages';
import { palette, useTheme } from '@/theme';

/** Messages from OPS (admin messages): one-way, in the app only. Opening this marks them read. */
export default function Inbox() {
  const { spacing } = useTheme();
  const { user } = useAuth();
  const { messages, unread } = useMessages();
  const uid = user?.uid;

  useEffect(() => {
    if (uid && unread > 0) markMessagesRead(uid);
  }, [uid, unread]);

  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <ScreenHeader title="Messages" subtitle="From the OPS team" icon="mail" />
      {messages.length === 0 ? <AppText color="textSecondary">No messages right now.</AppText> : null}
      <View style={{ gap: spacing.md }}>
        {messages.map((m) => (
          <Card key={m.id}>
            {m.sentAt ? (
              <AppText variant="caption" color="textMuted">
                {m.sentAt.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </AppText>
            ) : null}
            <AppText variant="bodyStrong">{m.title}</AppText>
            <AppText color="textSecondary">{m.body}</AppText>
            {m.link ? (
              <AppText variant="bodyStrong" style={{ color: palette.orange }} onPress={() => Linking.openURL(m.link!)} accessibilityRole="link">
                Learn more →
              </AppText>
            ) : null}
          </Card>
        ))}
      </View>
    </Screen>
  );
}
