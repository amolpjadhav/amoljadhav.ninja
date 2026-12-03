'use client';

import WidgetShell from '@/components/tutorial/WidgetShell';

// Log-scale chart: physical qubits needed to break today's encryption
// (published estimates, falling) vs the biggest machine that exists.
// Log scale because the honest story is orders of magnitude.

const W = 560;
const H = 240;
const LEFT = 52;
const RIGHT = 540;
const TOP = 18;
const BOTTOM = 205;
const MIN_LOG = 3; // 1,000
const MAX_LOG = 7.4; // ~25M

const sx = (i: number, n: number) => LEFT + (i / (n - 1)) * (RIGHT - LEFT);
const sy = (v: number) => BOTTOM - ((Math.log10(v) - MIN_LOG) / (MAX_LOG - MIN_LOG)) * (BOTTOM - TOP);

const NEEDED = [
  { label: '2019\nRSA-2048', value: 20_000_000 },
  { label: '2025\nRSA-2048', value: 1_000_000 },
  { label: '2026\nECC-256 (Bitcoin)', value: 500_000 },
];
const TODAY = 2310;

function fmt(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(v >= 10_000 ? 0 : 1)}K`;
  return String(v);
}

export default function QuantumGapChart() {
  return (
    <WidgetShell
      title="The gap, on a log scale"
      caption="Each grid step is 10x. The requirement fell ~40x in seven years (better math); the biggest machine is still ~200–400x short of it. "
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Physical qubits needed (20 million in 2019, under 1 million in 2025, under 500 thousand in 2026) versus biggest machine today at 2,310, on a log scale">
        {[3, 4, 5, 6, 7].map((e) => (
          <g key={e}>
            <line x1={LEFT} x2={RIGHT} y1={sy(10 ** e)} y2={sy(10 ** e)} stroke="rgba(255,255,255,0.09)" />
            <text x={LEFT - 6} y={sy(10 ** e) + 4} textAnchor="end" fontSize={10} fill="rgba(255,255,255,0.4)" fontFamily="monospace">
              {fmt(10 ** e)}
            </text>
          </g>
        ))}
        {/* needed line */}
        <path
          d={NEEDED.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(i, NEEDED.length + 1).toFixed(1)},${sy(p.value).toFixed(1)}`).join(' ')}
          fill="none" stroke="#e5a13c" strokeWidth={2.5} strokeLinejoin="round" strokeDasharray="5 3"
        />
        {NEEDED.map((p, i) => (
          <g key={p.label}>
            <circle cx={sx(i, NEEDED.length + 1)} cy={sy(p.value)} r={5} fill="#e5a13c" />
            <text x={sx(i, NEEDED.length + 1)} y={sy(p.value) - 12} textAnchor="middle" fontSize={12} fill="#f5f2ea" fontFamily="monospace" fontWeight={700}>
              {fmt(p.value)}
            </text>
            {p.label.split('\n').map((line, j) => (
              <text key={line} x={sx(i, NEEDED.length + 1)} y={BOTTOM + 16 + j * 12} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.45)" fontFamily="monospace">
                {line}
              </text>
            ))}
          </g>
        ))}
        {/* today */}
        <line x1={LEFT} x2={RIGHT} y1={sy(TODAY)} y2={sy(TODAY)} stroke="#9ec49a" strokeWidth={2} />
        <circle cx={sx(3, NEEDED.length + 1)} cy={sy(TODAY)} r={5} fill="#9ec49a" />
        <text x={RIGHT} y={sy(TODAY) - 10} textAnchor="end" fontSize={12} fill="#9ec49a" fontFamily="monospace" fontWeight={700}>
          {fmt(TODAY)} today
        </text>
        <text x={sx(3, NEEDED.length + 1)} y={BOTTOM + 16} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.45)" fontFamily="monospace">
          today
        </text>
        <text x={LEFT + 64} y={TOP - 4} fontSize={10} fill="#e5a13c" fontFamily="monospace">NEEDED (published estimates)</text>
      </svg>
    </WidgetShell>
  );
}
