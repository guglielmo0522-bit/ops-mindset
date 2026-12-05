import type { LocalDate } from '@/types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day for a Date, "YYYY-MM-DD" (device time zone). */
export function toLocalDate(d: Date = new Date()): LocalDate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parse "YYYY-MM-DD" as local midnight. */
export function fromLocalDate(s: LocalDate): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Add whole days, safe across daylight-saving changes. */
export function addDays(s: LocalDate, days: number): LocalDate {
  const d = fromLocalDate(s);
  d.setDate(d.getDate() + days);
  return toLocalDate(d);
}

/** Whole calendar days from a to b (b - a). */
export function daysBetween(a: LocalDate, b: LocalDate): number {
  const ms = Date.UTC(...ymd(b)) - Date.UTC(...ymd(a));
  return Math.round(ms / 86_400_000);
}

function ymd(s: LocalDate): [number, number, number] {
  const [y, m, d] = s.split('-').map(Number);
  return [y, m - 1, d];
}

export function isLocalDate(s: string): s is LocalDate {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && toLocalDate(fromLocalDate(s)) === s;
}
