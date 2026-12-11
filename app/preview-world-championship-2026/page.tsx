import { colorizeArticleSections } from '@/lib/blog-content';
import ArticleContent from '@/components/blog/ArticleContent';
import QuizModal from '@/components/blog/QuizModal';
import Header from '@/components/layout/Header';
import type { QuizQuestion } from '@/types/database';
import { WCC_SECTION_ACCENTS } from '@/lib/chess/wcc2026';

// LOCAL-ONLY PREVIEW — not wired to Supabase, not linked from the site.
// Delete this route once the draft is reviewed and published for real.

const TITLE = 'Gukesh vs Sindarov: World Chess Championship 2026, Every Game Move by Move';
const CATEGORY = 'Gaming';

const QUIZ: QuizQuestion[] = [
  {
    question: 'Who is the defending champion in the 2026 World Chess Championship, and who challenges him?',
    options: [
      'Magnus Carlsen defends against Gukesh Dommaraju',
      'Gukesh Dommaraju defends against Javokhir Sindarov',
      'Ding Liren defends against Javokhir Sindarov',
      'Javokhir Sindarov defends against Gukesh Dommaraju',
    ],
    correctIndex: 1,
    explanation: 'Gukesh won the title in Singapore in December 2024; Sindarov won the Candidates to earn this match in Geneva.',
  },
  {
    question: 'How many classical games are scheduled, and what score wins the match?',
    options: ['12 games, first to 6½', '14 games, first to 7½', '16 games, first to 8½', '14 games, most wins regardless of draws'],
    correctIndex: 1,
    explanation: 'Fourteen classical games; the first player to 7½ points is champion. A 7–7 tie goes to rapid tiebreaks on 12 December.',
  },
  {
    question: 'In Game 1, what happened on move 8, and why does it define the Berlin Defence?',
    options: [
      'Black castled and attacked the centre',
      'The queens were traded (Qxd8+), leaving the Berlin endgame: structure vs bishop pair',
      'White sacrificed a knight on f7',
      'Black won the e4-pawn permanently',
    ],
    correctIndex: 1,
    explanation: '8.Qxd8+ Kxd8 trades queens at once. The whole Berlin debate — White’s pawn structure against Black’s bishops — happens without queens.',
  },
  {
    question: 'What was unusual about Gukesh’s 5...Be7 in Game 3?',
    options: [
      'It loses a pawn by force',
      'It is the Rio de Janeiro Variation — a rare old Berlin line Korchnoi used against Karpov in 1981',
      'It had never been played before in any game',
      'It castles the king into check',
    ],
    correctIndex: 1,
    explanation: 'The Rio de Janeiro Variation is a prepared sideline of the Berlin. Gukesh built a 50-minute clock lead on its strength.',
  },
  {
    question: 'Why did Game 2 end after only 20 moves?',
    options: [
      'A flag fall on time',
      'A threefold repetition (Bg3/Be5 vs ...Nf6/...Nd7) in a level London System position',
      'Both players were ill',
      'Checkmate was unavoidable and White resigned',
    ],
    correctIndex: 1,
    explanation: 'Sindarov’s London preparation flattened the position; the same position repeated three times and the draw was agreed.',
  },
  {
    question: 'If the match is tied 7–7 after Game 14, how is the champion decided?',
    options: [
      'The champion keeps the title automatically',
      'A single classical rematch the next week',
      'Rapid tiebreaks on 12 December (four games at 15+10, then blitz and Armageddon if needed)',
      'The player with more wins with Black takes the title',
    ],
    correctIndex: 2,
    explanation: 'Tiebreak day is 12 December: rapid first, then blitz, then an Armageddon game if it is still level.',
  },
];

const CONTENT = `<p>Sindarov is world champion: the challenger beat Gukesh 7½–5½ in Geneva, clinching the title with a game to spare.</p>
<div data-widget="wcc-scoreboard" id="scoreboard"></div>
<div data-widget="wcc-live" id="live" style="scroll-margin-top:128px"></div>
<h3>Who’s winning?</h3>
<div data-widget="wcc-trend" id="trend"></div>

<h3>Game 13 — The draw that made a champion (69 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="13" id="game-13" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 12 — The birthday queen sacrifice (33 moves, 0-1)</h3>
<div data-widget="wcc-2026" data-game="12" id="game-12" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 11 — Gukesh breaks through (68 moves, 0-1)</h3>
<div data-widget="wcc-2026" data-game="11" id="game-11" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 10 — Another White game spent (43 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="10" id="game-10" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 9 — The one that got away (41 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="9" id="game-9" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 8 — The English yields nothing (41 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="8" id="game-8" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 7 — Gukesh presses, Sindarov holds (48 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="7" id="game-7" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 6 — Second strike: Sindarov’s brilliancy with Black (25 moves, 0-1)</h3>
<div data-widget="wcc-2026" data-game="6" id="game-6" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 5 — First blood: Sindarov strikes (47 moves, 1-0)</h3>
<div data-widget="wcc-2026" data-game="5" id="game-5" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 4 — The Petrov holds (34 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="4" id="game-4" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 3 — The Rio de Janeiro fight (60 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="3" id="game-3" data-collapsed="true" data-show-eval="true" style="scroll-margin-top:128px"></div>
<h3>Game 2 — Twenty moves of London (20 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="2" id="game-2" data-collapsed="true" style="scroll-margin-top:128px"></div>
<h3>Game 1 — Sindarov holds the Berlin (38 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="1" id="game-1" data-collapsed="true" style="scroll-margin-top:128px"></div>
<h3>Match stats</h3>
<div data-widget="wcc-stats" id="stats"></div>

<h3>Schedule and results</h3>
<div data-widget="wcc-schedule" id="schedule"></div>

<h3>About the match</h3>
<table>
<tbody>
<tr><td>Players</td><td>Gukesh Dommaraju (India, champion, 2710) vs Javokhir Sindarov (Uzbekistan, challenger, 2782)</td></tr>
<tr><td>Venue</td><td>Geneva, Switzerland</td></tr>
<tr><td>Dates</td><td>24 November – 10 December 2026 (decided in Game 13; Game 14 and tiebreaks not played)</td></tr>
<tr><td>Format</td><td>14 classical games, first to 7½ points</td></tr>
<tr><td>Time control</td><td>120 minutes for 40 moves, then 30 minutes to finish, plus 30 seconds per move from move 41</td></tr>
<tr><td>Playing time</td><td>15:00 Geneva (14:00 UTC, 19:30 IST, 09:00 EST)</td></tr>
<tr><td>Rest days</td><td>After every three games: 27 Nov, 1 Dec, 5 Dec, 9 Dec</td></tr>
</tbody>
</table>
<p>Gukesh won the title in December 2024 as an 18-year-old, the youngest undisputed champion in history. Sindarov earned this match by winning the Candidates — and at 2782 he arrives near the top of the November list, rated above the champion. That inversion is the story of the match: the champion has the experience of a title fight, the challenger has the higher rating and the momentum.</p>
<p>The setting in full: defending champion <strong>Gukesh Dommaraju</strong> of India (18 when he won the title in Singapore in 2024, now rated 2710) faced challenger <strong>Javokhir Sindarov</strong> of Uzbekistan (rated 2782 — the higher-rated player in this match, which almost never happens to a challenger). Fourteen classical games were scheduled between 24 November and 11 December, first to 7½ points — but Sindarov needed only thirteen: his draw in Game 13 on 10 December settled it 7½–5½, with a game to spare, and neither Game 14 nor the 12 December tiebreaks were played. This article followed the whole match, game by game.</p>
<h3>How to follow and learn</h3>
<p>Each game above has its own board. The arrows step one move at a time, the outer arrows jump to the start or the final position, and the play button runs the whole game through at reading speed. Click any move in the list to jump straight to that position — the yellow notes under the board mark the moments that mattered. Flip the board to see it from Black's side, use your arrow keys once you've clicked the board, and copy or download the PGN if you want to analyse it in your own tools.</p>
<p>Take the quiz: this article has a 6-question quiz (the “Take the quiz” button at the top) on the players, the format and the Berlin — or drill openings any time in the Chess Openings quiz.</p>
<p>New here? The moves are written in algebraic notation — <code>e4</code>, <code>Nf3</code>, <code>O-O</code>. If that looks like code, it is, and it takes ten minutes to learn: start with the Chess Notation Trainer, then come back and read these games fluently.</p>
<p>The match is over: Sindarov won it 7½–5½ in thirteen games, taking the title from Gukesh with a game to spare — Game 14 and the tiebreaks were never needed. Every played game is above on its own board, newest first.</p>
<h3>Sources</h3>
<p>Game moves: The Week in Chess PGN file (wch26.pgn). Reports cross-checked against ChessBase and Chess.com. Official event: FIDE World Championship (worldchampionship.fide.com). Ratings: FIDE November 2026 list. Title odds: this site’s Elo Monte Carlo model (10,000 simulations, assumptions printed with the chart).</p>`;

export default function PreviewWorldChampionship2026() {
  const { html: contentHtml } = colorizeArticleSections(CONTENT, WCC_SECTION_ACCENTS, { bareLead: true });
  const accent = '#e5c07b'; // gold, matching the live article's tracker palette

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <div className="mb-10 animate-fadeIn">
            <span
              className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3"
              style={{ color: accent, background: `${accent}22` }}
            >
              {CATEGORY} · DRAFT PREVIEW
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-white/95 leading-tight mb-4">{TITLE}</h1>
            <p className="font-mono text-sm text-white/45">Final · Sindarov wins 7½–5½ · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · 8 min read</p>
          </div>

          <QuizModal questions={QUIZ} accent={accent} title={TITLE} slug="preview-world-championship-2026" />

          <ArticleContent html={contentHtml} category={CATEGORY} />
        </article>
      </main>
    </>
  );
}
