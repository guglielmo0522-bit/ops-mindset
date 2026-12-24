import { useEffect, useState } from 'react';

import { useAuth } from '@/providers/AuthProvider';
import { watchSentMessages } from '@/services/messages';
import type { AnnouncementDoc, WithId } from '@/types';
import { unreadCount, visibleMessages } from '@/utils/messages';

/** The signed-in account's messages and unread count. */
export function useMessages(): { messages: WithId<AnnouncementDoc>[]; unread: number } {
  const { account } = useAuth();
  const [all, setAll] = useState<WithId<AnnouncementDoc>[]>([]);
  const signedIn = !!account;
  useEffect(() => (signedIn ? watchSentMessages(setAll) : undefined), [signedIn]);
  if (!account) return { messages: [], unread: 0 };
  const messages = visibleMessages(all, account.accountType, new Date());
  return { messages, unread: unreadCount(messages, account.messagesReadAt) };
}
