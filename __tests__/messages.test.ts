import { unreadCount, visibleMessages } from '@/utils/messages';

const ts = (iso: string) => {
  const d = new Date(iso);
  return { seconds: Math.floor(d.getTime() / 1000), nanoseconds: 0, toDate: () => d };
};
const msg = (id: string, over = {}) => ({
  id,
  title: id,
  body: 'b',
  audience: ['parent' as const, 'adult' as const],
  status: 'sent' as const,
  createdBy: 'a',
  createdAt: ts('2026-12-01T00:00:00Z'),
  updatedAt: ts('2026-12-01T00:00:00Z'),
  sentAt: ts('2026-12-01T00:00:00Z'),
  ...over,
});
const now = new Date('2026-12-24T12:00:00Z');

describe('visibleMessages', () => {
  it('shows sent messages for the account type, inside their dates, newest first', () => {
    const list = [
      msg('old'),
      msg('new', { sentAt: ts('2026-12-20T00:00:00Z') }),
      msg('teens', { audience: ['teen'] }),
      msg('draft', { status: 'draft' }),
      msg('later', { startsAt: ts('2026-12-30T00:00:00Z') }),
      msg('over', { endsAt: ts('2026-12-10T00:00:00Z') }),
    ];
    expect(visibleMessages(list, 'parent', now).map((m) => m.id)).toEqual(['new', 'old']);
    expect(visibleMessages(list, 'teen', now).map((m) => m.id)).toEqual(['teens']);
  });
});

describe('unreadCount', () => {
  it('counts messages sent after the last read', () => {
    const list = [msg('a', { sentAt: ts('2026-12-20T00:00:00Z') }), msg('b')];
    expect(unreadCount(list, undefined)).toBe(2);
    expect(unreadCount(list, ts('2026-12-10T00:00:00Z'))).toBe(1);
  });
});
