import type { BankEntryDoc, WithId } from '@/types';
import { entriesIn, withdrawalFor } from '@/utils/bank';

const ts = (seconds: number) => ({ seconds, nanoseconds: 0, toDate: () => new Date(seconds * 1000) });
const entry = (id: string, category: BankEntryDoc['category'], n: number): WithId<BankEntryDoc> => ({
  id,
  category,
  text: id,
  createdAt: ts(n),
  updatedAt: ts(n),
});
const entries = [
  entry('work', 'strength', 1),
  entry('varsity', 'accomplishment', 2),
  entry('coach', 'feedback', 3),
  entry('bounce', 'challenge_overcome', 4),
  entry('mistake', 'statement', 5),
];

describe('withdrawalFor', () => {
  it('returns the drainer’s paired statement and evidence', () => {
    expect(withdrawalFor({ pairedBankIds: ['mistake', 'bounce'] }, entries)).toEqual({
      statements: [entries[4]],
      evidence: [entries[3]],
    });
  });
  it('skips entries deleted since pairing', () => {
    expect(withdrawalFor({ pairedBankIds: ['gone', 'coach'] }, entries)).toEqual({ statements: [], evidence: [entries[2]] });
  });
  it('falls back to recent evidence and all statements when nothing is paired', () => {
    expect(withdrawalFor(null, entries)).toEqual({ statements: [entries[4]], evidence: [entries[1], entries[2], entries[3]] });
    expect(withdrawalFor({ pairedBankIds: [] }, entries).evidence).toHaveLength(3);
  });
});

describe('entriesIn', () => {
  it('filters by category', () => {
    expect(entriesIn(entries, 'feedback').map((e) => e.id)).toEqual(['coach']);
  });
});
