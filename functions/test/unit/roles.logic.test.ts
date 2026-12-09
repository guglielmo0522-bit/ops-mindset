import { ownerEmails, parseSetAdminRoleRequest } from '../../src/roles/logic.js';

describe('ownerEmails', () => {
  it('reads one or more addresses, ignoring case, spaces and junk', () => {
    expect(ownerEmails(' Alex@OptimalPerformanceSolutions.com ')).toEqual(['alex@optimalperformancesolutions.com']);
    expect(ownerEmails('a@x.com, B@y.org,,not-an-email')).toEqual(['a@x.com', 'b@y.org']);
    expect(ownerEmails('')).toEqual([]);
  });
});

describe('parseSetAdminRoleRequest', () => {
  it('normalizes the email', () => {
    expect(parseSetAdminRoleRequest({ email: ' Coach@Example.com ', grant: true })).toEqual({
      ok: true,
      value: { email: 'coach@example.com', grant: true },
    });
  });
  it('refuses bad input', () => {
    expect(parseSetAdminRoleRequest({ email: 'nope', grant: true })).toEqual({ ok: false, reason: 'Enter a valid email address.' });
    expect(parseSetAdminRoleRequest({ email: 'a@b.co', grant: 'yes' }).ok).toBe(false);
    expect(parseSetAdminRoleRequest(null).ok).toBe(false);
  });
});
