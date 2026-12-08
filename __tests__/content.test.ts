import { CHALLENGES } from '@/content/challenges';
import { CUES } from '@/content/cues';
import { EXERCISES, exerciseById } from '@/content/exercises';
import { SPORT_EXAMPLES, sportExample, GENERIC_EXAMPLE } from '@/content/sportExamples';
import { SPORTS } from '@/content/sports';

describe('exercises', () => {
  it('has one exercise per chapter 4–9', () => {
    expect(EXERCISES.map((e) => e.chapter)).toEqual([4, 5, 6, 7, 8, 9]);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(6);
  });

  it('ends every exercise with a commitment from the book', () => {
    for (const e of EXERCISES) {
      const last = e.steps[e.steps.length - 1];
      expect(last.kind).toBe('commit');
      if (last.kind === 'commit') expect(last.statement.source).toBe('book');
    }
  });

  it('only pairs or sorts lists that come earlier in the same exercise', () => {
    for (const e of EXERCISES) {
      const seen = new Set<string>();
      for (const s of e.steps) {
        if (s.kind === 'pairs' || s.kind === 'sort') expect(seen.has(s.fromList)).toBe(true);
        if (s.kind === 'list') seen.add(s.id);
      }
    }
  });

  it('gives every step a unique id within its exercise', () => {
    for (const e of EXERCISES) {
      const ids = e.steps.flatMap((s) => ('id' in s ? [s.id] : []));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('keeps list sizes sensible', () => {
    for (const e of EXERCISES)
      for (const s of e.steps) if (s.kind === 'list') expect(s.minItems).toBeLessThanOrEqual(s.maxItems);
  });
});

describe('challenges', () => {
  it('has a one-week challenge for each exercise, with a tip for every day', () => {
    expect(CHALLENGES.map((c) => c.exercise)).toEqual(EXERCISES.map((e) => e.id));
    for (const c of CHALLENGES) {
      expect(c.dayTips).toHaveLength(c.durationDays);
      expect(c.commitment.source).toBe('book');
      expect(exerciseById(c.exercise).chapter).toBe(c.chapter);
    }
  });

  it('uses the same commitment as its exercise', () => {
    for (const c of CHALLENGES) {
      const commit = exerciseById(c.exercise).steps.at(-1);
      expect(commit?.kind === 'commit' && commit.statement.text).toBe(c.commitment.text);
    }
  });
});

describe('sport examples and cues', () => {
  it('covers every sport in the onboarding list, with a fallback for typed-in sports', () => {
    for (const s of SPORTS) expect(SPORT_EXAMPLES[s]).toBeDefined();
    expect(sportExample('Rowing')).toBe(GENERIC_EXAMPLE);
  });

  it('has cues for each mindset screen', () => {
    expect(CUES.gameDay.map((c) => c.text)).toContain('Less thinking, more doing.');
    expect(CUES.training.length).toBeGreaterThan(0);
  });
});
