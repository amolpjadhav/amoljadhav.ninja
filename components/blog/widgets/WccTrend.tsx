'use client';

import { useMemo } from 'react';
import { ODDS_CONFIG, WCC_GAMES, oddsHistory } from '@/lib/chess/wcc2026';

// Win-probability bar + trend, after the supplied reference design.
// Exact Elo model (see lib): gold = Gukesh, warm white = Sindarov — the
// trend line plots Sindarov's title chance with the 25–100% trust band.

const GOLD = 'var(--wp-gukesh)';
const OFFWHITE = 'var(--wp-sindarov)';
const MUTED = '#9a9ca3';
const FAINT = '#6d7078';

const pct = (x: number) => `${Math.round(x * 100)}%`;

export default function WccTrend() {
  const history = useMemo(() => oddsHistory(), []);
  const now = history[history.length - 1];
  const g = now.odds.gukesh;
  const s = now.odds.sindarov;
  const sLow = Math.min(now.low.sindarov, now.high.sindarov);
  const sHigh = Math.max(now.low.sindarov, now.high.sindarov);
  const playedCount = WCC_GAMES.filter((x) => x.result !== null).length;

  // Chart geometry: Start + G1..G14 columns; only played points have data.
  const W = 640;
  const H = 220;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const cols = ODDS_CONFIG.games + 1;
  const x = (i: number) => padL + (i * (W - padL - padR)) / (cols - 1);
  const y = (p: number) => padT + (1 - p) * (H - padT - padB);
  const line = history.map((h, i) => `${i ? 'L' : 'M'}${x(i)},${y(h.odds.sindarov)}`).join(' ');
  const bandTop = history.map((h, i) => `${x(i)},${y(Math.max(h.low.sindarov, h.high.sindarov))}`);
  const bandBot = history.map((h, i) => `${x(i)},${y(Math.min(h.low.sindarov, h.high.sindarov))}`).reverse();
  const band = `M${[...bandTop, ...bandBot].join(' L')} Z`;
  const summary = `Model estimate after ${now.after} games: Sindarov ${pct(s)}, Gukesh ${pct(g)}.`;

  return (
    <div className="not-prose bg-[#1b1c1f] border border-[#2e3036] rounded-2xl px-5 py-5 md:px-7 md:py-6 my-6 font-mono text-[#ecebe6]">
      <div className="flex justify-between gap-3 mb-4">
        <p className="text-xs uppercase tracking-[0.08em]" style={{ color: MUTED }}>
          Model estimate
        </p>
        <p className="text-xs uppercase tracking-[0.08em]" style={{ color: MUTED }}>
          {now.after === 0 ? 'Before Game 1' : `After Game ${now.after}`}
        </p>
      </div>

      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3.5">
        <span className="text-sm whitespace-nowrap" style={{ color: MUTED }}>
          Gukesh{' '}
          <b className="text-[26px] md:text-[28px] text-white align-middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {pct(g)}
          </b>
        </span>
        <div className="flex h-3 rounded-full overflow-hidden bg-[#2e3036]" role="img" aria-label={summary}>
          <div style={{ width: pct(g), background: GOLD }} />
          <div style={{ width: pct(s), background: OFFWHITE }} />
        </div>
        <span className="text-sm whitespace-nowrap text-right" style={{ color: MUTED }}>
          <b className="text-[26px] md:text-[28px] text-white align-middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {pct(s)}
          </b>{' '}
          Sindarov
        </span>
      </div>
      <p className="text-[13px] text-center mt-2.5" style={{ color: MUTED }}>
        Range {pct(sLow)}–{pct(sHigh)} for Sindarov depending on how much you trust the rating gap · tiebreak chance {pct(now.odds.tiebreak)}
      </p>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block mt-4" role="img" aria-label={`Trend: ${summary}`}>
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <g key={p}>
            <line x1={padL} x2={W - padR} y1={y(p)} y2={y(p)} stroke="#2e3036" strokeWidth={1} strokeDasharray={p === 0.5 ? '4 4' : undefined} />
            <text x={padL - 8} y={y(p) + 4} textAnchor="end" fontSize={11} fill={MUTED} fontFamily="monospace">
              {pct(p)}
            </text>
          </g>
        ))}
        <text x={W - padR} y={y(1) + 14} textAnchor="end" fontSize={11} fill={FAINT} fontFamily="monospace">
          Sindarov favoured ↑
        </text>
        <text x={W - padR} y={y(0) - 6} textAnchor="end" fontSize={11} fill={FAINT} fontFamily="monospace">
          Gukesh favoured ↓
        </text>
        {Array.from({ length: cols }, (_, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill={i <= now.after ? MUTED : FAINT} fontFamily="monospace">
            {i === 0 ? 'Start' : i}
          </text>
        ))}
        <path d={band} style={{ fill: OFFWHITE }} opacity={0.08} />
        <path d={line} fill="none" style={{ stroke: OFFWHITE }} strokeWidth={2.5} strokeLinejoin="round" />
        {history.map((h, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(h.odds.sindarov)}
            r={i === history.length - 1 ? 5 : 3.5}
            style={{ fill: i === history.length - 1 ? OFFWHITE : '#1b1c1f', stroke: OFFWHITE }}
            strokeWidth={2}
          >
            <title>{`${h.label}: Sindarov ${pct(h.odds.sindarov)} · Gukesh ${pct(h.odds.gukesh)}`}</title>
          </circle>
        ))}
      </svg>

      <p className="text-xs leading-relaxed mt-3.5" style={{ color: FAINT }}>
        Line = Sindarov&rsquo;s chance of winning the match after each game. Elo model on the November ratings ({ODDS_CONFIG.ratings.Gukesh} vs{' '}
        {ODDS_CONFIG.ratings.Sindarov}), trusting {pct(ODDS_CONFIG.gapShrink)} of the gap, {pct(ODDS_CONFIG.drawRate)} draw rate, +
        {ODDS_CONFIG.whiteAdvantage} Elo for White, exact over all remaining results. Shaded band = 25–100% trust in the gap. Updated after every
        game. Not a betting line.
      </p>
      <p className="sr-only">Games played so far: {playedCount}.</p>
    </div>
  );
}
