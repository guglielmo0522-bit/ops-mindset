import type { AccountType, AnnouncementDoc, TimestampLike, WithId } from '@/types';

/** Messages this account should see now: sent, for its account type, inside the message's dates. Newest first. */
export function visibleMessages(list: WithId<AnnouncementDoc>[], accountType: AccountType, now: Date): WithId<AnnouncementDoc>[] {
  const t = now.getTime();
  return list
    .filter((m) => m.status === 'sent' && m.audience.includes(accountType))
    .filter((m) => (!m.startsAt || m.startsAt.toDate().getTime() <= t) && (!m.endsAt || m.endsAt.toDate().getTime() > t))
    .sort((a, b) => (b.sentAt?.seconds ?? 0) - (a.sentAt?.seconds ?? 0));
}

export function unreadCount(visible: Pick<AnnouncementDoc, 'sentAt'>[], readAt: TimestampLike | undefined): number {
  const seen = readAt?.seconds ?? 0;
  return visible.filter((m) => (m.sentAt?.seconds ?? 0) > seen).length;
}
