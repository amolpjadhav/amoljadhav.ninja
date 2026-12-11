// WCC 2026 match data. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { WCC_GAMES, playedGames, matchScore, matchWinner, nextGame, formatScore, pairMoves, gamePgn, gameByNumber, runningScoreAfter, gameStartUtc } from './wcc2026.ts';

describe('match structure', () => {
  it('has 14 games in order, alternating White', () => {
    assert.equal(WCC_GAMES.length, 14);
    WCC_GAMES.forEach((g, i) => assert.equal(g.n, i + 1));
    assert.equal(WCC_GAMES[0].white, 'Sindarov');
    assert.equal(WCC_GAMES[1].white, 'Gukesh');
    for (let i = 1; i < 14; i++) assert.notEqual(WCC_GAMES[i].white, WCC_GAMES[i - 1].white);
  });

  it('unplayed games have no result and no moves', () => {
    for (const g of WCC_GAMES.filter((x) => x.result === null)) assert.deepEqual(g.moves, []);
  });
});

describe('played games are legal chess', () => {
  for (const g of playedGames()) {
    it(`game ${g.n} replays cleanly to its result`, () => {
      const c = new Chess();
      for (const san of g.moves) assert.ok(c.move(san), `${san} should be legal`);
      assert.ok(g.moves.length > 0);
      assert.ok(g.keyMoments);
      assert.equal(g.finalFen, c.fen(), 'finalFen must match the replayed final position');
    });
  }

  it('game lengths match reports (38, 20, 60, 34, 47, 25, 48, 41, 41, 43, 68, 33, 69 full moves)', () => {
    const byN = Object.fromEntries(WCC_GAMES.map((g) => [g.n, g]));
    assert.equal(byN[1].moves.length, 76);
    assert.equal(byN[2].moves.length, 40);
    assert.equal(byN[3].moves.length, 120);
    assert.equal(byN[4].moves.length, 67);
    assert.equal(byN[5].moves.length, 93);
    assert.equal(byN[6].moves.length, 50);
    assert.equal(byN[7].moves.length, 96);
    assert.equal(byN[8].moves.length, 81);
    assert.equal(byN[9].moves.length, 81);
    assert.equal(byN[10].moves.length, 85);
    assert.equal(byN[11].moves.length, 136);
    assert.equal(byN[12].moves.length, 66);
    assert.equal(byN[13].moves.length, 137);
  });
});

describe('score', () => {
  it('is 7½–5½ to Sindarov after thirteen games — the final score', () => {
    assert.deepEqual(matchScore(), { gukesh: 5.5, sindarov: 7.5 });
    assert.equal(formatScore(1.5), '1½');
    assert.equal(formatScore(2), '2');
    assert.equal(formatScore(0.5), '0½');
  });

  it('the match is decided: Sindarov is champion and Game 14 is never played', () => {
    assert.equal(matchWinner(), 'Sindarov');
    assert.equal(nextGame(), null);
    const g14 = gameByNumber(14);
    assert.equal(g14?.result, null);
    assert.deepEqual(g14?.moves, []);
    assert.equal(playedGames().length, 13);
  });
});

describe('per-game lookups (share cards)', () => {
  it('finds games by number and rejects unknown ones', () => {
    assert.equal(gameByNumber(3)?.white, 'Sindarov');
    assert.equal(gameByNumber(99), null);
  });

  it('every game has an ISO date starting 14:00 UTC (15:00 Geneva)', () => {
    for (const g of WCC_GAMES) assert.match(g.dateISO, /^2026-(11|12)-\d{2}$/);
    assert.equal(gameStartUtc(WCC_GAMES[3]).toISOString(), '2026-11-28T14:00:00.000Z');
  });

  it('running score builds game by game', () => {
    assert.deepEqual(runningScoreAfter(1), { gukesh: 0.5, sindarov: 0.5 });
    assert.deepEqual(runningScoreAfter(2), { gukesh: 1, sindarov: 1 });
    assert.deepEqual(runningScoreAfter(3), { gukesh: 1.5, sindarov: 1.5 });
    assert.deepEqual(runningScoreAfter(4), { gukesh: 2, sindarov: 2 });
    assert.deepEqual(runningScoreAfter(5), { gukesh: 2, sindarov: 3 });
    assert.deepEqual(runningScoreAfter(6), { gukesh: 2, sindarov: 4 });
    assert.deepEqual(runningScoreAfter(7), { gukesh: 2.5, sindarov: 4.5 });
    assert.deepEqual(runningScoreAfter(8), { gukesh: 3, sindarov: 5 });
    assert.deepEqual(runningScoreAfter(9), { gukesh: 3.5, sindarov: 5.5 });
    assert.deepEqual(runningScoreAfter(10), { gukesh: 4, sindarov: 6 });
    assert.deepEqual(runningScoreAfter(11), { gukesh: 5, sindarov: 6 });
    assert.deepEqual(runningScoreAfter(12), { gukesh: 5, sindarov: 7 });
    assert.deepEqual(runningScoreAfter(13), { gukesh: 5.5, sindarov: 7.5 });
  });
});

describe('helpers', () => {
  it('pairs moves with numbers', () => {
    assert.deepEqual(pairMoves(['e4', 'e5', 'Nf3']), [
      { no: 1, white: 'e4', black: 'e5' },
      { no: 2, white: 'Nf3', black: undefined },
    ]);
  });

  it('builds a PGN with headers and result', () => {
    const pgn = gamePgn(WCC_GAMES[0]);
    assert.match(pgn, /\[White "Sindarov, Javokhir"\]/);
    assert.match(pgn, /1\. e4 e5/);
    assert.ok(pgn.trimEnd().endsWith('1/2-1/2'));
  });
});
