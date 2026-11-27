import { colorizeArticleSections } from '@/lib/blog-content';
import { categoryColor } from '@/lib/categoryColors';
import ArticleContent from '@/components/blog/ArticleContent';
import TableOfContents from '@/components/blog/TableOfContents';
import QuizModal from '@/components/blog/QuizModal';
import Header from '@/components/layout/Header';
import type { QuizQuestion } from '@/types/database';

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

const CONTENT = `<p>The World Chess Championship is on. In Geneva, defending champion <strong>Gukesh Dommaraju</strong> of India (18 when he won the title in Singapore in 2024, now rated 2710) faces challenger <strong>Javokhir Sindarov</strong> of Uzbekistan (rated 2782 — the higher-rated player in this match, which almost never happens to a challenger). Fourteen classical games between 24 November and 11 December decide it: first to 7½ points is world champion, and 7–7 sends the match to rapid tiebreaks on 12 December.</p>
<p>This article follows the whole match. Every finished game is here with its full move list on its own interactive board, newest game first — step through it move by move, jump to any move, play it through automatically, flip the board, or take the PGN away with you. This page is updated after every game.</p>
<div data-widget="wcc-scoreboard" id="scoreboard"></div>
<h3>The match at a glance</h3>
<table>
<tbody>
<tr><td>Players</td><td>Gukesh Dommaraju (India, champion, 2710) vs Javokhir Sindarov (Uzbekistan, challenger, 2782)</td></tr>
<tr><td>Venue</td><td>Geneva, Switzerland</td></tr>
<tr><td>Dates</td><td>24 November – 11 December 2026 (tiebreaks 12 December if needed)</td></tr>
<tr><td>Format</td><td>14 classical games, first to 7½ points</td></tr>
<tr><td>Time control</td><td>120 minutes for 40 moves, then 30 minutes to finish, plus 30 seconds per move from move 41</td></tr>
<tr><td>Playing time</td><td>15:00 Geneva (14:00 UTC, 19:30 IST, 09:00 EST)</td></tr>
<tr><td>Rest days</td><td>After every three games: 27 Nov, 1 Dec, 5 Dec, 9 Dec</td></tr>
</tbody>
</table>
<p>Gukesh won the title in December 2024 as an 18-year-old, the youngest undisputed champion in history. Sindarov earned this match by winning the Candidates — and at 2782 he arrives near the top of the November list, rated above the champion. That inversion is the story of the match: the champion has the experience of a title fight, the challenger has the higher rating and the momentum.</p>

<h3>Game 3 — The Rio de Janeiro fight (60 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="3" id="game-3"></div>
<h3>Game 2 — Twenty moves of London (20 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="2" id="game-2"></div>
<h3>Game 1 — Sindarov holds the Berlin (38 moves, draw)</h3>
<div data-widget="wcc-2026" data-game="1" id="game-1"></div>

<h3>Schedule and results</h3>
<table>
<thead><tr><th>Game</th><th>Date</th><th>White</th><th>Result</th><th>Running score</th></tr></thead>
<tbody>
<tr><td>1</td><td>Tue 24 Nov</td><td>Sindarov</td><td>½–½ (38 moves, Berlin)</td><td>½–½</td></tr>
<tr><td>2</td><td>Wed 25 Nov</td><td>Gukesh</td><td>½–½ (20 moves, London)</td><td>1–1</td></tr>
<tr><td>3</td><td>Thu 26 Nov</td><td>Sindarov</td><td>½–½ (60 moves, Berlin)</td><td>1½–1½</td></tr>
<tr><td>4</td><td>Sat 28 Nov</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>5</td><td>Sun 29 Nov</td><td>Sindarov</td><td>To be played</td><td>—</td></tr>
<tr><td>6</td><td>Mon 30 Nov</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>7</td><td>Wed 2 Dec</td><td>Sindarov</td><td>To be played</td><td>—</td></tr>
<tr><td>8</td><td>Thu 3 Dec</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>9</td><td>Fri 4 Dec</td><td>Sindarov</td><td>To be played</td><td>—</td></tr>
<tr><td>10</td><td>Sun 6 Dec</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>11</td><td>Mon 7 Dec</td><td>Sindarov</td><td>To be played</td><td>—</td></tr>
<tr><td>12</td><td>Tue 8 Dec</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>13</td><td>Thu 10 Dec</td><td>Sindarov</td><td>To be played</td><td>—</td></tr>
<tr><td>14</td><td>Fri 11 Dec</td><td>Gukesh</td><td>To be played</td><td>—</td></tr>
<tr><td>TB</td><td>Sat 12 Dec</td><td>—</td><td>Tiebreaks if 7–7</td><td>—</td></tr>
</tbody>
</table>
<p>Every game starts at 15:00 Geneva time. Rest days fall on 27 November, 1, 5 and 9 December.</p>

<h3>How to follow along</h3>
<p>Each game above has its own board. The arrows step one move at a time, the outer arrows jump to the start or the final position, and the play button runs the whole game through at reading speed. Click any move in the list to jump straight to that position — the yellow notes under the board mark the moments that mattered. Flip the board to see it from Black's side, use your arrow keys once you've clicked the board, and copy or download the PGN if you want to analyse it in your own tools.</p>
<p>New here? The moves are written in algebraic notation — <code>e4</code>, <code>Nf3</code>, <code>O-O</code>. If that looks like code, it is, and it takes ten minutes to learn: start with the Chess Notation Trainer, then come back and read these games fluently.</p>
<p>This page is updated after every game — bookmark it and check back after each round. Next up: Game 4 on Saturday 28 November, Gukesh with White.</p>
<p><em>Moves sourced from The Week in Chess PGN file and cross-checked against ChessBase and Chess.com game reports. Ratings are the November 2026 FIDE list.</em></p>`;

export default function PreviewWorldChampionship2026() {
  const { html: contentHtml, headings } = colorizeArticleSections(CONTENT);
  const accent = categoryColor(CATEGORY);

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
          </div>

          <QuizModal questions={QUIZ} accent={accent} title={TITLE} slug="preview-world-championship-2026" />

          <TableOfContents headings={headings} accent={accent} />
          <ArticleContent html={contentHtml} category={CATEGORY} />
        </article>
      </main>
    </>
  );
}
