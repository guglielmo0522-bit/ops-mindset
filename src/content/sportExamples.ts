/**
 * Multi-sport examples shown inside exercises, matched to the athlete's sport.
 * DRAFT FOR ALEX'S REVIEW. The book gives examples for a few sports (marked `book`, or `adapted` where reworded); the rest were
 * written for the app in the same style (marked `new`) so every athlete sees their own sport.
 */
import type { Source } from './exercises';

export interface SportExample {
  /** Present-moment performance goals, like the book's "Goalie in Soccer: Set feet, Communicate with Team". */
  performanceGoals: { items: string[]; source: Source };
  /** A Confidence Bank deposit. */
  deposit: { text: string; source: Source };
  keep: { text: string; source: Source };
  tweak: { text: string; source: Source };
}

const n = 'new' as const;
const b = 'book' as const;
const a = 'adapted' as const;

export const SPORT_EXAMPLES: Record<string, SportExample> = {
  Soccer: {
    performanceGoals: { items: ['Set feet', 'Communicate with team'], source: b }, // Goalie, from the book
    deposit: { text: 'I led my team in assists last season.', source: n },
    keep: { text: 'My first touch was clean under pressure.', source: n },
    tweak: { text: 'I drifted out of position on corners.', source: n },
  },
  Basketball: {
    performanceGoals: { items: ['Create space for shot', 'Stay low when defending'], source: b },
    deposit: { text: 'My coach trusts me to take the last shot.', source: n },
    keep: { text: 'I stayed low and stopped my player from driving.', source: n },
    tweak: { text: 'My free-throw follow-through was off.', source: n },
  },
  Baseball: {
    performanceGoals: { items: ['Read the ball off the bat', 'Stay balanced in my stance'], source: n },
    deposit: { text: 'I hit over .300 this season.', source: n },
    keep: { text: 'My batting stance was working well and I went 3-4.', source: a },
    tweak: { text: 'My positioning was wrong in the outfield, so I missed the flyball.', source: a },
  },
  Softball: {
    performanceGoals: { items: ['Ready position before every pitch', 'See the ball into the glove'], source: n },
    deposit: { text: 'I made the diving catch that saved the game in the playoffs.', source: n },
    keep: { text: 'I stayed patient at the plate and drew two walks.', source: n },
    tweak: { text: 'I was late getting into ready position at second base.', source: n },
  },
  Football: {
    performanceGoals: { items: ['Explode off the snap', 'Keep my eyes on my assignment'], source: n },
    deposit: { text: 'I’ve started every game for two seasons.', source: n },
    keep: { text: 'I fired off the line on every snap.', source: n },
    tweak: { text: 'I looked into the backfield and lost my man.', source: n },
  },
  Volleyball: {
    performanceGoals: { items: ['Low, balanced platform', 'Call the ball early'], source: n },
    deposit: { text: 'I served 10 in a row in our last tournament.', source: n },
    keep: { text: 'My passes were on target to the setter.', source: n },
    tweak: { text: 'I hesitated and didn’t call the ball between me and my teammate.', source: n },
  },
  Tennis: {
    performanceGoals: { items: ['Split step on every shot', 'Full follow-through on my serve'], source: n },
    deposit: { text: 'My coach complimented my strong serve, and I qualified for a major tournament.', source: a },
    keep: { text: 'My first-serve percentage was high.', source: n },
    tweak: { text: 'I stopped moving my feet when I got tired in the third set.', source: n },
  },
  Golf: {
    performanceGoals: { items: ['Stay loose', 'Follow through on swing'], source: b },
    deposit: { text: 'I shot my best round ever at the club championship.', source: n },
    keep: { text: 'I committed to every club choice.', source: n },
    tweak: { text: 'I rushed my pre-shot routine on the back nine.', source: n },
  },
  Swimming: {
    performanceGoals: { items: ['Tight streamline', 'Fast kicking'], source: b },
    deposit: { text: 'I dropped two seconds in my 100 free this season.', source: n },
    keep: { text: 'My turns were tight and fast.', source: n },
    tweak: { text: 'I breathed too often in the last 25.', source: n },
  },
  'Track & Field': {
    performanceGoals: { items: ['Drive out of the blocks', 'Relaxed shoulders through the finish'], source: n },
    deposit: { text: 'I set a personal best at the conference meet.', source: n },
    keep: { text: 'My start was strong and low.', source: n },
    tweak: { text: 'I tightened up in the last 50 meters.', source: n },
  },
  'Cross Country': {
    performanceGoals: { items: ['Steady pace on the hills', 'Pass one runner each mile'], source: n },
    deposit: { text: 'I finished in the top 10 at the regional meet.', source: n },
    keep: { text: 'I ran my own pace in the first mile.', source: n },
    tweak: { text: 'I went out too fast and faded on the last hill.', source: n },
  },
  Lacrosse: {
    performanceGoals: { items: ['Protect my stick', 'Move without the ball'], source: n },
    deposit: { text: 'I have strong stick control and led my team in goals last season.', source: a },
    keep: { text: 'I won most of my ground balls.', source: n },
    tweak: { text: 'I forced passes into traffic.', source: n },
  },
  'Ice Hockey': {
    performanceGoals: { items: ['Head up with the puck', 'Quick, short shifts'], source: n },
    deposit: { text: 'I scored the overtime winner in the semifinal.', source: n },
    keep: { text: 'I won my battles along the boards.', source: n },
    tweak: { text: 'I stayed out too long on my shifts.', source: n },
  },
  'Field Hockey': {
    performanceGoals: { items: ['Low body position', 'Look up before passing'], source: n },
    deposit: { text: 'I was named to the all-league team.', source: n },
    keep: { text: 'My tackles were clean and well-timed.', source: n },
    tweak: { text: 'I lost the ball by dribbling into pressure.', source: n },
  },
  Wrestling: {
    performanceGoals: { items: ['Hand fight first', 'Stay in good stance'], source: n },
    deposit: { text: 'I’ve won 20 matches this season.', source: n },
    keep: { text: 'My conditioning held up in the third period.', source: n },
    tweak: { text: 'I stood up too high and gave up a takedown.', source: n },
  },
  Gymnastics: {
    performanceGoals: { items: ['Tight body in the air', 'Stick the landing'], source: n },
    deposit: { text: 'I landed my new skill in competition for the first time.', source: n },
    keep: { text: 'My beam routine was steady with no wobbles.', source: n },
    tweak: { text: 'I rushed my run-up on vault.', source: n },
  },
};

/** For sports the athlete typed in themselves. */
export const GENERIC_EXAMPLE: SportExample = {
  performanceGoals: { items: ['Full effort on every rep', 'Reset quickly after a mistake'], source: n },
  deposit: { text: 'I’ve improved my skills through practice.', source: n },
  keep: { text: 'I stayed positive after a tough moment.', source: n },
  tweak: { text: 'I let one mistake affect the next few plays.', source: n },
};

export function sportExample(sport: string): SportExample {
  return SPORT_EXAMPLES[sport] ?? GENERIC_EXAMPLE;
}
