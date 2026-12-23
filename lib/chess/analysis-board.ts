// Pure state logic for the shared AnalysisBoard widget: position status,
// the eval bar, and results. Framework-free so node --test can exercise it;
// the component (components/blog/widgets/AnalysisBoard.tsx) only renders it.

import { Chess } from 'chess.js';

export type BoardWinner = 'white' | 'black' | null;

// Standard win% conversion from centipawns (same curve Lichess/chess.com
// use), so the eval bar's fill isn't just a raw linear pawn count.
export function cpToWhiteWinPercent(scoreCp: number | null, scoreMate: number | null): number {
  if (scoreMate !== null) return scoreMate > 0 ? 100 : 0;
  if (scoreCp === null) return 50;
  const win = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * scoreCp)) - 1);
  return Math.max(1, Math.min(99, win));
}

export function formatScore(scoreCp: number | null, scoreMate: number | null): string {
  if (scoreMate !== null) return `M${Math.abs(scoreMate)}`;
  if (scoreCp === null) return '—';
  const pawns = scoreCp / 100;
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(2)}`;
}

/** '1–0' when White delivered mate, '0–1' when Black did, else null. */
export function mateResultLabel(winner: BoardWinner): string | null {
  if (winner === 'white') return '1–0';
  if (winner === 'black') return '0–1';
  return null;
}

export interface EvalBarState {
  visible: boolean;
  /** Fill height from the bottom, White's share of the bar. */
  whitePercent: number;
  label: string;
}

/**
 * Eval bar rules: hidden while the engine is off; at checkmate it fills
 * 100% for the winner and shows the result, whatever the (possibly absent)
 * engine line says; otherwise it follows the engine score.
 */
export function evalBarState({
  enabled,
  scoreCp,
  scoreMate,
  mateWinner,
}: {
  enabled: boolean;
  scoreCp: number | null;
  scoreMate: number | null;
  mateWinner: BoardWinner;
}): EvalBarState {
  if (!enabled) return { visible: false, whitePercent: 50, label: '' };
  if (mateWinner) {
    return {
      visible: true,
      whitePercent: mateWinner === 'white' ? 100 : 0,
      label: mateResultLabel(mateWinner) ?? '',
    };
  }
  return {
    visible: true,
    whitePercent: cpToWhiteWinPercent(scoreCp, scoreMate),
    label: formatScore(scoreCp, scoreMate),
  };
}

export interface PositionStatus {
  sideToMove: 'white' | 'black';
  isCheck: boolean;
  isCheckmate: boolean;
  winner: BoardWinner;
  /** Square of the king that is in check (or mated), else null. */
  kingSquare: string | null;
  statusLabel: string;
  resultLabel: string | null;
}

/**
 * Status for one position. At mate the winner is the side that just moved
 * (the side to move is the one mated). Material-trap boards pass
 * materialFinish + atFinalStep so their last step reads as a piece win.
 */
export function statusFromFen(
  fen: string,
  opts: { materialFinish?: boolean; atFinalStep?: boolean } = {},
): PositionStatus {
  const game = new Chess(fen);
  const turn = game.turn() === 'b' ? 'black' : 'white';
  const isCheckmate = game.isCheckmate();
  const isCheck = game.inCheck();
  const winner: BoardWinner = isCheckmate ? (turn === 'white' ? 'black' : 'white') : null;

  let kingSquare: string | null = null;
  if (isCheck || isCheckmate) {
    const target = turn === 'white' ? 'K' : 'k';
    for (const row of game.board()) {
      for (const cell of row) {
        if (cell && cell.type === 'k' && (turn === 'white' ? 'K' : 'k') === target && cell.color === (turn === 'white' ? 'w' : 'b')) {
          kingSquare = cell.square;
        }
      }
    }
  }

  const statusLabel = isCheckmate
    ? `Checkmate · ${winner === 'white' ? 'White' : 'Black'} wins`
    : opts.materialFinish && opts.atFinalStep
      ? 'Black wins a piece'
      : `${turn === 'white' ? 'White' : 'Black'} to move`;

  return {
    sideToMove: turn,
    isCheck,
    isCheckmate,
    winner,
    kingSquare,
    statusLabel,
    resultLabel: mateResultLabel(winner),
  };
}
