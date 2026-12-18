/**
 * Pure teen-link logic: request validation, invite codes and the parent invite email. No Firebase imports.
 */
import { createHash, randomInt } from 'node:crypto';

import { CHILD_PROFILE_LIMITS, type RequestTeenLinkRequest } from '../shared/index.js';
import { NOTICE_CONTACT } from '../shared/childNotice.js';
import { TEEN_LINK } from '../shared/policy.js';
import type { MailMessage } from '../consent/logic.js';
import type { Parsed } from '../consent/logic.js';

/** No 0/O, 1/I/L: codes are typed from an email. 31 symbols × 8 characters ≈ 8.5 × 10^11 combinations. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateInviteCode(): string {
  let code = '';
  for (let i = 0; i < 8; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** Upper-case, drop spaces and dashes, so "abcd efgh" and "ABCD-EFGH" match. */
export function normalizeInviteCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function hashInviteCode(code: string): string {
  return createHash('sha256').update(normalizeInviteCode(code)).digest('hex');
}

export function isWellFormedCode(code: unknown): code is string {
  return typeof code === 'string' && /^[A-Z0-9]{8}$/.test(normalizeInviteCode(code));
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim().replace(/\s+/g, ' ');
  return s.length > 0 && s.length <= max ? s : null;
}

export function parseTeenLinkRequest(data: unknown, teenEmail: string): Parsed<RequestTeenLinkRequest> {
  if (typeof data !== 'object' || data === null) return { ok: false, reason: 'Missing details.' };
  const d = data as Record<string, unknown>;
  const displayName = cleanText(d.displayName, CHILD_PROFILE_LIMITS.displayNameMax);
  if (!displayName) return { ok: false, reason: 'Enter your first name or nickname.' };
  const sport = cleanText(d.sport, CHILD_PROFILE_LIMITS.sportMax);
  if (!sport) return { ok: false, reason: 'Enter your sport.' };
  if (typeof d.parentEmail !== 'string' || !EMAIL_RE.test(normalizeEmail(d.parentEmail))) {
    return { ok: false, reason: 'Enter your parent’s email address.' };
  }
  const parentEmail = normalizeEmail(d.parentEmail);
  if (parentEmail === normalizeEmail(teenEmail)) {
    return { ok: false, reason: 'Enter a parent’s email, not your own.' };
  }
  return { ok: true, value: { displayName, sport, parentEmail } };
}

export function inviteExpiresAt(createdAt: Date): Date {
  return new Date(createdAt.getTime() + TEEN_LINK.inviteExpiryDays * 86_400_000);
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Sent to the parent. The code is the only place the invite code ever appears. */
export function parentInviteEmail(teenName: string, code: string): MailMessage {
  const days = TEEN_LINK.inviteExpiryDays;
  const paragraphs = [
    `${teenName} wants to use OPS Mindset, a mental performance training app for athletes, and asked to link it to you as their parent or guardian. Athletes aged 13 to 17 can use the app only after a parent approves.`,
    'If you approve, you will see their progress: streaks, goals completed and activity. You will not see their journal, reflections or other private entries.',
    `To approve: open OPS Mindset, sign in or create a parent account, then go to Parent area. If you use this email address, the request is waiting there. If you use a different one, tap “Enter a code” and type: ${code}`,
    `This invite expires in ${days} days. If you don’t know ${teenName} or didn’t expect this, you can ignore this email.`,
  ];
  const signOff = `— The OPS Mindset team, ${NOTICE_CONTACT.company}, ${NOTICE_CONTACT.address}`;
  return {
    subject: `${teenName} asked to link OPS Mindset to you`,
    text: [...paragraphs, signOff].join('\n\n'),
    html: [
      ...paragraphs.map((p) =>
        p.includes(code)
          ? `<p>${escapeHtml(p.replace(code, '§'))
              .replace('§', `<strong style="font-size:20px;letter-spacing:2px">${escapeHtml(code)}</strong>`)}</p>`
          : `<p>${escapeHtml(p)}</p>`,
      ),
      `<p>${escapeHtml(signOff)}</p>`,
    ].join('\n'),
  };
}
