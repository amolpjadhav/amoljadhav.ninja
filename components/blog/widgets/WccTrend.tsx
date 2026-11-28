'use client';

import { useMemo, useState } from 'react';
import { WCC_GAMES, cumulativeScore, titleOdds, titleOddsByGame } from '@/lib/chess/wcc2026';

// Serif headings, mono data. Gold stays on the scoreboard; the trend uses
// board green for Sindarov and warm white for Gukesh so the two lines never
// read as leader/trailer by colour alone — the legend names them.

const GUKESH_COLOR = '#e8e6df';
const SINDAROV_COLOR = '#9ec49a';
const W = 640;
const H = 230;
const PAD = { left: 38, right: 58, top: 14, bottom: 28 };

interface Pt {
  x: number;
  gukesh: number;
  sindarov: number;
}

function Chart({ points, yMax, yTicks, targetLine }: { points: Pt[]; yMax: number; yTicks: number[]; targetLine?: number }) {
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxX = Math.max(1, points.length - 1);
  const sx = (i: number) => PAD.left + (i / maxX) * innerW;
  const sy = (v: number) => PAD.top + innerH - (v / yMax) * innerH;
  const path = (key: 'gukesh' | 'sindarov') => points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(p[key]).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Trend chart">
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
          <text x={PAD.left - 6} y={sy(t) + 4} textAnchor="end" fontSize={10} fill="rgba(255,255,255,0.55)" fontFamily="monospace">
            {t}
          </text>
        </g>
      ))}
      {targetLine !== undefined && (
        <g>
          <line x1={PAD.left} x2={W - PAD.right} y1={sy(targetLine)} y2={sy(targetLine)} stroke="rgba(255,255,255,0.45)" strokeWidth={1} strokeDasharray="5 4" />
          <text x={W - PAD.right + 4} y={sy(targetLine) + 4} fontSize={10} fill="rgba(255,255,255,0.6)" fontFamily="monospace">
            7½ wins
          </text>
        </g>
      )}
      {points.map((p, i) => (
        <text key={p.x} x={sx(i)} y={H - 8} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.55)" fontFamily="monospace">
          {p.x === 0 ? 'Start' : `G${p.x}`}
        </text>
      ))}
      <path d={path('gukesh')} fill="none" stroke={GUKESH_COLOR} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={path('sindarov')} fill="none" stroke={SINDAROV_COLOR} strokeWidth={2.5} strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={sx(i)} cy={sy(p.gukesh)} r={3.5} fill={GUKESH_COLOR} />
          <circle cx={sx(i)} cy={sy(p.sindarov)} r={3.5} fill={SINDAROV_COLOR} />
        </g>
      ))}
      <text x={W - PAD.right + 6} y={sy(points[points.length - 1].gukesh) + 4} fontSize={11} fill={GUKESH_COLOR} fontFamily="monospace">
        G {points[points.length - 1].gukesh}
      </text>
      <text
        x={W - PAD.right + 6}
        y={sy(points[points.length - 1].sindarov) + (points[points.length - 1].sindarov === points[points.length - 1].gukesh ? 16 : 4)}
        fontSize={11}
        fill={SINDAROV_COLOR}
        fontFamily="monospace"
      >
        S {points[points.length - 1].sindarov}
      </text>
    </svg>
  );
}

export default function WccTrend() {
  const [tab, setTab] = useState<'odds' | 'score'>('odds');
  const odds = useMemo(() => titleOdds(), []);
  const oddsSeries = useMemo(() => titleOddsByGame(), []);
  const scoreSeries = useMemo(() => cumulativeScore(), []);
  const playedCount = WCC_GAMES.filter((g) => g.result !== null).length;

  const oddsPoints: Pt[] = oddsSeries.map((p) => ({
    x: p.afterGame,
    gukesh: Math.round(p.gukesh * 100),
    sindarov: Math.round(p.sindarov * 100),
  }));
  const scorePoints: Pt[] = scoreSeries.map((p) => ({ x: p.afterGame, gukesh: p.gukesh, sindarov: p.sindarov }));

  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-5 md:p-6 my-6 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <p className="text-xs uppercase tracking-wide text-white/60">Who is winning? · model estimate</p>
        <p className="text-xs text-white/60">Updated after Game {playedCount}</p>
      </div>
      <p className="font-serif text-white/85 text-base leading-snug mb-4">
        Title odds from here — what the model makes of the remaining {14 - playedCount} games.
      </p>

      {/* Win-probability bar */}
      <div>
        <div className="flex h-9 rounded-lg overflow-hidden border border-white/10 text-xs font-bold">
          <div className="flex items-center justify-start pl-3 h-full" style={{ width: `${odds.gukesh * 100}%`, background: GUKESH_COLOR, color: '#17181a' }}>
            {odds.gukesh >= 0.12 ? `Gukesh ${pct(odds.gukesh)}` : ''}
          </div>
          <div className="flex items-center justify-end pr-3 h-full flex-1" style={{ background: SINDAROV_COLOR, color: '#17181a' }}>
            {odds.sindarov >= 0.12 ? `Sindarov ${pct(odds.sindarov)}` : ''}
          </div>
        </div>
        <div className="flex justify-between text-[11px] text-white/65 mt-1.5">
          <span>Gukesh {pct(odds.gukesh)}</span>
          <span>Sindarov {pct(odds.sindarov)}</span>
        </div>
        <p className="text-[11px] text-white/60 leading-relaxed mt-2">
          Model: Elo-based with the 72-point rating gap shrunk halfway (match chess compresses gaps), 75% draw rate, 10,000 simulations of the
          remaining games and tiebreaks. A model estimate, not a prediction — and no betting odds.
        </p>
      </div>

      {/* Trend tabs */}
      <div className="flex gap-1.5 mt-5 mb-2">
        {(
          [
            ['odds', 'Title odds by game'],
            ['score', 'Match score by game'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            aria-pressed={tab === key}
            className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
              tab === key ? 'bg-white text-black border-white font-bold' : 'bg-white/[0.05] text-white/70 border-white/10 hover:bg-white/[0.12]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-black/30 border border-white/[0.06] rounded-lg p-2">
        {tab === 'odds' ? (
          <Chart points={oddsPoints} yMax={100} yTicks={[0, 50, 100]} />
        ) : (
          <Chart points={scorePoints} yMax={8} yTicks={[0, 2, 4, 6, 8]} targetLine={7.5} />
        )}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-[11px] text-white/65">
        <span>
          <span style={{ color: GUKESH_COLOR }}>●</span> Gukesh
        </span>
        <span>
          <span style={{ color: SINDAROV_COLOR }}>●</span> Sindarov
        </span>
        {tab === 'odds' ? (
          <span>Each draw edges Sindarov closer: fewer games left for Gukesh to overturn the rating gap.</span>
        ) : (
          <span>Level so far — the lines separate with the first decisive game. Dashed line: 7½ takes the title.</span>
        )}
      </div>
    </div>
  );
}
