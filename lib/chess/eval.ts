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
  const pv = b.pvs[0] as { cp?: unknown; mate?: unknown } | null;
  if (!pv || typeof pv !== 'object') return null;
  const depth = typeof b.depth === 'number' ? b.depth : 0;
  if (typeof pv.mate === 'number' && pv.mate !== 0) {
    return { pawns: pv.mate > 0 ? 6 : -6, mate: pv.mate, depth };
  }
  if (typeof pv.cp === 'number') {
    return { pawns: Math.max(-6, Math.min(6, pv.cp / 100)), mate: null, depth };
  }
  return null;
}

/** White's share of the eval bar (0..1) from an eval in pawns. 0.5 = level. */
export function evalWinShare(pawns: number): number {
  return 1 / (1 + Math.exp(-0.9 * pawns));
}
