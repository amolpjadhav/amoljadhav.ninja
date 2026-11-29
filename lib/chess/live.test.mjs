// Live PGN parsing. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parsePgnGames, liveState, currentLiveState, followCursor, clocksBySide, estimateLastMoveEpochMs } from './live.ts';

const PGN = `[Event "WCh 2026"]
[Site "Geneva SUI"]
[Date "2026.11.26"]
[Round "3.1"]
[White "Sindarov, Javokhir"]
[Black "Gukesh, D"]
[Result "1/2-1/2"]
[ECO "C67"]
[Opening "Ruy Lopez"]
[Variation "Berlin Defence"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 1/2-1/2

[Event "WCh 2026"]
[Site "Geneva SUI"]
[Date "2026.11.28"]
[Round "4.1"]
[White "Gukesh, D"]
[Black "Sindarov, Javokhir"]
[Result "*"]

1. d4 {[%clk 1:59:52]} d5 {[%clk 1:15:00]} 2. Nf3 {[%clk 0:59:52]} Nf6 $1 *
`;

describe('parsePgnGames', () => {
  it('splits games and strips clocks, NAGs and results from movetext', () => {
    const games = parsePgnGames(PGN);
    assert.equal(games.length, 2);
    assert.equal(games[1].white, 'Gukesh, D');
    assert.equal(games[1].result, '*');
    assert.deepEqual(games[1].moves, ['d4', 'd5', 'Nf3', 'Nf6']);
  });

  it('reads ECO and opening headers when present', () => {
    const games = parsePgnGames(PGN);
    assert.equal(games[0].eco, 'C67');
    assert.equal(games[0].opening, 'Ruy Lopez — Berlin Defence');
    assert.equal(games[1].eco, '');
    assert.equal(games[1].opening, '');
  });
});

describe('clocks (Lichess broadcast [%clk])', () => {
  it('parses per-move remaining clocks aligned with moves', () => {
    const games = parsePgnGames(PGN);
    assert.deepEqual(games[1].clocks, [7192, 4500, 3592, null]);
    assert.deepEqual(games[0].clocks, [null, null, null, null, null, null]);
  });

  it('takes each side\'s latest clock', () => {
    const games = parsePgnGames(PGN);
    assert.deepEqual(clocksBySide(games[1]), { white: 3592, black: 4500 });
    assert.deepEqual(clocksBySide(games[0]), { white: null, black: null });
  });

  it('estimates when the last move was played from elapsed clock time', () => {
    const games = parsePgnGames(PGN);
    const startsAt = 1_000_000_000_000;
    // White used 7200-3592=3608s, Black used 7200-4500=2700s (pre-move-40,
    // no increment, no added time): last move at start + 6308s.
    assert.equal(estimateLastMoveEpochMs(startsAt, games[1]), startsAt + 6308_000);
    assert.equal(estimateLastMoveEpochMs(null, games[1]), null);
    assert.equal(estimateLastMoveEpochMs(startsAt, games[0]), null);
  });
});

describe('followCursor (live replay)', () => {
  it('sticks to the end while following live, stays put when stepped back', () => {
    assert.equal(followCursor(4, 4, 6), 6);
    assert.equal(followCursor(2, 4, 6), 2);
    assert.equal(followCursor(0, 0, 3), 3);
    assert.equal(followCursor(9, 4, 6), 6);
  });
});

describe('live state', () => {
  it('picks the unfinished game and reports the position', () => {
    const state = currentLiveState(PGN);
    assert.ok(state);
    assert.equal(state.inProgress, true);
    assert.equal(state.moveNumber, 3);
    assert.equal(state.sideToMove, 'White');
    assert.equal(state.lastMove, 'Nf6');
    assert.equal(state.material, 0);
  });

  it('rejects a game with an illegal move instead of guessing', () => {
    const bad = { round: '4.1', white: 'Gukesh, D', black: 'Sindarov, Javokhir', result: '*', moves: ['e4', 'Ke7'] };
    assert.equal(liveState(bad), null);
  });

  it('returns null for an empty feed', () => {
    assert.equal(currentLiveState(''), null);
    assert.deepEqual(parsePgnGames(''), []);
  });
});
