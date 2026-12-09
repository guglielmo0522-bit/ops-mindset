/** Pure helpers for the data export, kept free of Firebase so they can be unit tested. */

interface TimestampShape {
  toDate(): Date;
}
interface ReferenceShape {
  path: string;
  firestore: unknown;
}

function isTimestamp(value: object): value is TimestampShape {
  return typeof (value as TimestampShape).toDate === 'function';
}
function isReference(value: object): value is ReferenceShape {
  return typeof (value as ReferenceShape).path === 'string' && 'firestore' in value;
}

/** Converts Firestore values to plain JSON: timestamps to ISO strings, references to paths. */
export function toPlain(value: unknown): unknown {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(toPlain);
  if (value instanceof Date) return value.toISOString();
  if (isTimestamp(value)) return value.toDate().toISOString();
  if (isReference(value)) return value.path;
  if (value instanceof Uint8Array) return Buffer.from(value).toString('base64');
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value)) out[key] = toPlain(inner);
  return out;
}

export function plainRecord(data: Record<string, unknown> | undefined): Record<string, unknown> {
  return toPlain(data ?? {}) as Record<string, unknown>;
}

/** ops-mindset-data-2026-12-08.json, or ops-mindset-maya-2026-12-08.json for one profile. */
export function exportFileName(at: Date, profileName?: string): string {
  const day = at.toISOString().slice(0, 10);
  const slug = profileName
    ?.normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
  return `ops-mindset-${slug || 'data'}-${day}.json`;
}
