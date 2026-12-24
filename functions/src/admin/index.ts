/**
 * Admin tools (PLAN.md Phase 4), for the owner and admins (custom claim `role`):
 * - listUsers / exportUsersCsv: the Users list. Never children's names, birth dates or training data.
 *   CSV export is owner only and recorded in adminAuditLog.
 * - saveAnnouncement: admin messages (drafts, send, end, delete). Sends, ends and deletes are audited.
 * - generateTipDrafts: tip drafts from the book's text with OpenAI. Uses only the book, never athlete data.
 */
import { getAuth, type UserRecord } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { logger } from 'firebase-functions';
import { defineSecret, defineString } from 'firebase-functions/params';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';

import { requireVerifiedCaller } from '../lib/auth.js';
import {
  COLLECTIONS,
  type AdminAuditEvent,
  type ExportUsersCsvResponse,
  type GenerateTipDraftsResponse,
  type ListUsersResponse,
  type SaveAnnouncementRequest,
  type SaveAnnouncementResponse,
  type UserRow,
} from '../shared/index.js';
import { parseAnnouncement, parseGenerateRequest, parseTips, passagesFor, tipPrompt, usersToCsv, userTotals } from './logic.js';

const OPENAI_API_KEY = defineSecret('OPENAI_API_KEY');
const OPENAI_MODEL = defineString('OPENAI_MODEL', {
  default: '',
  description: 'OpenAI model for tip drafts (PLAN.md decision 5: chosen at build time).',
});
const BOOK_PATH = 'private/book/master-your-mind.txt';

function requireAdmin(request: CallableRequest<unknown>, ownerOnly = false) {
  const caller = requireVerifiedCaller(request);
  const role = request.auth?.token.role;
  if (ownerOnly ? role !== 'owner' : role !== 'owner' && role !== 'admin') {
    throw new HttpsError('permission-denied', ownerOnly ? 'Only the owner can do this.' : 'Admins only.');
  }
  return caller;
}

function audit(event: Omit<AdminAuditEvent, 'at'>) {
  return getFirestore().collection(COLLECTIONS.adminAuditLog).add({ ...event, at: Timestamp.now() });
}

// ---------------------------------------------------------------- Users

async function allAuthUsers(): Promise<UserRecord[]> {
  const out: UserRecord[] = [];
  let pageToken: string | undefined;
  do {
    const page = await getAuth().listUsers(1000, pageToken);
    out.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return out;
}

async function userRows(): Promise<UserRow[]> {
  const db = getFirestore();
  const [authUsers, docs, children] = await Promise.all([
    allAuthUsers(),
    db.collection(COLLECTIONS.users).get(),
    db.collection(COLLECTIONS.athletes).where('kind', '==', 'child').select('ownerUid').get(),
  ]);
  const byUid = new Map(docs.docs.map((d) => [d.id, d.data()]));
  const childCount = new Map<string, number>();
  for (const c of children.docs) childCount.set(c.get('ownerUid'), (childCount.get(c.get('ownerUid')) ?? 0) + 1);

  return authUsers
    .map((u): UserRow => {
      const doc = byUid.get(u.uid);
      const verified = u.emailVerified || u.providerData.some((p) => p.providerId === 'apple.com' || p.providerId === 'google.com');
      return {
        uid: u.uid,
        email: u.email ?? '',
        accountType: (doc?.accountType as UserRow['accountType']) ?? 'unknown',
        createdAt: u.metadata.creationTime ? new Date(u.metadata.creationTime).toISOString() : null,
        lastActiveAt: u.metadata.lastRefreshTime || u.metadata.lastSignInTime ? new Date((u.metadata.lastRefreshTime || u.metadata.lastSignInTime)!).toISOString() : null,
        emailVerified: verified,
        linkStatus: (doc?.linkStatus as string) ?? 'none',
        childProfiles: childCount.get(u.uid) ?? 0,
      };
    })
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
}

export const listUsers = onCall<unknown, Promise<ListUsersResponse>>(async (request) => {
  requireAdmin(request);
  const users = await userRows();
  return { users, totals: userTotals(users, new Date()) };
});

export const exportUsersCsv = onCall<unknown, Promise<ExportUsersCsvResponse>>(async (request) => {
  const caller = requireAdmin(request, true);
  const users = await userRows();
  await audit({ action: 'users_exported', byUid: caller.uid, byEmail: caller.email, rowCount: users.length });
  logger.info('Users exported', { rows: users.length });
  return { csv: usersToCsv(users), rowCount: users.length };
});

// ---------------------------------------------------------------- Admin messages

export const saveAnnouncement = onCall<SaveAnnouncementRequest, Promise<SaveAnnouncementResponse>>(async (request) => {
  const caller = requireAdmin(request);
  const data = request.data;
  const db = getFirestore();
  const now = Timestamp.now();

  if (data?.action === 'save') {
    const parsed = parseAnnouncement(data);
    if (!parsed.ok) throw new HttpsError('invalid-argument', parsed.reason);
    const { startsAt, endsAt, ...rest } = parsed.value;
    const fields = {
      ...rest,
      ...(startsAt ? { startsAt: Timestamp.fromDate(startsAt) } : {}),
      ...(endsAt ? { endsAt: Timestamp.fromDate(endsAt) } : {}),
      updatedAt: now,
    };
    if (data.id) {
      const ref = db.collection(COLLECTIONS.announcements).doc(data.id);
      const existing = await ref.get();
      if (!existing.exists) throw new HttpsError('not-found', 'That message no longer exists.');
      if (existing.get('status') !== 'draft') throw new HttpsError('failed-precondition', 'Only drafts can be edited.');
      await ref.set({ ...existing.data(), ...fields, link: rest.link ?? null, startsAt: fields.startsAt ?? null, endsAt: fields.endsAt ?? null });
      return { id: ref.id };
    }
    const ref = await db.collection(COLLECTIONS.announcements).add({ ...fields, status: 'draft', createdBy: caller.uid, createdAt: now });
    return { id: ref.id };
  }

  if (!data?.id || !['send', 'end', 'delete'].includes(data?.action)) throw new HttpsError('invalid-argument', 'Unknown action.');
  const ref = db.collection(COLLECTIONS.announcements).doc(data.id);
  const doc = await ref.get();
  if (!doc.exists) throw new HttpsError('not-found', 'That message no longer exists.');

  if (data.action === 'send') {
    if (doc.get('status') !== 'draft') throw new HttpsError('failed-precondition', 'This message was already sent.');
    await ref.update({ status: 'sent', sentBy: caller.uid, sentAt: now, updatedAt: now });
    await audit({ action: 'message_sent', byUid: caller.uid, byEmail: caller.email, targetId: ref.id });
  } else if (data.action === 'end') {
    await ref.update({ status: 'ended', updatedAt: now });
    await audit({ action: 'message_ended', byUid: caller.uid, byEmail: caller.email, targetId: ref.id });
  } else {
    await ref.delete();
    await audit({ action: 'message_deleted', byUid: caller.uid, byEmail: caller.email, targetId: ref.id });
  }
  return { id: ref.id };
});

// ---------------------------------------------------------------- Tip drafts

export const generateTipDrafts = onCall<unknown, Promise<GenerateTipDraftsResponse>>(
  { secrets: [OPENAI_API_KEY], timeoutSeconds: 120 },
  async (request) => {
    const caller = requireAdmin(request);
    const parsed = parseGenerateRequest(request.data);
    if (!parsed.ok) throw new HttpsError('invalid-argument', parsed.reason);
    const { count, topic } = parsed.value;
    const model = OPENAI_MODEL.value();
    const key = OPENAI_API_KEY.value();
    // The secret holds "not-set" until OPS's OpenAI key is added, so other functions can still deploy.
    if (!key || key === 'not-set') throw new HttpsError('failed-precondition', 'Tip drafting isn’t set up yet: the OpenAI key hasn’t been added.');
    if (!model) throw new HttpsError('failed-precondition', 'Tip drafting isn’t set up yet: no OpenAI model is configured.');

    let book: string;
    try {
      const [buf] = await getStorage().bucket().file(BOOK_PATH).download();
      book = buf.toString('utf8');
    } catch {
      throw new HttpsError('failed-precondition', 'Tip drafting isn’t set up yet: the book text hasn’t been uploaded.');
    }

    const prompt = tipPrompt(topic, count, passagesFor(book, topic));
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: prompt.system },
          { role: 'user', content: prompt.user },
        ],
      }),
    });
    if (!res.ok) {
      logger.error('OpenAI request failed', { status: res.status, body: (await res.text()).slice(0, 500) });
      throw new HttpsError('unavailable', 'The drafting service didn’t respond. Try again in a minute.');
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const tips = parseTips(json.choices?.[0]?.message?.content ?? '', count);
    if (tips.length === 0) throw new HttpsError('internal', 'No usable drafts came back. Try again.');

    const db = getFirestore();
    const batchId = db.collection(COLLECTIONS.tips).doc().id;
    const now = Timestamp.now();
    const batch = db.batch();
    for (const text of tips) {
      const ref = db.collection(COLLECTIONS.tips).doc();
      batch.set(ref, { text, topic, status: 'draft', source: 'ai', batchId, createdBy: caller.uid, createdAt: now, updatedAt: now });
      batch.set(ref.collection('history').doc(), { action: 'created', byUid: caller.uid, byEmail: caller.email, at: now, after: { text, topic, status: 'draft' } });
    }
    await batch.commit();
    await audit({ action: 'tips_generated', byUid: caller.uid, byEmail: caller.email, rowCount: tips.length, targetId: batchId });
    logger.info('Tip drafts generated', { count: tips.length, topic });
    return { created: tips.length, batchId };
  },
);
