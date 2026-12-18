/**
 * Pure consent logic: request validation and email content. No Firebase imports, so it is unit-tested directly.
 */
import { CHILD_PRIVACY_NOTICE, NOTICE_CONTACT } from '../shared/childNotice.js';
import { CHILD_PROFILE_LIMITS, type AddChildProfileRequest } from '../shared/index.js';
import { AGE, ageFromBirthDate, CONSENT } from '../shared/policy.js';

export type Parsed<T> = { ok: true; value: T } | { ok: false; reason: string };

const fail = (reason: string): Parsed<never> => ({ ok: false, reason });

/** "YYYY-MM-DD" that is a real calendar date. */
export function isRealDate(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function cleanText(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim().replace(/\s+/g, ' ');
  return s.length > 0 && s.length <= max ? s : null;
}

/**
 * Validates an addChildProfile call. The server's clock is UTC, so on the child's 13th birthday
 * the answer can differ from the device's by a few hours; the app checks first in local time.
 */
export function parseAddChildRequest(data: unknown, today = new Date()): Parsed<AddChildProfileRequest> {
  if (typeof data !== 'object' || data === null) return fail('Missing details.');
  const d = data as Record<string, unknown>;

  const displayName = cleanText(d.displayName, CHILD_PROFILE_LIMITS.displayNameMax);
  if (!displayName) return fail('Enter your athlete’s first name or nickname.');

  const sport = cleanText(d.sport, CHILD_PROFILE_LIMITS.sportMax);
  if (!sport) return fail('Enter your athlete’s sport.');

  if (!isRealDate(d.birthDate)) return fail('Enter a real date of birth.');
  const age = ageFromBirthDate(d.birthDate, today);
  if (age < 0) return fail('Enter a real date of birth.');
  if (age > AGE.childMax) return fail('Athletes 13 and older sign up with their own login and link to your account.');

  if (d.noticeVersion !== CONSENT.noticeVersion) {
    return fail('The children’s privacy notice has changed. Update the app and review it again.');
  }
  if (d.agreed !== true) return fail('Consent is required to add an athlete under 13.');

  return {
    ok: true,
    value: { displayName, sport, birthDate: d.birthDate, noticeVersion: CONSENT.noticeVersion, agreed: true },
  };
}

export function followUpDueAt(grantedAt: Date): Date {
  return new Date(grantedAt.getTime() + CONSENT.followUpDelayHours * 3_600_000);
}

// ---------- Emails (Firebase Trigger Email extension format) ----------

export interface MailMessage {
  subject: string;
  text: string;
  html: string;
}

export interface MailDoc {
  to: string;
  message: MailMessage;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Builds text and HTML bodies from paragraphs; `notice` appends the full children's privacy notice. */
function compose(subject: string, paragraphs: string[], notice: boolean): MailMessage {
  const sections = notice ? CHILD_PRIVACY_NOTICE : [];
  const signOff = `— The OPS Mindset team, ${NOTICE_CONTACT.company}, ${NOTICE_CONTACT.address}`;
  const text = [
    ...paragraphs,
    ...sections.map((s) => `${s.heading}\n${s.body}`),
    signOff,
  ].join('\n\n');
  const html = [
    ...paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
    ...(notice ? ['<h3>Children’s privacy notice</h3>'] : []),
    ...sections.map((s) => `<p><strong>${escapeHtml(s.heading)}</strong><br>${escapeHtml(s.body)}</p>`),
    `<p>${escapeHtml(signOff)}</p>`,
  ].join('\n');
  return { subject, text, html };
}

const withdrawHow = (childName: string) =>
  `If you did not do this, or you change your mind, withdraw consent in OPS Mindset (Parent area → ${childName} → Withdraw consent) or reply to ${NOTICE_CONTACT.email}. Withdrawing consent deletes ${childName}’s profile and all of its data.`;

/** Sent straight away when the parent consents in the app. */
export function confirmationEmail(childName: string): MailMessage {
  return compose(
    `You added ${childName} to OPS Mindset`,
    [
      `You just gave consent for ${childName} to use OPS Mindset, using your signed-in parent account. We collect and use ${childName}’s information only as described in the children’s privacy notice below.`,
      withdrawHow(childName),
    ],
    true,
  );
}

/** Sent CONSENT.followUpDelayHours later: the "plus" in email plus. */
export function followUpEmail(childName: string): MailMessage {
  return compose(
    `Reminder: your consent for ${childName} on OPS Mindset`,
    [
      `A couple of days ago you gave consent for ${childName} to use OPS Mindset. We’re writing again to confirm it was you.`,
      withdrawHow(childName),
    ],
    true,
  );
}

/** Sent after the parent withdraws consent and the data is deleted. */
export function withdrawalEmail(childName: string): MailMessage {
  return compose(
    `${childName}’s OPS Mindset profile was deleted`,
    [
      `You withdrew consent for ${childName}. We have deleted ${childName}’s profile and all of the training data in it. We keep a record that consent was given and withdrawn, with no other information about ${childName}.`,
      `Questions? Contact us at ${NOTICE_CONTACT.email}.`,
    ],
    false,
  );
}
