import { parseAnnouncement, parseGenerateRequest, parseTips, passagesFor, usersToCsv, userTotals } from '../../src/admin/logic.js';

const row = (over = {}) => ({
  uid: 'u1',
  email: 'a@example.com',
  accountType: 'parent' as const,
  createdAt: '2026-12-20T10:00:00.000Z',
  lastActiveAt: null,
  emailVerified: true,
  linkStatus: 'none',
  childProfiles: 2,
  ...over,
});

describe('users', () => {
  it('exports CSV without uids, quoting cells and neutralising formulas', () => {
    const csv = usersToCsv([row({ email: '=HYPERLINK("x")' })]);
    expect(csv.split('\n')[0]).toBe('email,accountType,createdAt,lastActiveAt,emailVerified,linkStatus,childProfiles');
    expect(csv).not.toContain('u1');
    expect(csv.split('\n')[1]).toBe('"\'=HYPERLINK(""x"")","parent","2026-12-20T10:00:00.000Z","","true","none","2"');
  });
  it('counts totals and new sign-ups this week', () => {
    const t = userTotals([row(), row({ accountType: 'teen', createdAt: '2026-11-01T00:00:00.000Z' }), row({ accountType: 'adult' })], new Date('2026-12-24T00:00:00Z'));
    expect(t).toEqual({ parent: 1, teen: 1, adult: 1, newThisWeek: 2 });
  });
});

describe('parseAnnouncement', () => {
  const base = { action: 'save' as const, title: 'Holiday hours', body: 'We’re back on January 2.', audience: ['parent' as const] };
  it('accepts a valid draft', () => {
    expect(parseAnnouncement(base)).toEqual({ ok: true, value: { title: 'Holiday hours', body: 'We’re back on January 2.', audience: ['parent'] } });
  });
  it('allows only OPS links over https', () => {
    expect(parseAnnouncement({ ...base, link: 'https://www.optimalperformancesolutions.com/camps' }).ok).toBe(true);
    expect(parseAnnouncement({ ...base, link: 'http://optimalperformancesolutions.com' }).ok).toBe(false);
    expect(parseAnnouncement({ ...base, link: 'https://example.com' }).ok).toBe(false);
  });
  it('needs an audience, short text and sensible dates', () => {
    expect(parseAnnouncement({ ...base, audience: [] }).ok).toBe(false);
    expect(parseAnnouncement({ ...base, title: 'x'.repeat(61) }).ok).toBe(false);
    expect(parseAnnouncement({ ...base, startsAt: '2026-12-10T00:00:00Z', endsAt: '2026-12-01T00:00:00Z' }).ok).toBe(false);
  });
});

describe('tip drafts', () => {
  it('validates the request', () => {
    expect(parseGenerateRequest({ count: 25, topic: 'focus' })).toEqual({ ok: true, value: { count: 25, topic: 'focus' } });
    expect(parseGenerateRequest({ count: 26, topic: 'focus' }).ok).toBe(false);
    expect(parseGenerateRequest({ count: 5, topic: 'winning' }).ok).toBe(false);
  });
  it('picks the book’s paragraphs about the topic, in order, within the limit', () => {
    const book = [
      'Focus on the present moment and what you can control. ' + 'x'.repeat(60),
      'A paragraph about lunch that has nothing to do with the topic at all, really nothing. ' + 'y'.repeat(20),
      'When you get distracted, refocus with your cue word and get back to focus. ' + 'z'.repeat(40),
    ].join('\n\n');
    const out = passagesFor(book, 'focus', 10_000);
    expect(out.split('\n\n')).toHaveLength(2);
    expect(out.startsWith('Focus on the present')).toBe(true);
    expect(passagesFor(book, 'focus', 150).split('\n\n')).toHaveLength(1);
  });
  it('keeps well-formed, distinct tips of the right length', () => {
    const content = JSON.stringify({ tips: ['Take one deep breath before every serve today.', 'short', 'Take one deep breath before every serve today.', 42, 'Say your cue word out loud after a mistake, then go.'] });
    expect(parseTips(content, 10)).toEqual(['Take one deep breath before every serve today.', 'Say your cue word out loud after a mistake, then go.']);
    expect(parseTips(content, 1)).toHaveLength(1);
    expect(parseTips('not json', 5)).toEqual([]);
  });
});
