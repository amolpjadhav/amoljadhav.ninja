// Shared analysis-board state logic. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evalBarState, statusFromFen, mateResultLabel } from './analysis-board.ts';

// Fool's Mate final position: 1. f3 e5 2. g4 Qh4# — Black mates, White to move.
const BLACK_MATES_FEN = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
// Scholar's Mate final position: 1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# — White mates, Black to move.
const WHITE_MATES_FEN = 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4';
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('statusFromFen', () => {
  it('reports checkmate and the winner instead of a side to move', () => {
    const black = statusFromFen(BLACK_MATES_FEN);
    assert.equal(black.isCheckmate, true);
    assert.equal(black.winner, 'black');
    assert.equal(black.statusLabel, 'Checkmate · Black wins');
    assert.equal(black.kingSquare, 'e1');

    const white = statusFromFen(WHITE_MATES_FEN);
    assert.equal(white.isCheckmate, true);
    assert.equal(white.winner, 'white');
    assert.equal(white.statusLabel, 'Checkmate · White wins');
    assert.equal(white.kingSquare, 'e8');
  });

  it('reports the side to move in a live position', () => {
    const s = statusFromFen(START_FEN);
    assert.equal(s.isCheckmate, false);
    assert.equal(s.statusLabel, 'White to move');
    assert.equal(s.resultLabel, null);
  });

  it('material-trap finishes name the piece win, not a mate', () => {
    const s = statusFromFen(START_FEN, { materialFinish: true, atFinalStep: true });
    assert.equal(s.statusLabel, 'Black wins a piece');
  });
});

describe('evalBarState', () => {
  it('is hidden while the engine is off, even at mate', () => {
    assert.equal(evalBarState({ enabled: false, scoreCp: null, scoreMate: null, mateWinner: 'black' }).visible, false);
    assert.equal(evalBarState({ enabled: false, scoreCp: 120, scoreMate: null, mateWinner: null }).visible, false);
  });

  it('fills 100% for the winner and shows the result at mate, for both colours', () => {
    const black = evalBarState({ enabled: true, scoreCp: null, scoreMate: null, mateWinner: statusFromFen(BLACK_MATES_FEN).winner });
    assert.equal(black.visible, true);
    assert.equal(black.whitePercent, 0);
    assert.equal(black.label, '0–1');

    const white = evalBarState({ enabled: true, scoreCp: null, scoreMate: null, mateWinner: statusFromFen(WHITE_MATES_FEN).winner });
    assert.equal(white.visible, true);
    assert.equal(white.whitePercent, 100);
    assert.equal(white.label, '1–0');
  });

  it('uses the engine score when there is no mate', () => {
    const even = evalBarState({ enabled: true, scoreCp: 0, scoreMate: null, mateWinner: null });
    assert.equal(even.whitePercent, 50);
    const whiteBetter = evalBarState({ enabled: true, scoreCp: 300, scoreMate: null, mateWinner: null });
    assert.ok(whiteBetter.whitePercent > 75);
    const mateSoon = evalBarState({ enabled: true, scoreCp: null, scoreMate: -2, mateWinner: null });
    assert.equal(mateSoon.whitePercent, 0);
    assert.equal(mateResultLabel('white'), '1–0');
    assert.equal(mateResultLabel(null), null);
  });
});
