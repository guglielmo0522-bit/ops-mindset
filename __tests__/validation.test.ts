import { birthDateFromParts, isValidEmail, normalizeEmail, passwordProblem } from '@/utils/validation';

describe('email', () => {
  it('normalizes', () => expect(normalizeEmail('  Alex@Example.COM ')).toBe('alex@example.com'));
  it.each(['a@b.co', 'first.last+tag@club.org'])('accepts %s', (e) => expect(isValidEmail(e)).toBe(true));
  it.each(['', 'a@b', 'no-at.com', 'a b@c.com'])('rejects %s', (e) => expect(isValidEmail(e)).toBe(false));
});

describe('passwordProblem', () => {
  it('requires length', () => expect(passwordProblem('ab1')).toMatch(/8 characters/));
  it('requires a letter and a number', () => expect(passwordProblem('abcdefgh')).toMatch(/letter and one number/));
  it('accepts a good password', () => expect(passwordProblem('training4life')).toBeNull());
});

describe('birthDateFromParts', () => {
  const today = new Date(2026, 11, 5);
  it('builds a padded date', () => expect(birthDateFromParts('5', '3', '2012', today)).toBe('2012-03-05'));
  it('rejects impossible dates', () => {
    expect(birthDateFromParts('31', '2', '2012', today)).toBeNull();
    expect(birthDateFromParts('29', '2', '2013', today)).toBeNull();
    expect(birthDateFromParts('0', '1', '2012', today)).toBeNull();
    expect(birthDateFromParts('1', '13', '2012', today)).toBeNull();
  });
  it('accepts 29 February in a leap year', () => expect(birthDateFromParts('29', '2', '2012', today)).toBe('2012-02-29'));
  it('rejects future and implausibly old dates', () => {
    expect(birthDateFromParts('6', '12', '2026', today)).toBeNull();
    expect(birthDateFromParts('1', '1', '1900', today)).toBeNull();
  });
});
