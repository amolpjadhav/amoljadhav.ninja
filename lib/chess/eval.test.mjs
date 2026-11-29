// Static eval + eval-bar share. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { staticEvalPawns, evalWinShare, normalizeCloudEval } from './eval.ts';

describe('staticEvalPawns', () => {
  it('is level at the start and after 1.e4 e5', () => {
    assert.ok(Math.abs(staticEvalPawns([], 0)) < 0.35);
    assert.ok(Math.abs(staticEvalPawns(['e4', 'e5'], 2)) < 0.35);
  });

  it('scores a won pawn for White at about a pawn', () => {
    // 3.Qxe5+ takes the e5 pawn; queens trade off and White stays a pawn up.
    const moves = ['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+', 'Qe7', 'Qxe7+', 'Bxe7'];
    const v = staticEvalPawns(moves, moves.length);
    assert.ok(v > 0.4 && v < 1.6, `expected ~1 pawn, got ${v}`);
  });

  it('clamps to +/-6 pawns', () => {
    assert.ok(Math.abs(staticEvalPawns(['e4', 'e5'], 2)) <= 6);
  });
});

describe('normalizeCloudEval (Lichess cloud-eval, White-perspective cp)', () => {
  it('converts cp to pawns and keeps depth', () => {
    assert.deepEqual(normalizeCloudEval({ depth: 34, pvs: [{ cp: 8, moves: 'e2e4' }] }), { pawns: 0.08, mate: null, depth: 34 });
    assert.deepEqual(normalizeCloudEval({ depth: 20, pvs: [{ cp: -250 }] }), { pawns: -2.5, mate: null, depth: 20 });
  });

  it('maps mate to the clamped extremes and keeps the mate count', () => {
    assert.deepEqual(normalizeCloudEval({ depth: 40, pvs: [{ mate: 3 }] }), { pawns: 6, mate: 3, depth: 40 });
    assert.deepEqual(normalizeCloudEval({ depth: 40, pvs: [{ mate: -2 }] }), { pawns: -6, mate: -2, depth: 40 });
  });

  it('rejects empty or malformed bodies', () => {
    assert.equal(normalizeCloudEval(null), null);
    assert.equal(normalizeCloudEval({}), null);
    assert.equal(normalizeCloudEval({ pvs: [] }), null);
    assert.equal(normalizeCloudEval({ pvs: [{}] }), null);
  });
});

describe('evalWinShare', () => {
  it('maps 0 to 50%, better for White above, worse below', () => {
    assert.equal(evalWinShare(0), 0.5);
    assert.ok(evalWinShare(1) > 0.65 && evalWinShare(1) < 0.8);
    assert.ok(evalWinShare(-1) < 0.35 && evalWinShare(-1) > 0.2);
    assert.ok(evalWinShare(6) > 0.99);
    assert.ok(evalWinShare(-6) < 0.01);
  });
});
