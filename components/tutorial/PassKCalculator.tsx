'use client';

import { useMemo, useState } from 'react';

// pass@k vs pass^k calculator for Module 10.
//   pass@k = 1 - (1-p)^k   (at least one of k attempts succeeds)
//   pass^k = p^k           (all k attempts succeed)
// Same p, opposite stories: breadth vs reliability.

const W = 560;
const H = 190;
const LEFT = 8;
const RIGHT = 552;
const TOP = 10;
const BOTTOM = 160;

export default function PassKCalculator() {
  const [pPct, setPPct] = useState(90);
  const [k, setK] = useState(5);
  const p = pPct / 100;

  const passAt = (kk: number) => 1 - Math.pow(1 - p, kk);
  const passPow = (kk: number) => Math.pow(p, kk);

  const { atPath, powPath } = useMemo(() => {
    const sx = (kk: number) => LEFT + ((kk - 1) / 9) * (RIGHT - LEFT);
    const sy = (v: number) => BOTTOM - v * (BOTTOM - TOP);
    const mk = (fn: (kk: number) => number) =>
      Array.from({ length: 10 }, (_, i) => `${i === 0 ? 'M' : 'L'}${sx(i + 1).toFixed(1)},${sy(fn(i + 1)).toFixed(1)}`).join(' ');
    return { atPath: mk(passAt), powPath: mk(passPow) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);

  const fmt = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="mt-5 rounded-xl bg-black/30 border border-white/[0.08] p-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e5c07b] mb-3">
        Try it: pass@k vs pass^k
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="flex justify-between text-xs font-mono text-white/60">
            <span>Success per attempt (p)</span>
            <span className="text-white/90 font-bold">{pPct}%</span>
          </span>
          <input
            type="range" min={50} max={99} value={pPct}
            onChange={(e) => setPPct(Number(e.target.value))}
            aria-label="Success probability per attempt, percent"
            className="w-full mt-1.5 accent-[#e5c07b]"
          />
        </label>
        <label className="block">
          <span className="flex justify-between text-xs font-mono text-white/60">
            <span>Attempts (k)</span>
            <span className="text-white/90 font-bold">{k}</span>
          </span>
          <input
            type="range" min={1} max={10} value={k}
            onChange={(e) => setK(Number(e.target.value))}
            aria-label="Number of attempts"
            className="w-full mt-1.5 accent-[#e5c07b]"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-1 mt-3 font-mono text-sm">
        <p className="text-white/85">
          <span className="text-[#9ec49a] font-bold">pass@{k} = {fmt(passAt(k))}</span>
          <span className="text-white/45"> · at least one success</span>
        </p>
        <p className="text-white/85">
          <span className="text-[#e5a13c] font-bold">pass^{k} = {fmt(passPow(k))}</span>
          <span className="text-white/45"> · every attempt succeeds</span>
        </p>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mt-2" role="img" aria-label={`pass@k and pass^k curves for p equals ${pPct} percent, k 1 to 10`}>
        <line x1={LEFT} x2={RIGHT} y1={BOTTOM} y2={BOTTOM} stroke="rgba(255,255,255,0.25)" />
        <line x1={LEFT} x2={RIGHT} y1={TOP + (BOTTOM - TOP) / 2} y2={TOP + (BOTTOM - TOP) / 2} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
        <path d={atPath} fill="none" stroke="#9ec49a" strokeWidth={2.5} strokeLinejoin="round" />
        <path d={powPath} fill="none" stroke="#e5a13c" strokeWidth={2.5} strokeLinejoin="round" />
        {Array.from({ length: 10 }, (_, i) => {
          const x = LEFT + (i / 9) * (RIGHT - LEFT);
          return (
            <g key={i}>
              <circle cx={x} cy={BOTTOM - passAt(i + 1) * (BOTTOM - TOP)} r={i + 1 === k ? 5 : 3} fill="#9ec49a" />
              <circle cx={x} cy={BOTTOM - passPow(i + 1) * (BOTTOM - TOP)} r={i + 1 === k ? 5 : 3} fill="#e5a13c" />
              <text x={x} y={BOTTOM + 18} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,0.45)" fontFamily="monospace">{i + 1}</text>
            </g>
          );
        })}
      </svg>
      <p className="text-[11px] text-white/50 mt-1">
        At p = 90%, five attempts give you a ~100% chance of one success — and only a 59% chance of five in a row. The first number sells demos; the second runs production.
      </p>
    </div>
  );
}
