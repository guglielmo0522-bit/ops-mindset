import {
  generateInviteCode,
  hashInviteCode,
  inviteExpiresAt,
  isWellFormedCode,
  normalizeInviteCode,
  parentInviteEmail,
  parseTeenLinkRequest,
} from '../../src/teenLinks/logic.js';

describe('invite codes', () => {
  it('generates readable XXXX-XXXX codes without look-alike characters', () => {
    for (let i = 0; i < 200; i++) {
      const code = generateInviteCode();
      expect(code).toMatch(/^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
      expect(code).not.toMatch(/[01ILO]/);
    }
  });

  it('matches codes however they are typed', () => {
    expect(normalizeInviteCode(' abcd-efgh ')).toBe('ABCDEFGH');
    expect(hashInviteCode('abcd efgh')).toBe(hashInviteCode('ABCD-EFGH'));
    expect(hashInviteCode('ABCD-EFGH')).not.toBe(hashInviteCode('ABCD-EFGJ'));
  });

  it('rejects malformed codes', () => {
    expect(isWellFormedCode('ABCD-EFGH')).toBe(true);
    expect(isWellFormedCode('ABC')).toBe(false);
    expect(isWellFormedCode(12345678)).toBe(false);
  });

  it('expires invites after 7 days', () => {
    expect(inviteExpiresAt(new Date('2026-12-06T10:00:00Z')).toISOString()).toBe('2026-12-13T10:00:00.000Z');
  });
});

describe('parseTeenLinkRequest', () => {
  const valid = { displayName: ' Sam ', sport: 'Tennis', parentEmail: ' Mom@Example.com ' };

  it('accepts and tidies a valid request', () => {
    expect(parseTeenLinkRequest(valid, 'sam@example.com')).toEqual({
      ok: true,
      value: { displayName: 'Sam', sport: 'Tennis', parentEmail: 'mom@example.com' },
    });
  });

  it('refuses the teen’s own email as the parent’s', () => {
    expect(parseTeenLinkRequest({ ...valid, parentEmail: 'SAM@example.com' }, 'sam@example.com').ok).toBe(false);
  });

  it('requires a name, sport and a valid email', () => {
    expect(parseTeenLinkRequest({ ...valid, displayName: '' }, 'sam@example.com').ok).toBe(false);
    expect(parseTeenLinkRequest({ ...valid, sport: ' ' }, 'sam@example.com').ok).toBe(false);
    expect(parseTeenLinkRequest({ ...valid, parentEmail: 'not-an-email' }, 'sam@example.com').ok).toBe(false);
    expect(parseTeenLinkRequest(undefined, 'sam@example.com').ok).toBe(false);
  });
});

describe('parentInviteEmail', () => {
  it('explains progress-only access and includes the code', () => {
    const mail = parentInviteEmail('Sam', 'ABCD-EFGH');
    expect(mail.subject).toContain('Sam');
    expect(mail.text).toContain('ABCD-EFGH');
    expect(mail.text).toContain('You will not see their journal');
    expect(mail.html).toContain('<strong style="font-size:20px;letter-spacing:2px">ABCD-EFGH</strong>');
  });

  it('escapes the teen’s name in HTML', () => {
    expect(parentInviteEmail('<i>Sam</i>', 'ABCD-EFGH').html).not.toContain('<i>Sam</i>');
  });
});
