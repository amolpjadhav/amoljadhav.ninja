// Live-position share snapshots. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildLiveShareParams, parseLiveShareParams } from './live-share.ts';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('live share params', () => {
  it('round-trips a snapshot', () => {
    const params = buildLiveShareParams({
      gameNo: 5, fen: START, cp: 8, mate: null, halfMoves: 32, lastMove: 'Bh6',
    });
    const parsed = parseLiveShareParams((k) => params.get(k));
    assert.equal(parsed.gameNo, 5);
    assert.equal(parsed.fen, START);
    assert.equal(parsed.cp, 8);
    assert.equal(parsed.mate, null);
    assert.equal(parsed.halfMoves, 32);
    assert.equal(parsed.lastMove, 'Bh6');
  });

  it('carries mate instead of cp when present', () => {
    const params = buildLiveShareParams({ gameNo: 5, fen: START, cp: null, mate: -2, halfMoves: 40, lastMove: 'Qh4' });
    const parsed = parseLiveShareParams((k) => params.get(k));
    assert.equal(parsed.cp, null);
    assert.equal(parsed.mate, -2);
  });

  it('rejects a corrupt FEN instead of rendering garbage', () => {
    const bad = new URLSearchParams({ live: '5', fen: 'not a fen', cp: '8' });
    assert.equal(parseLiveShareParams((k) => bad.get(k)), null);
    const missing = new URLSearchParams({ live: '5' });
    assert.equal(parseLiveShareParams((k) => missing.get(k)), null);
  });

  it('clamps numbers and sanitizes the last move', () => {
    const params = new URLSearchParams({
      live: '99', fen: START, cp: '99999', mv: '9999', lm: 'Bh6<script>',
    });
    const parsed = parseLiveShareParams((k) => params.get(k));
    assert.equal(parsed.gameNo, 14);
    assert.equal(parsed.cp, 600);
    assert.equal(parsed.halfMoves, 300);
    assert.equal(parsed.lastMove, 'Bh6script');
  });
});
