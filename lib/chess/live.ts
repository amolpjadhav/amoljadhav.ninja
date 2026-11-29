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
