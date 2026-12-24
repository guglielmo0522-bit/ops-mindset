import {
  confirmationEmail,
  followUpDueAt,
  followUpEmail,
  isRealDate,
  parseAddChildRequest,
  withdrawalEmail,
} from '../../src/consent/logic.js';
import { CONSENT } from '../../src/shared/policy.js';

const today = new Date('2026-12-05T12:00:00Z');
const valid = {
  displayName: '  Mia  ',
  birthDate: '2016-04-10',
  sport: 'Soccer',
  noticeVersion: CONSENT.noticeVersion,
  agreed: true,
};

describe('isRealDate', () => {
  it('accepts real dates and rejects impossible ones', () => {
    expect(isRealDate('2016-02-29')).toBe(true);
    expect(isRealDate('2015-02-29')).toBe(false);
    expect(isRealDate('2016-13-01')).toBe(false);
    expect(isRealDate('2016-4-1')).toBe(false);
    expect(isRealDate(20160401)).toBe(false);
  });
});

describe('parseAddChildRequest', () => {
  it('accepts a valid under-13 athlete and tidies the name', () => {
    const r = parseAddChildRequest(valid, today);
    expect(r).toEqual({ ok: true, value: { ...valid, displayName: 'Mia' } });
  });

  it('accepts athletes aged 13 to 17', () => {
    expect(parseAddChildRequest({ ...valid, birthDate: '2013-12-05' }, today).ok).toBe(true); // 13 today
    expect(parseAddChildRequest({ ...valid, birthDate: '2009-01-01' }, today).ok).toBe(true); // 17
  });

  it('rejects athletes who are 18 or older, using the full date of birth', () => {
    expect(parseAddChildRequest({ ...valid, birthDate: '2008-12-05' }, today).ok).toBe(false); // 18 today
    expect(parseAddChildRequest({ ...valid, birthDate: '2008-12-06' }, today).ok).toBe(true); // 18 tomorrow
  });

  it('rejects future and impossible dates of birth', () => {
    expect(parseAddChildRequest({ ...valid, birthDate: '2027-01-01' }, today).ok).toBe(false);
    expect(parseAddChildRequest({ ...valid, birthDate: '2016-02-30' }, today).ok).toBe(false);
  });

  it('requires consent to the current notice version', () => {
    expect(parseAddChildRequest({ ...valid, agreed: false }, today).ok).toBe(false);
    expect(parseAddChildRequest({ ...valid, agreed: 'yes' }, today).ok).toBe(false);
    expect(parseAddChildRequest({ ...valid, noticeVersion: 'old' }, today).ok).toBe(false);
  });

  it('requires a name and sport within limits', () => {
    expect(parseAddChildRequest({ ...valid, displayName: '   ' }, today).ok).toBe(false);
    expect(parseAddChildRequest({ ...valid, displayName: 'x'.repeat(41) }, today).ok).toBe(false);
    expect(parseAddChildRequest({ ...valid, sport: '' }, today).ok).toBe(false);
    expect(parseAddChildRequest(null, today).ok).toBe(false);
  });

  it('drops unexpected fields', () => {
    const r = parseAddChildRequest({ ...valid, ownerUid: 'someone-else', kind: 'adult' }, today);
    expect(r.ok && Object.keys(r.value).sort()).toEqual(['agreed', 'birthDate', 'displayName', 'noticeVersion', 'sport']);
  });
});

describe('consent emails', () => {
  it('schedules the follow-up after the configured delay', () => {
    const granted = new Date('2026-12-05T10:00:00Z');
    expect(followUpDueAt(granted).toISOString()).toBe('2026-12-07T10:00:00.000Z');
  });

  it('includes the privacy notice and how to withdraw in both consent emails', () => {
    for (const mail of [confirmationEmail('Mia'), followUpEmail('Mia')]) {
      expect(mail.subject).toContain('Mia');
      expect(mail.text).toContain('What we collect');
      expect(mail.text).toContain('Withdrawing consent deletes');
      expect(mail.html).toContain('Children’s privacy notice');
    }
  });

  it('escapes the child’s name in HTML', () => {
    const mail = withdrawalEmail('<b>Mia</b>');
    expect(mail.html).not.toContain('<b>Mia</b>');
    expect(mail.html).toContain('&lt;b&gt;Mia&lt;/b&gt;');
    expect(mail.text).not.toContain('What we collect');
  });
});
