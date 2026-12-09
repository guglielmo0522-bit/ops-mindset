import { Timestamp } from 'firebase-admin/firestore';

import { exportFileName, plainRecord, toPlain } from '../../src/export/logic.js';

describe('toPlain', () => {
  it('turns timestamps into ISO strings, deep inside objects and arrays', () => {
    const at = Timestamp.fromDate(new Date('2026-12-08T15:30:00Z'));
    expect(
      plainRecord({ createdAt: at, schedule: { kind: 'days', days: [1, 3] }, history: [{ at }], note: null, done: true }),
    ).toEqual({
      createdAt: '2026-12-08T15:30:00.000Z',
      schedule: { kind: 'days', days: [1, 3] },
      history: [{ at: '2026-12-08T15:30:00.000Z' }],
      note: null,
      done: true,
    });
  });

  it('handles dates, missing data and plain values', () => {
    expect(toPlain(new Date('2026-01-02T00:00:00Z'))).toBe('2026-01-02T00:00:00.000Z');
    expect(toPlain(undefined)).toBeNull();
    expect(plainRecord(undefined)).toEqual({});
    expect(toPlain('text')).toBe('text');
  });
});

describe('exportFileName', () => {
  const at = new Date('2026-12-08T23:00:00Z');
  it('names whole-account exports by date', () => {
    expect(exportFileName(at)).toBe('ops-mindset-data-2026-12-08.json');
  });
  it('uses a safe version of the profile name', () => {
    expect(exportFileName(at, 'Zoë  O’Brien!')).toBe('ops-mindset-zoe-o-brien-2026-12-08.json');
    expect(exportFileName(at, '😀')).toBe('ops-mindset-data-2026-12-08.json');
  });
});
