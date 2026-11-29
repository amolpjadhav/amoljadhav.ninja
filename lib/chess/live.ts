// Live-game parsing for the World Championship tracker.
// Pure (chess.js only) so node --test can exercise it. The API route fetches
// the TWIC live PGN; this module turns that text into the current position.

import { Chess } from 'chess.js';

export interface LiveGame {
  round: string;
  white: string;
  black: string;
  result: string; // '*', '1-0', '0-1', '1/2-1/2'
  eco: string;
  opening: string; // "Reti — King's Indian attack (Barcza system)"
  moves: string[]; // SAN in play order
  clocks: (number | null)[]; // seconds remaining after each move (Lichess [%clk]); null when absent
}

/** Each side's most recent clock in seconds, or null when unknown. */
export function clocksBySide(game: LiveGame): { white: number | null; black: number | null } {
  let white: number | null = null;
  let black: number | null = null;
  game.clocks.forEach((c, i) => {
    if (c === null) return;
    if (i % 2 === 0) white = c;
    else black = c;
  });
  return { white, black };
}

const INITIAL_SECONDS = 120 * 60;
const ADDED_AT_41_SECONDS = 30 * 60;

/**
 * Approximate epoch ms of the last move: scheduled start plus the total
 * clock time both players have burned. Exact enough pre-move-41 (no
 * increment in this match's time control); after the move-40 addition the
 * side pools include the extra 30 minutes. Null without clocks or start.
 */
export function estimateLastMoveEpochMs(startsAtMs: number | null, game: LiveGame): number | null {
  if (!startsAtMs) return null;
  const { white, black } = clocksBySide(game);
  if (white === null && black === null) return null;
  const whiteMoves = Math.ceil(game.moves.length / 2);
  const blackMoves = Math.floor(game.moves.length / 2);
  const used = (pool: number, clock: number | null) => (clock === null ? 0 : Math.max(0, pool - clock));
  const totalUsed =
    used(INITIAL_SECONDS + (whiteMoves >= 41 ? ADDED_AT_41_SECONDS : 0), white) +
    used(INITIAL_SECONDS + (blackMoves >= 41 ? ADDED_AT_41_SECONDS : 0), black);
  return startsAtMs + totalUsed * 1000;
}

/**
 * Replay cursor when a live game grows: a reader who was at the latest
 * move stays at the latest move; a reader who stepped back to study an
 * earlier position is left where they are.
 */
export function followCursor(current: number, prevLength: number, nextLength: number): number {
  if (current >= prevLength) return nextLength;
  return Math.min(current, nextLength);
}

export interface LiveState {
  game: LiveGame;
  fen: string;
  moveNumber: number; // full-move number of the side to move
  sideToMove: 'White' | 'Black';
  lastMove: string | null;
  /** Material balance in pawns from White's perspective (+ = White ahead). */
  material: number;
  inProgress: boolean;
}

const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Split a multi-game PGN into games with headers and raw movetext. */
export function parsePgnGames(pgn: string): LiveGame[] {
  const games: LiveGame[] = [];
  const blocks = pgn.split(/\n(?=\[Event )/).filter((b) => b.trim().length > 0);
  for (const block of blocks) {
    const header = (name: string) => block.match(new RegExp(`\\[${name} "([^"]*)"\\]`))?.[1] ?? '';
    // Clocks ride inside comments ({ [%clk 1:59:56] }) in SAN order;
    // collect them before the comment-stripping below removes them.
    const clocks: (number | null)[] = [];
    for (const m of block.matchAll(/\[%clk (\d+):(\d{2}):(\d{2})\]/g)) {
      clocks.push(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
    }
    const movetext = block
      .replace(/\[.*?\]\s*/g, ' ')
      .replace(/\{[^}]*\}/g, ' ') // clock/annotation comments
      .replace(/\([^)]*\)/g, ' ') // variations (flat; live feeds rarely nest)
      .replace(/\$\d+/g, ' ')
      .replace(/\d+\.(\.\.)?/g, ' ')
      .replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const moves = movetext ? movetext.split(' ').filter(Boolean) : [];
    const openingName = header('Opening');
    const variation = header('Variation');
    games.push({
      round: header('Round'),
      white: header('White'),
      black: header('Black'),
      result: header('Result') || '*',
      eco: header('ECO'),
      opening: openingName ? (variation ? `${openingName} — ${variation}` : openingName) : '',
      moves,
      clocks: moves.map((_, i) => clocks[i] ?? null),
    });
  }
  return games;
}

/** Replay a game's moves. Returns null if any move is illegal (corrupt feed). */
export function liveState(game: LiveGame): LiveState | null {
  const chess = new Chess();
  for (const san of game.moves) {
    try {
      if (!chess.move(san)) return null;
    } catch {
      return null;
    }
  }
  let material = 0;
  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell) continue;
      material += cell.color === 'w' ? PIECE_VALUE[cell.type] : -PIECE_VALUE[cell.type];
    }
  }
  const fen = chess.fen();
  return {
    game,
    fen,
    moveNumber: Number(fen.split(' ')[5] ?? '1'),
    sideToMove: fen.split(' ')[1] === 'b' ? 'Black' : 'White',
    lastMove: game.moves[game.moves.length - 1] ?? null,
    material,
    inProgress: game.result === '*',
  };
}

/**
 * The game to show as "live": the last unfinished one, else the last game.
 * Returns null for an empty feed.
 */
export function currentLiveState(pgn: string): LiveState | null {
  const games = parsePgnGames(pgn);
  if (games.length === 0) return null;
  const candidate = [...games].reverse().find((g) => g.result === '*') ?? games[games.length - 1];
  return liveState(candidate);
}
