import { DEFAULT_CUE, linesToList, refocusStats, resetSteps } from '@/utils/refocus';

describe('resetSteps', () => {
  it('uses a breath and the book’s cue when there is no plan', () => {
    expect(resetSteps(null).map((s) => s.key)).toEqual(['breath', 'cue']);
    expect(resetSteps(null).at(-1)?.title).toBe(DEFAULT_CUE);
  });
  it('follows the athlete’s plan', () => {
    const steps = resetSteps({ resetBreath: false, physicalReset: 'Brush my shoulder', cueWord: 'Trust' });
    expect(steps.map((s) => [s.key, s.title])).toEqual([
      ['physical', 'Reset'],
      ['cue', 'Trust'],
    ]);
    expect(resetSteps({ resetBreath: true, cueWord: 'Compete' }).map((s) => s.key)).toEqual(['breath', 'cue']);
  });
  it('always includes a breath if the plan has no other reset', () => {
    expect(resetSteps({ resetBreath: false }).map((s) => s.key)).toEqual(['breath', 'cue']);
  });
});

describe('linesToList', () => {
  it('cleans one-per-line text', () => {
    expect(linesToList(' My effort \n\nMy  attitude\n', 8)).toEqual(['My effort', 'My attitude']);
    expect(linesToList('a\nb\nc', 2)).toEqual(['a', 'b']);
  });
});

describe('refocusStats', () => {
  it('counts uses and successes', () => {
    expect(refocusStats([{ used: true, worked: true }, { used: true, worked: false }, { used: false }])).toEqual({ used: 2, worked: 1 });
  });
});
