import { colorizeArticleSections } from '@/lib/blog-content';
import { categoryColor } from '@/lib/categoryColors';
import ArticleContent from '@/components/blog/ArticleContent';
import TableOfContents from '@/components/blog/TableOfContents';
import QuizModal from '@/components/blog/QuizModal';
import Header from '@/components/layout/Header';
import type { QuizQuestion } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// LOCAL-ONLY PREVIEW — not wired to Supabase, not linked from the site.
// Content is rendered from drafts/gambits-traps-and-quick-mates-part-2.md by the
// same renderer the publish script will use. Delete this route once the
// draft is reviewed and published for real.

const TITLE = 'Gambits, Traps and Quick Mates, Part 2: Five More Opening Mates';
const CATEGORY = 'Gaming';

const QUIZ: QuizQuestion[] = [
  {
    "question": "In the Caro-Kann smothered mate, why does 5...Ngf6?? lose at once?",
    "options": [
      "It hangs the knight",
      "It blocks the black king’s last flight square, allowing Nd6 smothered mate",
      "It loses a pawn",
      "It allows Qh5 check"
    ],
    "correctIndex": 1,
    "explanation": "The knight on f6 takes away the king’s escape. Nd6 is mate because Black’s own pieces smother the king."
  },
  {
    "question": "In From’s Gambit trap, what should White play instead of 4. Nc3???",
    "options": [
      "4. Nf3, covering h4",
      "4. d3 and ignore it",
      "4. g3 at once",
      "4. Qd3"
    ],
    "correctIndex": 0,
    "explanation": "Cover h4 first. 4. Nc3 allows Qh4+ and the Bxg3 mate in two more moves."
  },
  {
    "question": "In the Dutch trap, Black’s losing move is:",
    "options": [
      "...f4, pushing too far",
      "...Rh6??, defending h5 with the rook into Qxh5+",
      "...h5 itself",
      "...g5 itself"
    ],
    "correctIndex": 1,
    "explanation": "The rook defends the pawn and gets taken by the queen with check; Bg6 is then mate."
  },
  {
    "question": "In Owen’s Defence trap, Black’s bishop grab on g2 mainly costs Black:",
    "options": [
      "A pawn",
      "Kingside defenders, so the g-pawn storm mates",
      "The right to castle only",
      "Nothing — it wins"
    ],
    "correctIndex": 1,
    "explanation": "The bishop is offside on g2 while White’s pawns open the king. 6...Nf6?? then blocks the king and Bg6 mates."
  },
  {
    "question": "In the Scandinavian Ba6 mate, Black’s queen ends the game:",
    "options": [
      "Delivering mate",
      "Offside after grabbing both rooks’ pawns while White sacrifices the queen on c6 and mates with Ba6",
      "Trapped on a1 forever",
      "Back defending in time"
    ],
    "correctIndex": 1,
    "explanation": "The queen takes a1 and h1 while White opens the queenside. Qxc6+ tears the cover and Ba6 is mate."
  }
];

const CONTENT = "<p>Part 1 covered the e4-e5 and d4 classics: the <a href=\"/blog/gambits-traps-and-quick-mates\">eighteen famous gambits, traps and quick mates</a> every club player meets first. This follow-up fills the gaps that page left: traps from the Caro-Kann, Bird’s Opening, the Dutch, Owen’s Defence and the Scandinavian — five openings Part 1 never touched, each ending in a short, forced checkmate on a board you can step through.</p>\n<p>Same format as Part 1. Each board keeps the moment the trap is set as a marked checkpoint (⚑ on the board and its progress bar), then plays on to how it ends (♚), with the mating pattern named. Every line here was checked move by move: legal, exact notation, and checkmate at the end.</p>\n<h2>The five, on one page</h2>\n<table>\n<thead><tr><th>#</th><th>Name</th><th>Opening</th><th>Line ends</th><th>The one idea</th></tr></thead>\n<tbody>\n<tr><td>1</td><td>Caro-Kann smothered mate</td><td>Caro-Kann</td><td>6. Nd6#</td><td>One careless knight move blocks the king’s last square</td></tr>\n<tr><td>2</td><td>From’s Gambit trap</td><td>Bird’s Opening</td><td>6...Bxg3#</td><td>The queen sacrifice on g3 that Bird players must know</td></tr>\n<tr><td>3</td><td>Dutch Defence trap</td><td>Dutch</td><td>8. Bg6#</td><td>A rook steps into a queen sacrifice on h5</td></tr>\n<tr><td>4</td><td>Owen’s Defence trap</td><td>Owen’s</td><td>8. Bg6#</td><td>Grabbing g2 leaves the kingside bare</td></tr>\n<tr><td>5</td><td>Scandinavian Ba6 mate</td><td>Scandinavian</td><td>14. Ba6#</td><td>Castling queenside into a queen sacrifice</td></tr>\n</tbody>\n</table>\n<h2>1. Caro-Kann smothered mate</h2>\n<p>The shortest famous mate in the Caro-Kann. White’s queen and knight set a quiet trap, and Black’s most natural developing move, ...Ngf6, blocks the king’s last flight square. The knight then mates on d6, smothered by Black’s own pieces.</p>\n<div data-widget=\"analysis-board\" data-eyebrow=\"1. Caro-Kann smothered mate\" data-moves=\"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#\" data-checkpoint=\"9\" data-finish-label=\"How it ends: smothered mate — the knight mates on d6\" data-captions='[\"The board, set up and ready.\", \"White plays e4.\", \"Black plays c6.\", \"White plays d4.\", \"Black plays d5.\", \"White plays Nc3.\", \"Black captures with dxe4.\", \"White captures with Nxe4.\", \"Black plays Nd7.\", \"⚑ The trap is set — checkpoint. The queen defends the knight and eyes the d6 square; one careless knight move allows mate.\", \"The blunder (5...Ngf6??). The knight moves and blocks the king’s last flight square.\", \"Checkmate. Smothered mate: the knight mates on d6, and the black king is hemmed in by its own pieces. A classic Caro-Kann miniature.\"]'></div>\n<p><strong>How not to fall for it:</strong> as Black, after 5. Qe2 do not play 5...Ngf6??. Develop with ...e6 or take care of the d6 square first; the mate only works because the f6 knight blocks the escape.</p>\n<h2>2. From’s Gambit trap: the Bird gets caught</h2>\n<p>From’s Gambit is Black’s sharp answer to Bird’s Opening (1. f4), offering a pawn to open the diagonal to White’s king. The trap catches White: 4. Nc3?? looks like normal development and allows a forced mate in two, queen sacrifice included.</p>\n<div data-widget=\"analysis-board\" data-eyebrow=\"2. From's Gambit trap (Bird's Opening)\" data-moves=\"f4 e5 fxe5 d6 exd6 Bxd6 Nc3 Qh4+ g3 Qxg3+ hxg3 Bxg3#\" data-checkpoint=\"7\" data-finish-label=\"How it ends: bishop mates on g3\" data-captions='[\"The board, set up and ready.\", \"Bird’s Opening: White opens with the f-pawn.\", \"From’s Gambit: Black offers a pawn for attack down the e1–h4 diagonal.\", \"White captures with fxe5.\", \"Black plays d6.\", \"White captures with exd6.\", \"Black captures with Bxd6.\", \"⚑ The trap is set — checkpoint. White’s last move (4. Nc3??) develops and allows the queen check that ends the game. 4. Nf3, covering h4, was the move.\", \"Black gives check with Qh4+.\", \"White plays g3.\", \"Black captures with Qxg3+.\", \"White captures with hxg3.\", \"Checkmate. The bishop mates on g3, covered by nothing White can capture: the queen sacrifice on g3 removed the defenders.\"]'></div>\n<p><strong>How not to fall for it:</strong> as White, play 4. Nf3 and cover h4 before developing the queenside knight. In Bird’s Opening, the h4 square is the whole game after ...Bxd6.</p>\n<h2>3. Dutch Defence trap: the rook on h6</h2>\n<p>The Dutch (1...f5) leaves light squares around Black’s king, and this miniature shows the price. White’s bishop baits the rook to h6, and the queen sacrifice Qxh5+ removes the defender so the other bishop mates on g6.</p>\n<div data-widget=\"analysis-board\" data-eyebrow=\"3. Dutch Defence trap\" data-moves=\"d4 f5 Bg5 h6 Bh4 g5 Bg3 f4 e3 h5 Bd3 Rh6 Qxh5+ Rxh5 Bg6#\" data-checkpoint=\"11\" data-finish-label=\"How it ends: bishop mates on g6 after the queen sacrifice\" data-captions='[\"The board, set up and ready.\", \"White plays d4.\", \"Black plays f5.\", \"White plays Bg5.\", \"Black plays h6.\", \"White plays Bh4.\", \"Black plays g5.\", \"White plays Bg3.\", \"Black plays f4.\", \"White plays e3.\", \"Black plays h5.\", \"⚑ The trap is set — checkpoint. The bishop eyes h5 and the rook is about to step into the queen sacrifice.\", \"The blunder (6...Rh6??). The rook defends the pawn and walks into Qxh5+.\", \"White captures with Qxh5+.\", \"Black captures with Rxh5.\", \"Checkmate. The bishop mates on g6, covered by nothing Black can take. The Dutch king’s pawn moves left the squares bare.\"]'></div>\n<p><strong>How not to fall for it:</strong> as Black, do not defend h5 with ...Rh6?? while the queen can take it with check. Cover the light squares (...e6, ...Nf6) and the bishop on g3 stays a spectator.</p>\n<h2>4. Owen’s Defence trap: the bishop that grabbed g2</h2>\n<p>Owen’s Defence (1...b6) fianchettos early, and the bishop’s raid on g2 is the trap’s bait in reverse: Black grabs the rook’s pawn, White’s pawns storm the kingside, and 6...Nf6?? blocks the king at the exact moment it needed the square.</p>\n<div data-widget=\"analysis-board\" data-eyebrow=\"4. Owen's Defence trap\" data-moves=\"e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#\" data-checkpoint=\"12\" data-finish-label=\"How it ends: bishop mates on g6\" data-captions='[\"The board, set up and ready.\", \"White plays e4.\", \"Black plays b6.\", \"White plays d4.\", \"Black plays Bb7.\", \"White plays Bd3.\", \"Black plays f5.\", \"White captures with exf5.\", \"Black captures with Bxg2.\", \"White gives check with Qh5+.\", \"Black plays g6.\", \"White captures with fxg6.\", \"⚑ The trap is set — checkpoint. The g-pawn has advanced to g6 with check next, and 6...Nf6?? blocks the king instead of capturing it.\", \"White captures with gxh7+.\", \"Black captures with Nxh5.\", \"Checkmate. The bishop mates on g6. Owen’s Defence lesson: the bishop that grabbed g2 left the kingside without defenders.\"]'></div>\n<p><strong>How not to fall for it:</strong> as Black, when White’s pawn reaches g6 with check coming, capture it or move the king — do not block your own king with ...Nf6. A bishop on g2 defends nothing on the kingside.</p>\n<h2>5. Scandinavian trap: mate on a6</h2>\n<p>The longest line here, and the most famous finish of the five. Black’s queen raids both rooks’ pawns (…Qxa1+, …Qxh1), castles queenside into open lines, and White’s queen sacrifice on c6 tears the cover away so the bishop mates on a6.</p>\n<div data-widget=\"analysis-board\" data-eyebrow=\"5. Scandinavian trap — Ba6 mate\" data-moves=\"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 c6 Nf3 Bg4 Bf4 e6 h3 Bxf3 Qxf3 Bb4 Be2 Nd7 a3 O-O-O axb4 Qxa1+ Kd2 Qxh1 Qxc6+ bxc6 Ba6#\" data-checkpoint=\"20\" data-finish-label=\"How it ends: Ba6 mate after the queen sacrifice\" data-captions='[\"The board, set up and ready.\", \"White plays e4.\", \"Black plays d5.\", \"White captures with exd5.\", \"Black captures with Qxd5.\", \"White plays Nc3.\", \"Black plays Qa5.\", \"White plays d4.\", \"Black plays c6.\", \"White plays Nf3.\", \"Black plays Bg4.\", \"White plays Bf4.\", \"Black plays e6.\", \"White plays h3.\", \"Black captures with Bxf3.\", \"White captures with Qxf3.\", \"Black plays Bb4.\", \"White plays Be2.\", \"Black plays Nd7.\", \"White plays a3.\", \"⚑ The trap is set — checkpoint. Black castles queenside (10...O-O-O??) into the open files White is about to rip open.\", \"White captures with axb4.\", \"Black captures with Qxa1+.\", \"White plays Kd2.\", \"Black captures with Qxh1.\", \"White captures with Qxc6+.\", \"Black captures with bxc6.\", \"Checkmate. The bishop mates on a6 after the queen sacrifice on c6 opened the b-file. A famous Scandinavian queen sacrifice.\"]'></div>\n<p><strong>How not to fall for it:</strong> as Black, do not castle queenside into White’s open b-file with the queen offside collecting rooks. The Scandinavian lesson is the same as the Englund’s in Part 1: a queen that has grabbed both corner pawns is not defending anything.</p>\n<h2>The one thing to remember</h2>\n<p>Part 1’s rule still holds, in five new openings: material is only free when your king is safe and your pieces are out. These five traps punish the mirror-image sins — one careless developing move (Caro-Kann), one normal-looking developing move (Bird), one rook defending the wrong pawn (Dutch), one pawn-grabbing bishop (Owen’s), and one king castling into open files (Scandinavian). Learn the five boards, then go back and step through <a href=\"/blog/gambits-traps-and-quick-mates\">Part 1</a> again.</p>\n<p>Set up any position you like and see what the engine thinks:</p>\n<div data-widget=\"analysis-board\"></div>\n<p><em>Quiz (5 questions, self-contained) is stored directly in the published <code>blog_posts.quiz</code> column, not duplicated here.</em></p>";

export default function PreviewGambitsTrapsPart2() {
  const { html: contentHtml, headings } = colorizeArticleSections(CONTENT);
  const accent = categoryColor(CATEGORY);
  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <div className="mb-10 animate-fadeIn">
            <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3" style={{ color: accent, background: `${accent}22` }}>
              {CATEGORY} · DRAFT PREVIEW
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-white/95 leading-tight mb-4">{TITLE}</h1>
            <p className="font-mono text-xs text-white/45 mb-3">22 December 2026 · 6 min read</p>
            <p className="text-white/60 leading-relaxed">Five more opening traps from the Caro-Kann, Bird, Dutch, Owen’s and Scandinavian, each on a board you can step through to mate.</p>
          </div>
          <QuizModal questions={QUIZ} accent={accent} title={TITLE} slug="preview-gambits-traps-part-2" />
          <TableOfContents headings={headings} accent={accent} />
          <ArticleContent html={contentHtml} category={CATEGORY} />
        </article>
      </main>
    </>
  );
}
