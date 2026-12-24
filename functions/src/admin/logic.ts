/**
 * Admin tools (PLAN.md Phase 4): pure logic, unit-tested. No Firebase imports.
 */
import { ANNOUNCEMENT_LIMITS, TIP_TOPICS, type Audience, type SaveAnnouncementRequest, type TipTopic, type UserRow } from '../shared/index.js';

type Parsed<T> = { ok: true; value: T } | { ok: false; reason: string };
const fail = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

// ---------------------------------------------------------------- Users

const CSV_COLUMNS: (keyof UserRow)[] = ['email', 'accountType', 'createdAt', 'lastActiveAt', 'emailVerified', 'linkStatus', 'childProfiles'];

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  // Quote everything; double quotes inside. A leading = + - @ is neutralised so spreadsheets don't run it as a formula.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Owner export: no children's names, birth dates or training data, by design. */
export function usersToCsv(rows: UserRow[]): string {
  return [CSV_COLUMNS.join(','), ...rows.map((r) => CSV_COLUMNS.map((c) => csvCell(r[c])).join(','))].join('\n');
}

export function userTotals(rows: UserRow[], now: Date) {
  const weekAgo = now.getTime() - 7 * 86_400_000;
  return {
    parent: rows.filter((r) => r.accountType === 'parent').length,
    teen: rows.filter((r) => r.accountType === 'teen').length,
    adult: rows.filter((r) => r.accountType === 'adult').length,
    newThisWeek: rows.filter((r) => r.createdAt && Date.parse(r.createdAt) >= weekAgo).length,
  };
}

// ---------------------------------------------------------------- Admin messages

const AUDIENCES: Audience[] = ['parent', 'teen', 'adult'];

export interface AnnouncementInput {
  title: string;
  body: string;
  link?: string;
  audience: Audience[];
  startsAt?: Date;
  endsAt?: Date;
}

/** Validates a draft: lengths, an OPS-site link only, at least one audience, sensible dates. */
export function parseAnnouncement(data: Extract<SaveAnnouncementRequest, { action: 'save' }>): Parsed<AnnouncementInput> {
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const body = typeof data.body === 'string' ? data.body.trim() : '';
  if (!title || title.length > ANNOUNCEMENT_LIMITS.titleMax) return fail(`Title: 1 to ${ANNOUNCEMENT_LIMITS.titleMax} characters.`);
  if (!body || body.length > ANNOUNCEMENT_LIMITS.bodyMax) return fail(`Message: 1 to ${ANNOUNCEMENT_LIMITS.bodyMax} characters.`);

  let link: string | undefined;
  if (data.link && data.link.trim()) {
    try {
      const url = new URL(data.link.trim());
      const host = url.hostname.replace(/^www\./, '');
      if (url.protocol !== 'https:' || host !== ANNOUNCEMENT_LIMITS.linkHost) return fail('Links must go to a page on optimalperformancesolutions.com.');
      link = url.toString();
    } catch {
      return fail('That link isn’t a valid web address.');
    }
  }

  const audience = Array.isArray(data.audience) ? AUDIENCES.filter((a) => data.audience.includes(a)) : [];
  if (audience.length === 0) return fail('Choose who sees it.');

  const startsAt = data.startsAt ? new Date(data.startsAt) : undefined;
  const endsAt = data.endsAt ? new Date(data.endsAt) : undefined;
  if ((startsAt && Number.isNaN(startsAt.getTime())) || (endsAt && Number.isNaN(endsAt.getTime()))) return fail('Check the dates.');
  if (startsAt && endsAt && endsAt <= startsAt) return fail('The end date must be after the start date.');

  return { ok: true, value: { title, body, audience, ...(link ? { link } : {}), ...(startsAt ? { startsAt } : {}), ...(endsAt ? { endsAt } : {}) } };
}

// ---------------------------------------------------------------- Tip drafts (OpenAI)

export const TIP_LIMITS = { countMax: 25, textMin: 20, textMax: 280, sourceChars: 24_000 } as const;

const TOPIC_WORDS: Record<TipTopic, string[]> = {
  confidence: ['confidence', 'believe', 'belief', 'doubt', 'bank', 'evidence'],
  focus: ['focus', 'distract', 'refocus', 'present', 'control', 'attention'],
  pressure: ['pressure', 'nerves', 'anxiety', 'breath', 'calm', 'expectation'],
  mistakes: ['mistake', 'error', 'bounce back', 'reset', 'next play', 'fail'],
  preparation: ['prepare', 'preparation', 'routine', 'warm up', 'pre-game', 'practice'],
  reflection: ['reflect', 'keeps', 'tweaks', 'learn', 'improve', 'growth'],
};

export function parseGenerateRequest(data: unknown): Parsed<{ count: number; topic: TipTopic }> {
  const d = (data ?? {}) as { count?: unknown; topic?: unknown };
  const count = typeof d.count === 'number' ? Math.floor(d.count) : NaN;
  if (!(count >= 1 && count <= TIP_LIMITS.countMax)) return fail(`Choose 1 to ${TIP_LIMITS.countMax} drafts.`);
  if (!TIP_TOPICS.includes(d.topic as TipTopic)) return fail('Choose a topic.');
  return { ok: true, value: { count, topic: d.topic as TipTopic } };
}

/** The book's paragraphs most about the topic, up to the size limit, in book order. */
export function passagesFor(bookText: string, topic: TipTopic, maxChars: number = TIP_LIMITS.sourceChars): string {
  const paragraphs = bookText.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => p.length > 80);
  const words = TOPIC_WORDS[topic];
  const scored = paragraphs.map((p, i) => ({ i, p, score: words.reduce((n, w) => n + (p.toLowerCase().split(w).length - 1), 0) }));
  const picked: typeof scored = [];
  let size = 0;
  for (const s of [...scored].filter((s) => s.score > 0).sort((a, b) => b.score - a.score)) {
    if (size + s.p.length > maxChars) continue;
    picked.push(s);
    size += s.p.length;
  }
  return picked.sort((a, b) => a.i - b.i).map((s) => s.p).join('\n\n');
}

export function tipPrompt(topic: TipTopic, count: number, passages: string): { system: string; user: string } {
  return {
    system: [
      'You write short daily mental-performance tips for athletes aged 9 to 18, using ONLY the ideas in the book excerpts provided.',
      'Each tip: one or two plain sentences, under 280 characters, practical, encouraging, and something the athlete controls.',
      'Never give medical or psychological advice, never mention diagnoses, and never promise results such as winning.',
      'Reply with JSON only: {"tips": ["...", "..."]}.',
    ].join(' '),
    user: `Topic: ${topic}. Write ${count} different tips.\n\nBook excerpts (Master Your Mind, Master Your Game):\n\n${passages}`,
  };
}

/** Reads the model's JSON, keeps well-formed tips of the right length, drops repeats, caps the count. */
export function parseTips(content: string, count: number): string[] {
  let tips: unknown;
  try {
    tips = (JSON.parse(content) as { tips?: unknown }).tips;
  } catch {
    return [];
  }
  if (!Array.isArray(tips)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tips) {
    if (typeof t !== 'string') continue;
    const text = t.replace(/\s+/g, ' ').trim();
    const key = text.toLowerCase();
    if (text.length < TIP_LIMITS.textMin || text.length > TIP_LIMITS.textMax || seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= count) break;
  }
  return out;
}
