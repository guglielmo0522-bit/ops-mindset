/**
 * The six guided exercises, one per "Put It Into Practice" task in Chapters 4–9 of
 * "Master Your Mind, Master Your Game" (© Optimal Performance Solutions).
 *
 * DRAFT FOR ALEX'S REVIEW (PLAN.md, Owner Action Items #7).
 * - Text marked `source: 'book'` is verbatim from the book (prompts, examples and commitments).
 * - Text marked `source: 'adapted'` is the book's idea or example, reworded for the app.
 * - Text marked `source: 'new'` was written for the app (short intros, AAR summaries, app wording) and needs review.
 * Every exercise follows Awareness → Action → Reaction (AAR). The Phase 3 screens render these steps.
 */

/** book = verbatim from the book; adapted = the book's example, reworded; new = written for the app. */
export type Source = 'book' | 'adapted' | 'new';

export interface Text {
  text: string;
  source: Source;
}

export type ExerciseStep =
  /** Explanation screen. */
  | { kind: 'info'; title: string; body: Text[] }
  /** The athlete writes a list (outcomes, distractions, Keeps...). */
  | { kind: 'list'; id: string; title: string; prompt: Text; examples?: Text; minItems: number; maxItems: number }
  /** For each item of an earlier list, the athlete writes a matching answer (outcome → performance goal). */
  | { kind: 'pairs'; id: string; title: string; prompt: Text; fromList: string; answerLabel: string; example?: { from: string; to: string; source: Source } }
  /** Several labelled short answers. */
  | { kind: 'fields'; id: string; title: string; prompt?: Text; fields: { id: string; label: string; placeholder?: string }[]; remember?: Text }
  /** Pick from options (with "add your own"). */
  | { kind: 'choice'; id: string; title: string; prompt: Text; options: { id: string; label: string; detail?: string }[]; multiple: boolean; allowOwn: boolean }
  /** Sort earlier list items into two groups. */
  | { kind: 'sort'; id: string; title: string; prompt: Text; fromList: string; groups: [string, string] }
  /** The chapter's commitment, signed with the athlete's name. */
  | { kind: 'commit'; title: string; reminder?: Text; statement: Text };

export interface Exercise {
  id: ExerciseId;
  chapter: number;
  /** The book's "Put It Into Practice" title. */
  title: string;
  /** Where it lives in the app. */
  feature: 'goals' | 'focus' | 'confidence' | 'mindsets' | 'pregame' | 'reflection';
  summary: Text;
  aar: { awareness: Text; action: Text; reaction: Text };
  steps: ExerciseStep[];
  /** Questions to answer after practice or competition (used by follow-ups and the mindset check). */
  reflection?: Text[];
}

export type ExerciseId = 'performance-goals' | 'focus-refocus' | 'confidence-bank' | 'two-mindsets' | 'pregame-routine' | 'keeps-tweaks';

const book = (text: string): Text => ({ text, source: 'book' });
const app = (text: string): Text => ({ text, source: 'new' });

export const EXERCISES: readonly Exercise[] = [
  // ---------------------------------------------------------------- Chapter 4
  {
    id: 'performance-goals',
    chapter: 4,
    title: 'Turn Outcome Expectations Into Performance Goals',
    feature: 'goals',
    summary: app(
      'Expecting a result (“I need to win”) adds pressure. Performance goals are the specific things you control in the moment that move you toward that result.',
    ),
    aar: {
      awareness: app('Notice the outcomes you’re expecting of yourself.'),
      action: app('Turn each one into actions and skills you control.'),
      reaction: app('Less pressure, and full focus on the play in front of you.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Win the small battles',
        body: [
          book('You can’t achieve your end goal without focusing on the process of getting there.'),
          book('It’s important that these goals do not bring forth added pressure. If you attempt to complete the goal, then you are doing your job.'),
        ],
      },
      {
        kind: 'list',
        id: 'outcomes',
        title: 'Identify your outcome expectations',
        prompt: book('What are you expecting yourself to achieve? Write down expectations that focus on outcomes you want to accomplish.'),
        examples: book('Examples: “I need to score today.” “I want to be a starter.” “I need to win.”'),
        minItems: 1,
        maxItems: 3,
      },
      {
        kind: 'pairs',
        id: 'goals',
        title: 'Create your performance goals',
        prompt: book(
          'For each outcome, identify a specific action or skill you can control that will help you work toward that outcome. Focus on what you can do rather than what you hope will happen.',
        ),
        fromList: 'outcomes',
        answerLabel: 'To work toward my outcome, I will:',
        example: {
          from: 'I want to score a goal.',
          to: 'I will practice creating space, making effective runs, and hitting my target.',
          source: 'book',
        },
      },
      {
        kind: 'commit',
        title: 'Commit 100% to your performance goals',
        reminder: book('Remember, you cannot guarantee an outcome, but you can commit fully to the actions that help you improve.'),
        statement: book(
          'I commit to practicing these performance goals consistently in training and competition. I will focus on what I can control, trust the process, and give my best effort regardless of the outcome.',
        ),
      },
    ],
  },

  // ---------------------------------------------------------------- Chapter 5
  {
    id: 'focus-refocus',
    chapter: 5,
    title: 'Master Your Focus and Refocus',
    feature: 'focus',
    summary: app(
      'Focus on what you control, in the present moment. Distractions will happen; a refocusing technique brings you back within seconds.',
    ),
    aar: {
      awareness: book('Become aware that you are distracted.'),
      action: book('Commit to an action to refocus back on the present moment.'),
      reaction: app('You move on within seconds instead of dwelling on it.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Control the controllables',
        body: [
          book('When athletes try to control the uncontrollable, they become distracted, put more pressure on themselves, and are more likely to experience emotional outbreaks.'),
          book('Our minds cannot be in two places at once, past and present or future and present.'),
        ],
      },
      {
        kind: 'list',
        id: 'controllables',
        title: 'Within my control',
        prompt: book('Make two lists related to your sport. In the first, write down things within your control.'),
        examples: book('My effort, attitude, preparation, body language, communication, and response to mistakes.'),
        minItems: 1,
        maxItems: 8,
      },
      {
        kind: 'list',
        id: 'uncontrollables',
        title: 'Outside my control',
        prompt: book('In the second, write down things outside your control.'),
        examples: book('Referees’ decisions, opponents’ performance, playing time, crowd reactions, and the outcome of a game.'),
        minItems: 1,
        maxItems: 8,
      },
      {
        kind: 'list',
        id: 'distractions',
        title: 'Identify your distractions',
        prompt: book(
          'Write down the thoughts, situations, or people that tend to distract you during competition. Be honest about what takes your attention away from the present moment.',
        ),
        examples: book('Examples: dwelling on a mistake, worrying about what my coach thinks, focusing on the score, or worrying about people watching me.'),
        minItems: 1,
        maxItems: 4,
      },
      {
        kind: 'choice',
        id: 'technique',
        title: 'Create your refocusing technique',
        prompt: book(
          'Choose a simple technique you can use whenever you notice yourself getting distracted. Your goal is not to eliminate every distraction, but to recognize it and bring your attention back to what matters.',
        ),
        options: [
          { id: 'breath', label: 'Reset breath', detail: 'Take one deep breath and relax your body.' },
          { id: 'cue', label: 'Positive cue word', detail: 'Say “Next play,” “Trust,” or “Compete” to yourself or come up with your own unique phrase' },
          { id: 'physical', label: 'Physical reset', detail: 'Adjust your posture, clap your hands, brush your shoulder, or find your own unique signal' },
        ],
        multiple: true,
        allowOwn: true,
      },
      {
        kind: 'fields',
        id: 'techniqueDetail',
        title: 'Make it yours',
        prompt: book('You want to make the phrase something that resonates with you.'),
        fields: [
          { id: 'cueWord', label: 'My cue word or phrase', placeholder: 'Next play' },
          { id: 'physicalReset', label: 'My physical reset', placeholder: 'Brush my shoulder' },
        ],
      },
      {
        kind: 'commit',
        title: 'Commit to the process',
        reminder: book(
          'For the next week, practice using your refocusing technique during every practice and competition. Each time you catch yourself getting distracted, use your technique and redirect your attention to the next task.',
        ),
        statement: book('I will focus on what I can control and refocus whenever my attention drifts away from the present moment.'),
      },
    ],
    reflection: [app('Did I use my refocusing technique?'), app('Did it work?')],
  },

  // ---------------------------------------------------------------- Chapter 6
  {
    id: 'confidence-bank',
    chapter: 6,
    title: 'Building Your Confidence Bank',
    feature: 'confidence',
    summary: app(
      'Confidence can be built. Store concrete evidence of your abilities in your Confidence Bank, and make a withdrawal whenever self-doubt shows up.',
    ),
    aar: {
      awareness: book('Become aware of what is causing your Confidence Drainers.'),
      action: book('Dispute them by making a withdrawal from your Confidence Bank.'),
      reaction: book('Restore your self-belief.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Confidence is built, not given',
        body: [
          book('Confidence is the ability to maintain belief in yourself in any given situation.'),
          book('The number one source of confidence is practice and preparation.'),
        ],
      },
      {
        kind: 'fields',
        id: 'deposits',
        title: 'Make deposits into your Confidence Bank',
        prompt: book(
          'Write down your strengths, abilities, past accomplishments, and positive feedback you have received from coaches, teammates, or others. Include moments when you overcame a challenge, performed well under pressure, or showed resilience.',
        ),
        fields: [
          { id: 'strengths', label: 'My strengths and abilities' },
          { id: 'accomplishments', label: 'Accomplishments I am proud of' },
          { id: 'feedback', label: 'Positive feedback I have received' },
          { id: 'challenges', label: 'Challenges I have overcome' },
        ],
        remember: book('Examples: My work ethic is strong. I have improved my skills through practice. My coach trusts me in important moments. I know how to bounce back from mistakes.'),
      },
      {
        kind: 'list',
        id: 'drainers',
        title: 'Identify your Confidence Drainers',
        prompt: book('Write down the thoughts, situations, or experiences that cause you to doubt yourself or lower your confidence.'),
        examples: book(
          'Examples: Comparing myself to other athletes, making a mistake, worrying about what others think, focusing on past failures, or being afraid of letting my team down.',
        ),
        minItems: 1,
        maxItems: 3,
      },
      {
        kind: 'pairs',
        id: 'statements',
        title: 'Challenge self-doubt with your Confidence Bank',
        prompt: book(
          'When a self-doubting thought appears, do not automatically believe it. Recognize the thought, challenge it with evidence, and remind yourself of the strengths and accomplishments you have already identified.',
        ),
        fromList: 'drainers',
        answerLabel: 'My confidence-building statement:',
        example: {
          from: 'I always make mistakes under pressure.',
          to: 'I’ve handled pressure before, and one mistake does not define my ability.',
          source: 'book',
        },
      },
      {
        kind: 'commit',
        title: 'Commit to building your confidence',
        reminder: book(
          'Confidence does not mean believing you will always succeed. It means trusting your preparation, recognizing your abilities, and believing you can respond to challenges.',
        ),
        statement: book(
          'I will stop allowing self-doubt to define me and start using the evidence of my strengths, preparation, and past experiences to build my confidence.',
        ),
      },
    ],
  },

  // ---------------------------------------------------------------- Chapter 7
  {
    id: 'two-mindsets',
    chapter: 7,
    title: 'Train to Grow, Compete to Perform',
    feature: 'mindsets',
    summary: app(
      'Practice with an active, evaluating Training Mindset. Compete with a passive, trusting Game-Day Mindset. Notice when you switch, and switch back.',
    ),
    aar: {
      awareness: app('Notice when you’re in the wrong mindset for the moment.'),
      action: app('Use your reminder or cue to switch back.'),
      reaction: app('You learn in practice and trust your training in competition.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Two mindsets',
        body: [
          book('The goal is to make practice uncomfortable so that games and competitions become comfortable.'),
          book('A game or competition is the time when you want to let your body perform instinctively because you trust your training habits.'),
        ],
      },
      {
        kind: 'fields',
        id: 'training',
        title: 'My Training Mindset',
        prompt: book('Identify the thoughts, attitudes, and behaviors you want to bring to each setting.'),
        fields: [
          { id: 'mistakes', label: 'How I approach mistakes' },
          { id: 'focus', label: 'What I focus on improving' },
          { id: 'challenges', label: 'How I respond to challenges' },
          { id: 'selfTalk', label: 'What I tell myself when things get difficult' },
        ],
      },
      {
        kind: 'fields',
        id: 'gameDay',
        title: 'My Game-Day Mindset',
        fields: [
          { id: 'mistakes', label: 'How I approach mistakes' },
          { id: 'focus', label: 'What I focus on during competition' },
          { id: 'pressure', label: 'How I respond to pressure' },
          { id: 'selfTalk', label: 'What I tell myself when things get difficult' },
        ],
        remember: book('Practice is where you learn and develop. Competition is where you trust your preparation and perform.'),
      },
      {
        kind: 'fields',
        id: 'reminders',
        title: 'Commit to using the right mindset',
        prompt: book(
          'Before each practice, remind yourself that your goal is to learn, experiment, embrace mistakes, and improve. Before each competition, remind yourself to trust your preparation, stay present, commit to your decisions, and compete confidently.',
        ),
        fields: [
          { id: 'practice', label: 'My reminder before practice will be', placeholder: 'Focus on improvement' },
          { id: 'game', label: 'My reminder before competition will be', placeholder: 'You’ve put in the work. Now go play.' },
        ],
      },
      {
        kind: 'commit',
        title: 'Commit to the correct mindset',
        reminder: book(
          'For the next week, intentionally practice using your Training Mindset during every practice and your Game-Day Mindset during every competition. Reflect afterward on how well you applied each mindset.',
        ),
        statement: book(
          'I will embrace mistakes as opportunities to grow in practice and trust my preparation when it is time to compete. I will recognize when my mindset shifts and work to bring myself back to what the moment requires.',
        ),
      },
    ],
    // The mindset check after every Practice or Game session (PLAN.md feature B).
    reflection: [
      book('Did I use the right mindset for the situation?'),
      book('When did I notice myself switching mindsets?'),
      book('What triggered the switch?'),
      book('What can I do differently next time?'),
    ],
  },

  // ---------------------------------------------------------------- Chapter 8
  {
    id: 'pregame-routine',
    chapter: 8,
    title: 'Build Your Pre-Game Mental Routine',
    feature: 'pregame',
    summary: app(
      'Warm up your mind like you warm up your body. Start managing your thoughts from the first moment you think about the competition.',
    ),
    aar: {
      awareness: book('Pay attention to the thoughts that come up when you first start thinking about an upcoming competition.'),
      action: app('Use your chosen mental warm-up tools, on a schedule.'),
      reaction: app('You step into competition prepared, positive and in the Game-Day Mindset.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Two games are going on',
        body: [
          book('Every time you step or get ready to step onto the playing field, there are two games going on. The actual game taking place and the game going on in your head.'),
          book('The mind is a muscle. Just like a baseball pitcher warms up his arm or a runner gets their legs ready, the mind also needs to warm up.'),
        ],
      },
      {
        kind: 'list',
        id: 'thoughts',
        title: 'Identify your pre-game thoughts',
        prompt: book(
          'Pay attention to the thoughts that come up when you first start thinking about an upcoming competition. Identify which thoughts help you feel prepared and confident and which ones create anxiety, pressure, or self-doubt.',
        ),
        examples: book('Examples: “What if I make a mistake?” “I hope my coach is happy with my performance.” “I’ve prepared for this, and I’m ready to compete.”'),
        minItems: 1,
        maxItems: 6,
      },
      {
        kind: 'sort',
        id: 'thoughtsSorted',
        title: 'Helpful or unhelpful?',
        prompt: app('Sort each thought. Keep the helpful ones; your tools will handle the rest.'),
        fromList: 'thoughts',
        groups: ['Helps me feel prepared', 'Creates anxiety, pressure or doubt'],
      },
      {
        kind: 'choice',
        id: 'tools',
        title: 'Choose your mental warm-up tools',
        prompt: book('Choose mental performance tools that help you manage unhelpful thoughts and prepare yourself to compete. Pick the strategies that work best for you.'),
        options: [
          { id: 'selfTalk', label: 'Positive self-talk or confidence statements' },
          { id: 'bank', label: 'Reviewing your Confidence Bank' },
          { id: 'visualization', label: 'Visualization of successful execution' },
          { id: 'breathing', label: 'Deep breathing to manage nerves' },
          { id: 'music', label: 'Listening to music that helps you feel focused and energized' },
          { id: 'processGoals', label: 'Setting process goals for the competition' },
        ],
        multiple: true,
        allowOwn: true,
      },
      {
        kind: 'fields',
        id: 'schedule',
        title: 'Create your pre-game schedule',
        prompt: book('Decide when you will use each tool so that your mental warm-up becomes a consistent part of your preparation.'),
        fields: [
          { id: 'dayBefore', label: 'The day before competition' },
          { id: 'onTheWay', label: 'On the way to competition' },
          { id: 'thirtyMin', label: '30 minutes before competition' },
          { id: 'immediately', label: 'Immediately before competing' },
        ],
        remember: book('Make sure your routine fits your sport, schedule, and personal needs.'),
      },
      {
        kind: 'commit',
        title: 'Commit to consistency',
        reminder: book(
          'Practice your mental warm-up before every competition. Just as your physical warm-up prepares your body, your mental warm-up helps prepare your mind to compete. Adjust your routine as you learn what works best for you.',
        ),
        statement: book(
          'I will take responsibility for preparing my mind just as I prepare my body. I will develop a consistent pre-game mental routine that helps me manage my thoughts, build confidence, and focus on performing my best.',
        ),
      },
    ],
    reflection: [
      book('Which parts of my mental warm-up helped me most?'),
      book('Did I follow my routine consistently?'),
      book('What would I change before my next competition?'),
    ],
  },

  // ---------------------------------------------------------------- Chapter 9
  {
    id: 'keeps-tweaks',
    chapter: 9,
    title: 'Turn Post-Game Reflection Into Improvement',
    feature: 'reflection',
    summary: app(
      'After the emotions settle, look back with a growth mindset: Keeps to continue, Tweaks to improve, and turn Tweaks into performance goals for your next practice.',
    ),
    aar: {
      awareness: app('Notice how you feel after the game, then what went well and what didn’t.'),
      action: app('Write your Keeps and Tweaks, and turn a Tweak into a performance goal.'),
      reaction: app('You head into practice knowing exactly what to work on.'),
    },
    steps: [
      {
        kind: 'info',
        title: 'Steppingstones, not setbacks',
        body: [
          book('Playing badly or losing is not the end of your journey, but the beginning of growth and improvement.'),
          book('You do not want to do this right after a game when your emotions are high. Give yourself time to mentally recoup, then begin analyzing the game.'),
        ],
      },
      {
        kind: 'fields',
        id: 'routine',
        title: 'Establish your post-game analysis routine',
        prompt: book(
          'Choose a time after each competition when you can reflect on your performance with a clear mind. Give yourself time to process your emotions before evaluating how you played.',
        ),
        fields: [{ id: 'time', label: 'My ideal time to reflect after a competition is', placeholder: 'The next day, after school' }],
      },
      {
        kind: 'list',
        id: 'keeps',
        title: 'My Keeps: what I want to continue doing',
        prompt: book(
          'Evaluate your performance by identifying what you want to continue doing (Keeps) and what you want to improve (Tweaks). Focus on your effort, decisions, execution, mindset, and response to challenges rather than judging yourself based solely on the result.',
        ),
        examples: book('Use game film if it is available to help you identify specific examples.'),
        minItems: 1,
        maxItems: 3,
      },
      {
        kind: 'list',
        id: 'tweaks',
        title: 'My Tweaks: what I want to improve',
        prompt: app('Effort, decisions, execution, mindset, response to challenges: what will you improve?'),
        minItems: 1,
        maxItems: 3,
      },
      {
        kind: 'pairs',
        id: 'tweakGoals',
        title: 'Turn your Tweaks into performance goals',
        prompt: book(
          'Choose one or two Tweaks to focus on during your next practice. Turn them into specific, controllable performance goals that give you a clear plan for improvement.',
        ),
        fromList: 'tweaks',
        answerLabel: 'My performance goal for the next practice:',
        example: {
          from: 'I lost focus after making a mistake.',
          to: 'I will use my reset routine immediately after every mistake during practice.',
          source: 'book',
        },
      },
      {
        kind: 'commit',
        title: 'Use your Training Mindset to improve',
        reminder: book(
          'Approach your performance goals with a Training Mindset. Be willing to make mistakes, embrace challenges, and put in the effort needed to improve. Focus on the process of getting better rather than expecting immediate results.',
        ),
        statement: book(
          'I will use every competition as an opportunity to learn. I will recognize what I did well, identify areas for improvement, and turn those lessons into purposeful action during practice.',
        ),
      },
    ],
    // Follow-up after the next practice (PLAN.md feature G).
    reflection: [book('Did I work on my performance goals?'), book('What progress did I make?'), book('What do I still need to improve?')],
  },
];

export function exerciseById(id: ExerciseId): Exercise {
  const e = EXERCISES.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown exercise ${id}`);
  return e;
}
