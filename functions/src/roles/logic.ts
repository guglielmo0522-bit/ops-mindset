/** Pure checks for role management. No Firebase imports, so they can be unit tested. */
import type { Parsed } from '../consent/logic.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

/** Owner email from configuration; several may be listed, separated by commas. */
export function ownerEmails(configured: string): string[] {
  return configured
    .split(',')
    .map(normalizeEmail)
    .filter((e) => EMAIL.test(e));
}

export function parseSetAdminRoleRequest(data: unknown): Parsed<{ email: string; grant: boolean }> {
  const d = (data ?? {}) as { email?: unknown; grant?: unknown };
  const email = normalizeEmail(d.email);
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, reason: 'Enter a valid email address.' };
  if (typeof d.grant !== 'boolean') return { ok: false, reason: 'Choose whether to give or remove access.' };
  return { ok: true, value: { email, grant: d.grant } };
}
