import Header from '@/components/layout/Header';
import { fetchTrendingStocks } from '@/lib/popularity';

import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// LOCAL-ONLY PREVIEW — Stock Popularity Index v1 (free data only).
// Source: Stocktwits trending symbols. Not linked from the site.

export const revalidate = 600;

const PART_META = [
  { key: 'attention', label: 'Attention', max: 60, color: '#0aee3c' },
  { key: 'audience', label: 'Audience', max: 25, color: '#5b9bf5' },
  { key: 'liquidity', label: 'Liquidity', max: 15, color: '#e5c07b' },
] as const;

function fmtWatchers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

function fmtCap(m: number | null): string {
  if (m === null) return '—';
  if (m >= 1_000_000) return `$${(m / 1_000_000).toFixed(1)}T`;
  if (m >= 1_000) return `$${(m / 1_000).toFixed(0)}B`;
  return `$${m.toFixed(0)}M`;
}

export default async function PreviewTrendingStocks() {
  const stocks = await fetchTrendingStocks(12);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl">
          <div className="mb-8">
            <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3 bg-[#0aee3c]/10 text-[#0aee3c]">
              Investing · Preview
            </span>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-white/95 leading-tight">
              Trending Stocks: the Popularity Index
            </h1>
            <p className="mt-2 font-mono text-sm text-white/50">
              What traders are actually watching right now — scored 0–100 from free data, with the breakdown shown.
            </p>
          </div>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-5 mb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0aee3c] mb-2">How the index works</p>
            <p className="text-sm leading-relaxed text-white/70">
              X does not offer a free trending feed, so v1 starts where trader attention is measurable for free:{' '}
              <strong className="text-white/90">Stocktwits trending symbols</strong>. Every score is relative to the current
              list — a sleepy stock waking up outranks a famous stock having a normal day.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3">
              {PART_META.map((p) => (
                <span key={p.key} className="inline-flex items-center gap-1.5 text-xs font-mono text-white/60">
                  <span className="inline-block w-2.5 h-2.5 rounded-[2px]" style={{ background: p.color }} aria-hidden />
                  {p.label} · up to {p.max}
                </span>
              ))}
            </div>
            <p className="text-xs text-white/40 mt-2.5">
              Attention = Stocktwits trending score + list rank · Audience = watchers (log scale) · Liquidity = average daily
              volume (log scale). Planned v2: this site&apos;s own lookups, Google Trends, and news volume.
            </p>
          </section>

          {stocks.length === 0 ? (
            <p className="font-mono text-sm text-white/50 bg-[#1c1d20] border border-white/10 rounded-xl p-6">
              Trending feed unreachable right now — the board hides rather than guesses.
            </p>
          ) : (
            <ol className="space-y-4">
              {stocks.map((s, i) => (
                <li key={s.symbol} className="bg-[#1c1d20] border border-white/10 rounded-xl p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="text-center shrink-0 w-[74px]">
                      <div className="font-mono text-3xl font-bold text-white/95">{s.index}</div>
                      <div
                        className="font-mono text-[10px] uppercase tracking-wide mt-0.5"
                        style={{ color: s.index >= 65 ? '#0aee3c' : s.index >= 45 ? '#e5c07b' : '#9aa0a3' }}
                      >
                        {s.label}
                      </div>
                      <div className="font-mono text-[10px] text-white/35 mt-0.5">#{i + 1} of {stocks.length}</div>
                    </div>

                    <div className="flex-1 min-w-[240px]">
                      <p className="text-[15px] text-white/90">
                        <a
                          href={`/blog/look-up-stock-and-company-details?ticker=${s.symbol}`}
                          className="font-mono font-bold text-lg text-white hover:text-[#0aee3c]"
                        >
                          ${s.symbol}
                        </a>{' '}
                        <span className="text-white/70">{s.title}</span>
                        {s.sector && <span className="text-white/40 text-sm"> · {s.sector}</span>}
                      </p>

                      <div
                        className="flex h-4 rounded overflow-hidden border border-white/15 mt-2.5 max-w-[420px]"
                        role="img"
                        aria-label={`Popularity breakdown for ${s.symbol}: attention ${s.parts.attention} of 60, audience ${s.parts.audience} of 25, liquidity ${s.parts.liquidity} of 15`}
                      >
                        {PART_META.map((p) => (
                          <div
                            key={p.key}
                            style={{ width: `${s.parts[p.key]}%`, background: p.color }}
                            className="h-full"
                            title={`${p.label}: ${s.parts[p.key]}/${p.max}`}
                          />
                        ))}
                        <div className="flex-1 bg-white/[0.05]" />
                      </div>
                      <p className="font-mono text-[11px] text-white/45 mt-1.5">
                        Attention {s.parts.attention}/60 · Audience {s.parts.audience}/25 · Liquidity {s.parts.liquidity}/15 ·{' '}
                        {fmtWatchers(s.watchlistCount)} watchers · mkt cap {fmtCap(s.marketCapM)}
                      </p>

                      {s.why && (
                        <p className="text-sm leading-relaxed text-white/65 mt-2.5">
                          <span className="text-white/85 font-semibold">Why it&apos;s trending: </span>
                          {s.why.length > 260 ? `${s.why.slice(0, 260)}…` : s.why}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <p className="text-xs text-white/40 mt-6 leading-relaxed">
            Data: Stocktwits trending API (free, no key), refreshed at most every 10 minutes. Popularity is attention, not
            quality — a stock can top this board *because* it is crashing. Not investment advice.
          </p>
        </div>
      </main>
    </>
  );
}
