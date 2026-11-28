// FIDE World Chess Championship 2026 — match data for the live article.
// Pure and framework-free so node --test can exercise it; the React viewer
// (components/blog/widgets/WccGameViewer.tsx) owns the Chess instance.
//
// To add a finished game: append its SAN list (validated by the test suite
// against chess.js), set result/opening/summary, and re-run the publish
// script. Upcoming games stay result:null with an empty moves list.

export type GameResult = '1-0' | '0-1' | '1/2-1/2';

export interface WccGame {
  n: number;
  date: string; // e.g. 'Tue 24 Nov'
  dateISO: string; // '2026-11-24' — games start 15:00 Geneva = 14:00 UTC
  white: 'Gukesh' | 'Sindarov';
  black: 'Gukesh' | 'Sindarov';
  result: GameResult | null; // null = not yet played
  eco: string;
  opening: string;
  summary: string;
  /** Sparse notes keyed by half-move index (1 = after White's first move). */
  keyMoments: Record<number, string>;
  moves: string[]; // SAN, in play order
}

/** Gold + neutrals only, so this article drops the site's rainbow section accents. */
export const WCC_SECTION_ACCENTS = ['#e5c07b', '#9aa0a3', '#e8e6df', '#7d8590'] as const;

export const WCC = {
  title: 'Gukesh vs Sindarov — World Chess Championship 2026',
  venue: 'Geneva, Switzerland',
  dates: '24 November – 12 December 2026',
  format: '14 classical games · first to 7½ points · tiebreaks 12 Dec if 7–7',
  timeControl: '120 min / 40 moves, then 30 min to finish, +30 sec per move from move 41',
  champion: { name: 'Gukesh Dommaraju', short: 'Gukesh', country: 'India', elo: 2710 },
  challenger: { name: 'Javokhir Sindarov', short: 'Sindarov', country: 'Uzbekistan', elo: 2782 },
  source: 'Moves: The Week in Chess PGN (wch26.pgn), cross-checked ChessBase / Chess.com reports',
} as const;

export const WCC_GAMES: WccGame[] = [
  {
    n: 1,
    date: 'Tue 24 Nov',
    dateISO: '2026-11-24',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    eco: 'C67',
    opening: 'Ruy Lopez — Berlin Defence, Open Variation',
    summary:
      'Sindarov opened 1.e4 and Gukesh went straight for the Berlin, the champion’s most trusted drawing weapon at this level. Queens came off by move 8, and the game settled into the famous Berlin endgame: White with the healthier pawn structure, Black with the bishop pair and no weaknesses. The sharpest moment was Sindarov’s 26.f5 break, which dragged Gukesh’s king out to f6 — but the champion gave back the exchange of blows precisely and steered into a same-coloured-bishop ending. From move 33 the rooks repeated — Rg5+, Rh5, Rg5+ — and hands were shaken on move 38. A well-played, promising start: nobody blinked.',
    keyMoments: {
      15: 'The Berlin endgame in full: queens off, White owns the structure, Black owns the bishops.',
      51: '26.f5! Sindarov breaks. The g-pawn falls and Gukesh’s king is pulled into the open on f6.',
      63: '32.Bxh6+! The bishop grabs a pawn with check — the start of the rook repetition that ends it.',
      76: 'Repetition agreed. Rook checks on g5 and h5 leave Black no way to make progress either.',
    },
    moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Nd6","Bxc6","dxc6","dxe5","Nf5","Qxd8+","Kxd8","Rd1+","Ke8","Nc3","Ne7","h3","Ng6","Be3","Be7","Ne4","Bd7","c4","a5","Rd2","a4","Rad1","Be6","b3","Bb4","Re2","h6","Ng3","c5","Nh5","Rg8","g4","Ke7","Ne1","axb3","axb3","Nxe5","f4","g6","Ng3","Nc6","f5","gxf5","Nxf5+","Kf6","Rf2","Rgd8","Nd3","Bxf5","Rxf5+","Kg7","Rh5","Bc3","Bxh6+","Kg8","Rg5+","Kh7","Rh5","Kg8","Rg5+","Kh7","Rh5","Kg8","Rg5+","Kh7","Rh5","Kg8"],
  },
  {
    n: 2,
    date: 'Wed 25 Nov',
    dateISO: '2026-11-25',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '1/2-1/2',
    eco: 'D02',
    opening: 'Queen’s Pawn Game — London System',
    summary:
      'Gukesh’s first White game was the quietest of the match so far. He chose the London System — Bf4, e3, c3 — and Sindarov met it with the most solid recipe available: ...c5, ...Nc6, and an early trade on e5 that drained the position of tension. Gukesh probed with 10.a4 and 13.Ra1, but Sindarov’s preparation held firm; from move 15 the bishops and knights began a short dance — Bg3, ...Nf6, Be5, ...Nd7 — and after the same position appeared for the third time the draw was agreed on move 20. Twenty moves, no risks taken. Gukesh keeps his powder dry; Sindarov will be happy to have neutralised White so easily.',
    keyMoments: {
      5: 'The London bishop arrives on f4. Solid, system-based chess from the champion.',
      17: '9.Bxe5 — the trade that defines the game. Pieces come off and the position flattens.',
      30: '15...f5 — the one moment of ambition. Black grabs space; White immediately challenges it with f3.',
      40: 'Threefold repetition. Bg3/Be5 against ...Nf6/...Nd7 — neither side can improve.',
    },
    moves: ["d4","d5","Nf3","Nf6","Bf4","c5","e3","e6","Nbd2","Nc6","c3","Be7","Ne5","Qb6","Rb1","Nxe5","Bxe5","Bd7","a4","O-O","Bd3","Qd8","O-O","Rc8","Ra1","Be8","Qe2","Nd7","Bg3","f5","f3","Nf6","Be5","Nd7","Bg3","Nf6","Be5","Nd7","Bg3","Nf6"],
  },
  {
    n: 3,
    date: 'Thu 26 Nov',
    dateISO: '2026-11-26',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    eco: 'C67',
    opening: 'Ruy Lopez — Berlin Defence, Rio de Janeiro Variation',
    summary:
      'The first real fight of the match. Sindarov repeated his Ruy Lopez, and this time Gukesh deviated first: 5...Be7, the Rio de Janeiro Variation — a rare old line Korchnoi once used against Karpov in a world title match. Gukesh rattled off his preparation and built a 50-minute clock lead while Sindarov burned time finding 12.Nc3 and 14.a3 over the board. Queens were traded anyway, but Black’s active king march (...Kd7, ...Ke6, ...Kf5) and the ...d4 break kept the pressure on. Sindarov reached move 40 with seconds to spare, then defended a pawn-down bishop ending for twenty more moves, threading Bd2–Bg5–Bd2 until Gukesh accepted the repetition on move 60. Three games, three draws — but this one showed both players’ preparation and nerves.',
    keyMoments: {
      10: '5...Be7! The Rio de Janeiro Variation — Gukesh’s prepared surprise, last seen at this level in Karpov–Korchnoi 1981.',
      22: '11...d5 strikes the centre the moment the queens are about to trade.',
      43: '22.Nc5+! Sindarov trades into a bishop ending a pawn down but with activity — the practical choice.',
      68: '34...d4! The break. Black’s pawn runs and White must give back material to stop it.',
      84: '42...f5+! Gukesh sacrifices the exchange of pawns to activate his rook — the last winning attempt.',
      120: 'Repetition in the bishop ending. Sixty moves, and the match stays level at 1½–1½.',
    },
    moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Be7","Qe2","Nd6","Bxc6","bxc6","dxe5","Nf5","Qe4","g6","Nd4","Nxd4","Qxd4","d5","Nc3","Be6","Na4","Qb8","a3","Qb5","Be3","Qc4","b3","Qxd4","Bxd4","Bf5","Ra2","a5","f3","h5","Re1","g5","c3","Kd7","Nc5+","Bxc5","Bxc5","Rhb8","b4","axb4","cxb4","Ra4","Raa1","Ke6","Bd4","Bd3","Re3","Bc4","f4","gxf4","Rf3","Rba8","h3","Kf5","g3","Ke6","Kg2","c5","Bxc5","d4","Rxf4","Bd5+","Kf2","d3","b5","Rxf4+","gxf4","Bc4","Bb4","Bxb5","Rc1","c6","Ke3","Rg8","Ke4","f5+","exf6","Rg2","Bc3","Re2+","Kf3","c5","Re1","Bc6+","Kg3","Rxe1","f5+","Kxf5","Bxe1","Kxf6","Kf4","Ke6","Ke3","Bb5","a4","Ba6","Kd2","Ke5","Bf2","Kf4","h4","Kg4","Kc3","Kf3","Be1","Ke2","Bd2","Kf3","Bg5","Ke2","Bd2","Kf3"],
  },
  { n: 4, date: 'Sat 28 Nov', dateISO: '2026-11-28', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'Rest day on Friday, then Gukesh has White in Game 4. After the 20-move London draw, expect the champion to push harder with the white pieces.', keyMoments: {}, moves: [] },
  { n: 5, date: 'Sun 29 Nov', dateISO: '2026-11-29', white: 'Sindarov', black: 'Gukesh', result: null, eco: '', opening: 'To be played', summary: 'Sindarov’s second White game. He has opened 1.e4 twice; whether Gukesh repeats the Berlin a third time is the pre-game question.', keyMoments: {}, moves: [] },
  { n: 6, date: 'Mon 30 Nov', dateISO: '2026-11-30', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'The last game before the second rest day. The halfway point of the classical portion arrives with Game 7.', keyMoments: {}, moves: [] },
  { n: 7, date: 'Wed 2 Dec', dateISO: '2026-12-02', white: 'Sindarov', black: 'Gukesh', result: null, eco: '', opening: 'To be played', summary: 'Second half begins. If the match is still level, the player who strikes first here seizes the psychological edge.', keyMoments: {}, moves: [] },
  { n: 8, date: 'Thu 3 Dec', dateISO: '2026-12-03', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'Gukesh’s fourth White game. In a short match, White games are the currency — this is one of his remaining chances to spend it.', keyMoments: {}, moves: [] },
  { n: 9, date: 'Fri 4 Dec', dateISO: '2026-12-04', white: 'Sindarov', black: 'Gukesh', result: null, eco: '', opening: 'To be played', summary: 'Sindarov White again before the third rest day. Watch whether either player finally deviates from their established opening files.', keyMoments: {}, moves: [] },
  { n: 10, date: 'Sun 6 Dec', dateISO: '2026-12-06', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'Into the final stretch: four classical games remain after this one, and a deficit now would be very hard to repair.', keyMoments: {}, moves: [] },
  { n: 11, date: 'Mon 7 Dec', dateISO: '2026-12-07', white: 'Sindarov', black: 'Gukesh', result: null, eco: '', opening: 'To be played', summary: 'Sindarov’s last-but-one White game. If he needs a win anywhere, the preparation for this game is where it will be aimed.', keyMoments: {}, moves: [] },
  { n: 12, date: 'Tue 8 Dec', dateISO: '2026-12-08', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'Gukesh’s last White game of the classical match. Historically, Game 12 is where title matches turn.', keyMoments: {}, moves: [] },
  { n: 13, date: 'Thu 10 Dec', dateISO: '2026-12-10', white: 'Sindarov', black: 'Gukesh', result: null, eco: '', opening: 'To be played', summary: 'Sindarov’s final White game. If scores are level, a draw here hands Gukesh the last-move advantage in Game 14.', keyMoments: {}, moves: [] },
  { n: 14, date: 'Fri 11 Dec', dateISO: '2026-12-11', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'To be played', summary: 'The last classical game. If it ends 7–7, the title is decided in rapid tiebreaks on 12 December — four games at 15+10, then blitz and Armageddon if needed.', keyMoments: {}, moves: [] },
];

export function playedGames(games: WccGame[] = WCC_GAMES): WccGame[] {
  return games.filter((g) => g.result !== null);
}

export function matchScore(games: WccGame[] = WCC_GAMES): { gukesh: number; sindarov: number } {
  let gukesh = 0;
  let sindarov = 0;
  for (const g of games) {
    if (!g.result) continue;
    if (g.result === '1/2-1/2') {
      gukesh += 0.5;
      sindarov += 0.5;
    } else if (g.result === '1-0') {
      if (g.white === 'Gukesh') gukesh += 1;
      else sindarov += 1;
    } else {
      if (g.black === 'Gukesh') gukesh += 1;
      else sindarov += 1;
    }
  }
  return { gukesh, sindarov };
}

export function gameByNumber(n: number, games: WccGame[] = WCC_GAMES): WccGame | null {
  return games.find((g) => g.n === n) ?? null;
}

/** Match score counting only games 1..n (the running score after that game). */
export function runningScoreAfter(n: number, games: WccGame[] = WCC_GAMES): { gukesh: number; sindarov: number } {
  return matchScore(games.filter((g) => g.n <= n));
}

/** Games start 15:00 in Geneva (CET, UTC+1 in Nov/Dec) = 14:00 UTC. */
export function gameStartUtc(g: WccGame): Date {
  return new Date(`${g.dateISO}T14:00:00Z`);
}

export function formatScore(n: number): string {
  return Number.isInteger(n) ? `${n}` : `${Math.floor(n)}½`;
}

export function resultLabel(g: WccGame): string {
  if (!g.result) return 'Upcoming';
  if (g.result === '1/2-1/2') return 'Draw';
  const winner = g.result === '1-0' ? g.white : g.black;
  return `${winner} wins`;
}

/** Full-move pairs for the move list: [{no, white, black?}, ...]. */
export function pairMoves(moves: string[]): { no: number; white: string; black?: string }[] {
  const out: { no: number; white: string; black?: string }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    out.push({ no: i / 2 + 1, white: moves[i], black: moves[i + 1] });
  }
  return out;
}

/** Plain-text PGN for copy/download. */
export function gamePgn(g: WccGame): string {
  const whiteFull = g.white === 'Gukesh' ? 'Gukesh, D' : 'Sindarov, Javokhir';
  const blackFull = g.black === 'Gukesh' ? 'Gukesh, D' : 'Sindarov, Javokhir';
  const head = [
    '[Event "FIDE World Chess Championship 2026"]',
    '[Site "Geneva SUI"]',
    `[Round "${g.n}"]`,
    `[White "${whiteFull}"]`,
    `[Black "${blackFull}"]`,
    `[Result "${g.result ?? '*'}"]`,
    g.eco ? `[ECO "${g.eco}"]` : '',
    `[Opening "${g.opening}"]`,
  ]
    .filter(Boolean)
    .join('\n');
  const body = pairMoves(g.moves)
    .map((p) => `${p.no}. ${p.white}${p.black ? ` ${p.black}` : ''}`)
    .join(' ');
  return `${head}\n\n${body} ${g.result ?? '*'}\n`;
}

// ---------------------------------------------------------------------------
// Title-odds model (model estimate, not a prediction).
//
// - Ratings: FIDE November 2026 (Gukesh 2710, Sindarov 2782), shrunk halfway
//   toward their mean. Match chess compresses rating gaps (short match,
//   heavy preparation, champion's match experience), and an unshrunk 72-point
//   gap produces implausibly extreme odds (~90%+). Effective gap: 36 points.
// - Draw rate: 75% of classical games, in line with recent title matches.
// - 10,000 seeded Monte Carlo simulations of the remaining games from the
//   actual score and colour schedule; 7-7 goes to a simulated rapid
//   tiebreak (4 games, 60% draws), then one deciding game if still level.
// ---------------------------------------------------------------------------

const MEAN_ELO = (WCC.champion.elo + WCC.challenger.elo) / 2;
export const EFFECTIVE_ELO = {
  Gukesh: Math.round((WCC.champion.elo + MEAN_ELO) / 2),
  Sindarov: Math.round((WCC.challenger.elo + MEAN_ELO) / 2),
} as const;

export const DRAW_RATE = 0.75;
export const TIEBREAK_DRAW_RATE = 0.6;
export const SIMULATIONS = 10_000;
const SEED = 20261124;

/** Deterministic PRNG so every render and test run sees identical odds. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function expectedScore(elo: number, opponentElo: number): number {
  return 1 / (1 + Math.pow(10, -(elo - opponentElo) / 400));
}

/** Split one game into White win / draw / Black win probabilities. */
export function gameProbabilities(
  white: 'Gukesh' | 'Sindarov',
  drawRate: number = DRAW_RATE,
): { whiteWin: number; draw: number; blackWin: number } {
  const whiteElo = EFFECTIVE_ELO[white];
  const blackElo = EFFECTIVE_ELO[white === 'Gukesh' ? 'Sindarov' : 'Gukesh'];
  const e = expectedScore(whiteElo, blackElo);
  const whiteWin = Math.max(0.01, e - drawRate / 2);
  const blackWin = Math.max(0.01, 1 - e - drawRate / 2);
  const draw = Math.max(0, 1 - whiteWin - blackWin);
  return { whiteWin, draw, blackWin };
}

function playGame(rand: () => number, white: 'Gukesh' | 'Sindarov', drawRate: number = DRAW_RATE): 'white' | 'draw' | 'black' {
  const p = gameProbabilities(white, drawRate);
  const r = rand();
  if (r < p.whiteWin) return 'white';
  if (r < p.whiteWin + p.draw) return 'draw';
  return 'black';
}

/** Simulate the tiebreak and return the champion. */
function simulateTiebreak(rand: () => number): 'Gukesh' | 'Sindarov' {
  let g = 0;
  let s = 0;
  // Four rapid games, Sindarov White in the first (he had White in Game 1).
  for (let i = 0; i < 4; i++) {
    const white = i % 2 === 0 ? 'Sindarov' : 'Gukesh';
    const r = playGame(rand, white as 'Gukesh' | 'Sindarov', TIEBREAK_DRAW_RATE);
    if (r === 'draw') {
      g += 0.5;
      s += 0.5;
    } else if ((r === 'white') === (white === 'Gukesh')) g += 1;
    else s += 1;
  }
  if (g !== s) return g > s ? 'Gukesh' : 'Sindarov';
  // Still level: one deciding game, higher-rated player favoured by Elo.
  return rand() < expectedScore(EFFECTIVE_ELO.Sindarov, EFFECTIVE_ELO.Gukesh) ? 'Sindarov' : 'Gukesh';
}

export interface TitleOdds {
  gukesh: number; // 0..1
  sindarov: number; // 0..1
}

/**
 * Probability each player wins the title, given the games already played
 * (scores and colours are read from the results themselves).
 */
export function titleOdds(games: WccGame[] = WCC_GAMES, simulations: number = SIMULATIONS, seed: number = SEED): TitleOdds {
  const current = matchScore(games);
  if (current.gukesh >= 7.5) return { gukesh: 1, sindarov: 0 };
  if (current.sindarov >= 7.5) return { gukesh: 0, sindarov: 1 };

  const remaining = games.filter((g) => g.result === null);
  const rand = mulberry32(seed);
  let gukeshTitles = 0;

  for (let sim = 0; sim < simulations; sim++) {
    let g = current.gukesh;
    let s = current.sindarov;
    for (const game of remaining) {
      if (g >= 7.5 || s >= 7.5) break;
      const r = playGame(rand, game.white);
      if (r === 'draw') {
        g += 0.5;
        s += 0.5;
      } else if ((r === 'white') === (game.white === 'Gukesh')) g += 1;
      else s += 1;
    }
    const champion = g >= 7.5 ? 'Gukesh' : s >= 7.5 ? 'Sindarov' : simulateTiebreak(rand);
    if (champion === 'Gukesh') gukeshTitles++;
  }

  const gukesh = gukeshTitles / simulations;
  return { gukesh, sindarov: 1 - gukesh };
}

/** Title odds after each played game (index 0 = before Game 1). */
export function titleOddsByGame(games: WccGame[] = WCC_GAMES): { afterGame: number; gukesh: number; sindarov: number }[] {
  const playedCount = games.filter((g) => g.result !== null).length;
  const out: { afterGame: number; gukesh: number; sindarov: number }[] = [];
  for (let n = 0; n <= playedCount; n++) {
    // Recreate the state after game n: only results up to n count.
    const state = games.map((g) => (g.n <= n ? g : { ...g, result: null, moves: [] }));
    const odds = titleOdds(state, SIMULATIONS, SEED + n);
    out.push({ afterGame: n, gukesh: odds.gukesh, sindarov: odds.sindarov });
  }
  return out;
}

/** Cumulative match points after each game, for the score-trend tab. */
export function cumulativeScore(games: WccGame[] = WCC_GAMES): { afterGame: number; gukesh: number; sindarov: number }[] {
  const out = [{ afterGame: 0, gukesh: 0, sindarov: 0 }];
  let g = 0;
  let s = 0;
  for (const game of games) {
    if (!game.result) break;
    if (game.result === '1/2-1/2') {
      g += 0.5;
      s += 0.5;
    } else {
      const winner = game.result === '1-0' ? game.white : game.black;
      if (winner === 'Gukesh') g += 1;
      else s += 1;
    }
    out.push({ afterGame: game.n, gukesh: g, sindarov: s });
  }
  return out;
}
