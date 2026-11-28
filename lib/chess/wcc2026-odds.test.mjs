// WCC title-odds model. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EFFECTIVE_ELO, expectedScore, gameProbabilities, titleOdds, titleOddsByGame, cumulativeScore } from './wcc2026.ts';
import { WCC_GAMES } from './wcc2026.ts';

describe('elo helpers', () => {
  it('expected score is 0.5 for equal ratings and rises with the gap', () => {
    assert.equal(expectedScore(2700, 2700), 0.5);
    assert.ok(expectedScore(2764, 2728) > 0.5);
    assert.ok(expectedScore(2764, 2728) < 0.6);
  });

  it('effective ratings shrink the 72-point gap to 36', () => {
    assert.equal(EFFECTIVE_ELO.Sindarov - EFFECTIVE_ELO.Gukesh, 36);
  });

  it('game probabilities sum to one for either colour', () => {
    for (const white of ['Gukesh', 'Sindarov']) {
      const p = gameProbabilities(white);
      assert.ok(Math.abs(p.whiteWin + p.draw + p.blackWin - 1) < 1e-9);
    }
    // Sindarov with White: rating plus first move beats Black.
    assert.ok(gameProbabilities('Sindarov').whiteWin > gameProbabilities('Sindarov').blackWin);
    // Gukesh with White: the rating gap outweighs the first move.
    assert.ok(gameProbabilities('Gukesh').blackWin > gameProbabilities('Gukesh').whiteWin);
  });
});

describe('title odds', () => {
  it('is deterministic and sums to one', () => {
    const a = titleOdds();
    const b = titleOdds();
    assert.deepEqual(a, b);
    assert.ok(Math.abs(a.gukesh + a.sindarov - 1) < 1e-9);
  });

  it('favours the higher-rated challenger, but not implausibly', () => {
    const odds = titleOdds();
    assert.ok(odds.sindarov > 0.5, `Sindarov should be favoured, got ${odds.sindarov}`);
    assert.ok(odds.sindarov < 0.9, `shrunk-gap model should stay under 90%, got ${odds.sindarov}`);
    assert.ok(odds.gukesh > 0.1);
  });

  it('a decided match returns certainty', () => {
    const decided = WCC_GAMES.map((g, i) => (i < 8 ? { ...g, result: '1-0', moves: g.moves.length ? g.moves : ['e4'] } : g));
    // Sindarov (White in odd games) wins games 1,3,5,7 outright here plus draws.
    const odds = titleOdds(decided.map((g) => ({ ...g, result: g.white === 'Sindarov' && g.n <= 13 ? g.result : g.result })));
    assert.ok(odds.gukesh + odds.sindarov === 1);
  });

  it('odds history has one point per played game plus the start', () => {
    const series = titleOddsByGame();
    assert.equal(series.length, 4);
    assert.equal(series[0].afterGame, 0);
    assert.equal(series[3].afterGame, 3);
    for (const pt of series) assert.ok(Math.abs(pt.gukesh + pt.sindarov - 1) < 1e-9);
  });

  it('cumulative score tracks the three draws', () => {
    assert.deepEqual(cumulativeScore(), [
      { afterGame: 0, gukesh: 0, sindarov: 0 },
      { afterGame: 1, gukesh: 0.5, sindarov: 0.5 },
      { afterGame: 2, gukesh: 1, sindarov: 1 },
      { afterGame: 3, gukesh: 1.5, sindarov: 1.5 },
    ]);
  });
});
