import type { BankCategory, BankEntryDoc, DrainerDoc, WithId } from '@/types';

export const BANK_LIMITS = { textMax: 200, drainersMax: 12, entriesPerCategoryMax: 20 } as const;

/** The book's four kinds of deposit (Ch. 6), plus confidence-building statements. Order = screen order. */
export const BANK_CATEGORIES: readonly { key: BankCategory; title: string; placeholder: string }[] = [
  { key: 'strength', title: 'My strengths and abilities', placeholder: 'My work ethic is strong.' },
  { key: 'accomplishment', title: 'Accomplishments I am proud of', placeholder: 'I made the varsity team as a sophomore.' },
  { key: 'feedback', title: 'Positive feedback I have received', placeholder: 'My coach trusts me in important moments.' },
  { key: 'challenge_overcome', title: 'Challenges I have overcome', placeholder: 'I know how to bounce back from mistakes.' },
  { key: 'statement', title: 'My confidence statements', placeholder: 'One mistake does not define my ability.' },
];

export function entriesIn<T extends Pick<BankEntryDoc, 'category'>>(entries: T[], category: BankCategory): T[] {
  return entries.filter((e) => e.category === category);
}

/** Oldest first, so the Bank reads like a growing record. Unsynced new entries go last. */
export function sortEntries<T extends Pick<BankEntryDoc, 'createdAt'>>(entries: T[]): T[] {
  const time = (e: T) => e.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER;
  return [...entries].sort((a, b) => time(a) - time(b));
}

export interface Withdrawal {
  statements: WithId<BankEntryDoc>[];
  evidence: WithId<BankEntryDoc>[];
}

/**
 * "Make a Withdrawal" (Ch. 6): a drainer's paired statements and evidence. Entries deleted since pairing are skipped.
 * With nothing paired (or no drainer), falls back to up to three pieces of evidence and all statements, so the
 * athlete always gets something back.
 */
export function withdrawalFor(drainer: Pick<DrainerDoc, 'pairedBankIds'> | null, entries: WithId<BankEntryDoc>[], pick = 3): Withdrawal {
  const paired = drainer ? drainer.pairedBankIds.map((id) => entries.find((e) => e.id === id)).filter((e): e is WithId<BankEntryDoc> => !!e) : [];
  const source = paired.length > 0 ? paired : entries;
  const statements = source.filter((e) => e.category === 'statement');
  const evidence = source.filter((e) => e.category !== 'statement');
  return { statements, evidence: paired.length > 0 ? evidence : evidence.slice(-pick) };
}
