// Popularity index scoring. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { popularityScore, popularityLabel, parseTrendingSymbols } from './index.ts';

describe('popularityScore', () => {
  it('weights attention most, then audience, then liquidity', () => {
    const hot = popularityScore({ trendingScore: 20, rank: 1, listSize: 30, watchlistCount: 700_000, avgDailyVolume: 30_000_000 });
    const quiet = popularityScore({ trendingScore: 2, rank: 25, listSize: 30, watchlistCount: 1_500, avgDailyVolume: 200_000 });
    assert.ok(hot.index > 80, `hot ${hot.index}`);
    assert.ok(quiet.index < 35, `quiet ${quiet.index}`);
    assert.equal(hot.parts.attention + hot.parts.audience + hot.parts.liquidity, hot.index);
  });

  it('labels the bands', () => {
    assert.equal(popularityLabel(95), 'Frenzy');
    assert.equal(popularityLabel(75), 'Hot');
    assert.equal(popularityLabel(55), 'Warming');
    assert.equal(popularityLabel(30), 'Quiet');
  });
});

describe('parseTrendingSymbols', () => {
  it('shapes Stocktwits payloads and skips malformed rows', () => {
    const body = JSON.stringify({
      symbols: [
        { symbol: 'MRVL', title: 'Marvell', rank: 1, trending_score: 17.4, watchlist_count: 56596, sector: 'Tech', trends: { summary: 'Earnings.' }, fundamentals: { AverageDailyVolumeLastMonth: '33610932.3', MarketCap: '134920.4' } },
        { symbol: '', rank: 2 },
        null,
      ],
    });
    const rows = parseTrendingSymbols(body, 10);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].symbol, 'MRVL');
    assert.equal(rows[0].why, 'Earnings.');
    assert.equal(rows[0].avgDailyVolume, 33610932.3);
  });

  it('returns nothing for non-JSON', () => {
    assert.deepEqual(parseTrendingSymbols('<html>', 5), []);
  });
});
