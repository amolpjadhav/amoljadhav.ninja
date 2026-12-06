// WCC title-odds model (exact DP). Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ODDS_CONFIG, matchOddsExact, titleOdds, oddsHistory, cumulativeScore } from './wcc2026.ts';
import { WCC_GAMES } from './wcc2026.ts';

describe('exact title odds', () => {
  it('sums to one and is deterministic', () => {
    const a = titleOdds();
    const b = titleOdds();
    assert.deepEqual(a, b);
    assert.ok(Math.abs(a.gukesh + a.sindarov - 1) < 1e-9);
    assert.ok(a.tiebreak >= 0 && a.tiebreak <= 1);
  });

  it('favours Sindarov around 99% after ten games, with an honest band', () => {
    const now = titleOdds();
    assert.ok(now.sindarov > 0.9 && now.sindarov < 0.99, `got ${now.sindarov}`);
    const hist = oddsHistory();
    const last = hist[hist.length - 1];
    const lo = Math.min(last.low.sindarov, last.high.sindarov);
    const hi = Math.max(last.low.sindarov, last.high.sindarov);
    assert.ok(lo < now.sindarov && now.sindarov < hi, `band ${lo}..${hi} should bracket ${now.sindarov}`);
    // The band narrows as the odds approach certainty — after Game 10 it is
    // ~97.4%..~99.8%, still wide enough to show the model is not a prediction.
    assert.ok(hi - lo > 0.02, 'band should be visibly wide');
  });

  it('config matches the printed assumptions', () => {
    assert.deepEqual(
      { ...ODDS_CONFIG.ratings, gapShrink: ODDS_CONFIG.gapShrink, whiteAdvantage: ODDS_CONFIG.whiteAdvantage, drawRate: ODDS_CONFIG.drawRate },
      { Gukesh: 2710, Sindarov: 2782, gapShrink: 0.5, whiteAdvantage: 35, drawRate: 0.7 },
    );
  });

  it('odds history: Start plus one point per played game, all summing to one', () => {
    const series = oddsHistory();
    assert.equal(series.length, 11);
    assert.equal(series[0].label, 'Start');
    assert.equal(series[10].label, 'G10');
    for (const pt of series) assert.ok(Math.abs(pt.odds.gukesh + pt.odds.sindarov - 1) < 1e-9);
    // Draws nudge Sindarov up from the start (fewer games left to chase),
    // and his back-to-back wins in Games 5 and 6 nudge him up a lot more.
    assert.ok(series[10].odds.sindarov !== series[0].odds.sindarov);
  });

  it('a decided match returns certainty', () => {
    // Sindarov wins all his White games through G13 and draws G2: 7.5 points,
    // champion with a game to spare — no outcome of Game 14 can change it.
    const won = WCC_GAMES.map((g) => {
      if (g.n > 13) return { ...g, result: null, moves: [] };
      if (g.white === 'Sindarov') return { ...g, result: '1-0' };
      return { ...g, result: '1/2-1/2' };
    });
    assert.equal(matchOddsExact(won).sindarov, 1);
    assert.equal(matchOddsExact(won).gukesh, 0);
  });

  it('cumulative score tracks the draws, then Sindarov\'s two wins', () => {
    assert.deepEqual(cumulativeScore(), [
      { afterGame: 0, gukesh: 0, sindarov: 0 },
      { afterGame: 1, gukesh: 0.5, sindarov: 0.5 },
      { afterGame: 2, gukesh: 1, sindarov: 1 },
      { afterGame: 3, gukesh: 1.5, sindarov: 1.5 },
      { afterGame: 4, gukesh: 2, sindarov: 2 },
      { afterGame: 5, gukesh: 2, sindarov: 3 },
      { afterGame: 6, gukesh: 2, sindarov: 4 },
      { afterGame: 7, gukesh: 2.5, sindarov: 4.5 },
      { afterGame: 8, gukesh: 3, sindarov: 5 },
      { afterGame: 9, gukesh: 3.5, sindarov: 5.5 },
      { afterGame: 10, gukesh: 4, sindarov: 6 },
    ]);
  });
});
