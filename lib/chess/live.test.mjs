// Live PGN parsing. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parsePgnGames, liveState, currentLiveState } from './live.ts';

const PGN = `[Event "WCh 2026"]
[Site "Geneva SUI"]
[Date "2026.11.26"]
[Round "3.1"]
[White "Sindarov, Javokhir"]
[Black "Gukesh, D"]
[Result "1/2-1/2"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 1/2-1/2

[Event "WCh 2026"]
[Site "Geneva SUI"]
[Date "2026.11.28"]
[Round "4.1"]
[White "Gukesh, D"]
[Black "Sindarov, Javokhir"]
[Result "*"]

1. d4 {[%clk 1:59:52]} d5 2. Nf3 Nf6 $1 *
`;

describe('parsePgnGames', () => {
  it('splits games and strips clocks, NAGs and results from movetext', () => {
    const games = parsePgnGames(PGN);
    assert.equal(games.length, 2);
    assert.equal(games[1].white, 'Gukesh, D');
    assert.equal(games[1].result, '*');
    assert.deepEqual(games[1].moves, ['d4', 'd5', 'Nf3', 'Nf6']);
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
