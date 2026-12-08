/**
 * Builds docs/content-review.md from src/content, for Alex to review the drafted app content.
 * Run: npm run content:review   (Node 24 runs TypeScript directly)
 * Labels: [BOOK] verbatim from the book, [ADAPTED] the book's example reworded, [NEW] written for the app.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CHALLENGES } from '../src/content/challenges.ts';
import { COMMITMENT } from '../src/content/commitment.ts';
import { CUES } from '../src/content/cues.ts';
import { EXERCISES, type ExerciseStep, type Source, type Text } from '../src/content/exercises.ts';
import { AAR, AAR_INTRO, CONSISTENCY_NOTE, PILLARS, PILLARS_INTRO } from '../src/content/intro.ts';
import { GENERIC_EXAMPLE, SPORT_EXAMPLES } from '../src/content/sportExamples.ts';
import { LEVELS, SPORTS } from '../src/content/sports.ts';

const LABEL: Record<Source, string> = { book: '[BOOK]', adapted: '[ADAPTED]', new: '[NEW]' };
const t = (x: Text) => `${LABEL[x.source]} ${x.text}`;
const out: string[] = [];
const p = (...lines: string[]) => out.push(...lines);

p(
  '# OPS Mindset: app content for review',
  '',
  'Drafted from *Master Your Mind, Master Your Game* for the OPS Mindset app (v1.0).',
  '',
  '**How to review:** text marked **[BOOK]** is word for word from the book. **[ADAPTED]** is a book example reworded for the app. **[NEW]** was written for the app: please check it most closely. Comment on anything to change, cut or add.',
  '',
  '---',
  '',
  '## 1. Onboarding',
  '',
  `### Three pillars (adapted from Chapter 3)  \n[ADAPTED] ${PILLARS_INTRO}`,
  '',
  ...PILLARS.map((x) => `- **${x.title}:** [ADAPTED] ${x.body}`),
  '',
  `### AAR (adapted from Chapter 3)  \n[ADAPTED] ${AAR_INTRO}`,
  '',
  ...AAR.map((x) => `- **${x.title}:** [ADAPTED] ${x.body}`),
  '',
  `[ADAPTED] ${CONSISTENCY_NOTE}`,
  '',
  `### ${COMMITMENT.title}: ${COMMITMENT.subtitle}`,
  '',
  '[BOOK] Shown in full at the end of onboarding; the athlete signs by typing their name.',
  '',
  ...COMMITMENT.sections.flatMap((s) => [s.heading ? `**${s.heading}**  ` : '', s.body, '']),
  '### Sports and levels',
  '',
  `Sports to choose from (athletes can also type their own): ${SPORTS.join(', ')}.`,
  '',
  `Levels: ${LEVELS.map((l) => l.label).join(', ')}.`,
  '',
  '---',
  '',
  '## 2. The six guided exercises',
  '',
  'One per "Put It Into Practice" task in Chapters 4–9. Each follows Awareness → Action → Reaction.',
  '',
);

function step(s: ExerciseStep, i: number) {
  p(`**Step ${i + 1}. ${s.title}**`, '');
  switch (s.kind) {
    case 'info':
      s.body.forEach((b) => p(`> ${t(b)}`, ''));
      break;
    case 'list':
      p(t(s.prompt), '');
      if (s.examples) p(`*${t(s.examples)}*`, '');
      p(`(The athlete writes ${s.minItems === s.maxItems ? s.maxItems : `${s.minItems}–${s.maxItems}`} items.)`, '');
      break;
    case 'pairs':
      p(t(s.prompt), '', `For each item: "${s.answerLabel}"`, '');
      if (s.example) p(`*Example ${LABEL[s.example.source]}: "${s.example.from}" → "${s.example.to}"*`, '');
      break;
    case 'fields':
      if (s.prompt) p(t(s.prompt), '');
      s.fields.forEach((f) => p(`- ${f.label}${f.placeholder ? ` (hint: "${f.placeholder}")` : ''}`));
      p('');
      if (s.remember) p(`*${t(s.remember)}*`, '');
      break;
    case 'choice':
      p(t(s.prompt), '');
      s.options.forEach((o) => p(`- ${o.label}${o.detail ? `: ${o.detail}` : ''}`));
      p(s.allowOwn ? '- *(or add your own)*' : '', '');
      break;
    case 'sort':
      p(t(s.prompt), '', `Groups: "${s.groups[0]}" / "${s.groups[1]}"`, '');
      break;
    case 'commit':
      if (s.reminder) p(t(s.reminder), '');
      p(`**My commitment:** ${t(s.statement)}`, '');
      break;
  }
}

EXERCISES.forEach((e, n) => {
  p(`### 2.${n + 1} ${e.title} (Chapter ${e.chapter})`, '', t(e.summary), '');
  p(`- **Awareness:** ${t(e.aar.awareness)}`, `- **Action:** ${t(e.aar.action)}`, `- **Reaction:** ${t(e.aar.reaction)}`, '');
  e.steps.forEach(step);
  if (e.reflection) p('**Afterwards, the athlete answers:**', '', ...e.reflection.map((r) => `- ${t(r)}`), '');
});

p('---', '', '## 3. Commitment Challenges (one week each)', '', 'Each unlocks after its exercise. The athlete checks in once a day: Yes / Partly / No, with an optional note.', '');
CHALLENGES.forEach((c, n) => {
  p(`### 3.${n + 1} ${c.title} [NEW title] (Chapter ${c.chapter})`, '', `**Commitment:** ${t(c.commitment)}`, '', `**Daily check-in:** ${t(c.dailyCheckIn)}`, '', '**Tips for days 1–7:**', '');
  c.dayTips.forEach((d, i) => p(`${i + 1}. ${t(d)}`));
  p('');
});

p('---', '', '## 4. Mindset cues', '');
const cueTitles: Record<keyof typeof CUES, string> = {
  gameDay: 'Game-Day Mindset screen',
  training: 'Training Mindset screen',
  refocus: 'Refocusing cue words',
  confidence: 'Confidence statements',
};
(Object.keys(CUES) as (keyof typeof CUES)[]).forEach((k) => p(`**${cueTitles[k]}**`, '', ...CUES[k].map((c) => `- ${t(c)}`), ''));

p('---', '', '## 5. Sport examples', '', 'Shown inside exercises, matched to the athlete\'s sport.', '');
p('| Sport | Performance goals | Confidence Bank deposit | Keep | Tweak |', '|---|---|---|---|---|');
const row = (sport: string, e: typeof GENERIC_EXAMPLE) =>
  p(`| ${sport} | ${LABEL[e.performanceGoals.source]} ${e.performanceGoals.items.join('; ')} | ${LABEL[e.deposit.source]} ${e.deposit.text} | ${LABEL[e.keep.source]} ${e.keep.text} | ${LABEL[e.tweak.source]} ${e.tweak.text} |`);
Object.entries(SPORT_EXAMPLES).forEach(([sport, e]) => row(sport, e));
row('*Any other sport*', GENERIC_EXAMPLE);
p('');

const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'content-review.md');
writeFileSync(target, out.join('\n'));
console.log(`Wrote ${target}`);
