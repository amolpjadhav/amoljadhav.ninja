// Quick static evaluation for the WCC boards (material + piece-square
// tables). Not engine analysis — the widgets say so next to the graph.
// Pure so node --test can exercise it; moved out of WccGameViewer so the
// live widget's eval bar and the finished games share one evaluator.

import { Chess } from 'chess.js';

const PIECE_VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// Simplified piece-square tables (from White's side, a8 first).
const PST: Record<string, number[]> = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 5,0,0,0,0,0,0,5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};

/** Static evaluation in pawns after the first `upto` half-moves. Positive = White better. */
export function staticEvalPawns(moves: string[], upto: number): number {
  const chess = new Chess();
  for (const san of moves.slice(0, upto)) chess.move(san);
  let cp = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (!cell) continue;
      const idx = cell.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const v = PIECE_VALUE[cell.type] + (PST[cell.type]?.[idx] ?? 0);
      cp += cell.color === 'w' ? v : -v;
    }
  }
  return Math.max(-6, Math.min(6, cp / 100));
}

export interface EngineEval {
  pawns: number; // White-perspective, clamped to +/-6 like the static eval
  mate: number | null; // moves to mate, signed for White; null when cp-based
  depth: number;
  bestMoveUci: string | null; // engine's first choice, e.g. 'g1f3'
  pvUci: string[]; // principal variation as UCI moves
}

/**
 * Normalize a Lichess cloud-eval response. Its `cp` is White-perspective
 * (verified: +18 with Black to move after 1.e4); `mate` likewise. Returns
 * null for the 404/empty bodies Lichess gives for unanalyzed positions.
 */
export function normalizeCloudEval(body: unknown): EngineEval | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as { depth?: unknown; pvs?: unknown };
  if (!Array.isArray(b.pvs) || b.pvs.length === 0) return null;
  const pv = b.pvs[0] as { cp?: unknown; mate?: unknown; moves?: unknown } | null;
  if (!pv || typeof pv !== 'object') return null;
  const depth = typeof b.depth === 'number' ? b.depth : 0;
  const pvUci = typeof pv.moves === 'string' ? pv.moves.split(' ').filter(Boolean).slice(0, 12) : [];
  const bestMoveUci = pvUci[0] ?? null;
  if (typeof pv.mate === 'number' && pv.mate !== 0) {
    return { pawns: pv.mate > 0 ? 6 : -6, mate: pv.mate, depth, bestMoveUci, pvUci };
  }
  if (typeof pv.cp === 'number') {
    return { pawns: Math.max(-6, Math.min(6, pv.cp / 100)), mate: null, depth, bestMoveUci, pvUci };
  }
  return null;
}

export type MoveQuality = 'blunder' | 'mistake' | 'inaccuracy';

/**
 * Grade a played move by the win-share the mover gave away, Lichess-style:
 * compare the mover's win share (from evalWinShare, White-perspective)
 * before and after. Thresholds in percentage points: 20+ blunder,
 * 10+ mistake, 5+ inaccuracy. Improving moves grade null.
 */
export function moveQuality(
  beforePawns: number,
  afterPawns: number,
  mover: 'w' | 'b'
): { drop: number; quality: MoveQuality | null } {
  const before = mover === 'w' ? evalWinShare(beforePawns) : 1 - evalWinShare(beforePawns);
  const after = mover === 'w' ? evalWinShare(afterPawns) : 1 - evalWinShare(afterPawns);
  const drop = (before - after) * 100;
  const quality: MoveQuality | null = drop >= 20 ? 'blunder' : drop >= 10 ? 'mistake' : drop >= 5 ? 'inaccuracy' : null;
  return { drop, quality };
}

/** UCI move ('g1f3', 'e7e8q') to SAN in the given position; echoes input on failure. */
export function uciToSan(fen: string, uci: string): string {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return uci;
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return m ? m.san : uci;
  } catch {
    return uci;
  }
}

/** Walk a UCI principal variation, returning SAN for the first `max` moves. */
export function pvToSan(fen: string, pvUci: string[], max = 5): string[] {
  const chess = new Chess(fen);
  const out: string[] = [];
  for (const uci of pvUci.slice(0, max)) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) break;
    try {
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (!m) break;
      out.push(m.san);
    } catch {
      break;
    }
  }
  return out;
}

/** White's share of the eval bar (0..1) from an eval in pawns. 0.5 = level. */
export function evalWinShare(pawns: number): number {
  return 1 / (1 + Math.exp(-0.9 * pawns));
}
