// Stock Popularity Index v1 — free data only.
// Source: Stocktwits trending symbols (the trader-social network; X has
// no free trending feed). The index is a transparent composite, scored
// relative to the current trending list rather than absolute fame:
//
//   Attention  60%  Stocktwits trending_score + rank within the list
//   Audience   25%  watchlist_count, log-scaled (1K watchers -> 0, 1M -> 100)
//   Liquidity  15%  average daily volume, log-scaled (100K -> 0, 100M -> 100)
//
// Every component is shown on the card, so the number can always be
// argued with. Planned v2: own-site lookups, Google Trends, news volume.

export interface TrendingStock {
  symbol: string;
  title: string;
  rank: number;
  trendingScore: number;
  watchlistCount: number;
  sector: string;
  why: string;
  avgDailyVolume: number | null;
  marketCapM: number | null;
}

export interface PopularityParts {
  attention: number;
  audience: number;
  liquidity: number;
}

export interface ScoredStock extends TrendingStock {
  index: number;
  label: string;
  parts: PopularityParts;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function logScale(value: number, lo: number, hi: number): number {
  if (!value || value <= 0) return 0;
  return clamp01((Math.log10(value) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)));
}

export function popularityLabel(index: number): string {
  if (index >= 85) return 'Frenzy';
  if (index >= 65) return 'Hot';
  if (index >= 45) return 'Warming';
  return 'Quiet';
}

export function popularityScore(input: {
  trendingScore: number;
  rank: number;
  listSize: number;
  watchlistCount: number;
  avgDailyVolume: number | null;
  maxTrendingScore?: number;
}): { index: number; parts: PopularityParts } {
  const maxScore = input.maxTrendingScore ?? 20; // absolute fallback scale when scored outside a list
  const scorePart = clamp01(input.trendingScore / maxScore);
  const rankPart = input.listSize > 1 ? 1 - (Math.max(1, input.rank) - 1) / input.listSize : 1;
  const attention = Math.round(60 * (0.65 * scorePart + 0.35 * rankPart));
  const audience = Math.round(25 * logScale(input.watchlistCount, 1_000, 1_000_000));
  const liquidity = Math.round(15 * logScale(input.avgDailyVolume ?? 0, 100_000, 100_000_000));
  return { index: attention + audience + liquidity, parts: { attention, audience, liquidity } };
}

export function parseTrendingSymbols(text: string, limit: number): TrendingStock[] {
  try {
    const body = JSON.parse(text) as { symbols?: unknown[] };
    if (!Array.isArray(body.symbols)) return [];
    const out: TrendingStock[] = [];
    for (const raw of body.symbols) {
      if (!raw || typeof raw !== 'object') continue;
      const s = raw as Record<string, unknown>;
      const symbol = typeof s.symbol === 'string' ? s.symbol : '';
      if (!symbol) continue;
      const fundamentals = (s.fundamentals ?? {}) as Record<string, unknown>;
      const num = (v: unknown) => {
        const n = typeof v === 'string' ? Number.parseFloat(v) : typeof v === 'number' ? v : NaN;
        return Number.isFinite(n) ? n : null;
      };
      const trends = (s.trends ?? {}) as Record<string, unknown>;
      out.push({
        symbol,
        title: typeof s.title === 'string' ? s.title : symbol,
        rank: typeof s.rank === 'number' ? s.rank : out.length + 1,
        trendingScore: typeof s.trending_score === 'number' ? s.trending_score : 0,
        watchlistCount: typeof s.watchlist_count === 'number' ? s.watchlist_count : 0,
        sector: typeof s.sector === 'string' ? s.sector : '',
        why: typeof trends.summary === 'string' ? trends.summary : '',
        avgDailyVolume: num(fundamentals.AverageDailyVolumeLastMonth),
        marketCapM: num(fundamentals.MarketCap),
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** Top trending US equities right now, scored. Empty when the feed is down. */
export async function fetchTrendingStocks(limit = 12): Promise<ScoredStock[]> {
  try {
    const res = await fetch('https://api.stocktwits.com/api/2/trending/symbols/equities.json', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    const rows = parseTrendingSymbols(await res.text(), limit);
    const maxScore = Math.max(1, ...rows.map((r) => r.trendingScore));
    return rows
      .map((r) => {
        const { index, parts } = popularityScore({
          trendingScore: r.trendingScore,
          rank: r.rank,
          listSize: rows.length,
          watchlistCount: r.watchlistCount,
          avgDailyVolume: r.avgDailyVolume,
          maxTrendingScore: maxScore,
        });
        return { ...r, index, label: popularityLabel(index), parts };
      })
      .sort((a, b) => b.index - a.index);
  } catch {
    return [];
  }
}
