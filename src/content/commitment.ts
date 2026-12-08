/**
 * Mental Game Commitment, from "Master Your Mind, Master Your Game" (page 49), © Optimal Performance Solutions.
 * Verbatim from the book. Alex reviews any change (PLAN.md, Owner Action Items #7).
 * Bump COMMITMENT_VERSION whenever the wording changes.
 */
export const COMMITMENT_VERSION = '2026-12-book';

export const COMMITMENT = {
  title: 'Mental Game Commitment',
  subtitle: 'Master Your Mind, Master Your Game',
  sections: [
    {
      heading: 'My commitment to myself',
      body: 'I understand that becoming a better athlete requires mental strength, consistent effort, and a willingness to grow. I cannot control every outcome, mistake, or challenge I face, but I can control how I respond. I commit to taking ownership of my mental game, focusing on what I can control, and learning from every experience.',
    },
    {
      heading: 'My promise',
      body: 'I understand that progress takes time. I will not expect perfection, but I will commit to getting better. When I make mistakes, I will learn from them. When I face adversity, I will respond with courage. When I struggle, I will remind myself that one performance does not define me.',
    },
    {
      heading: null,
      body: 'I will focus on the process, trust my preparation, and measure my growth by the effort I give and the way I respond to challenges.',
    },
    {
      heading: null,
      body: 'I commit to practicing my mental game just as I practice my physical skills. I will hold myself accountable, embrace the process, and continue working toward becoming the best athlete I can be.',
    },
  ],
} as const;
