'use client';

import { useMemo, useState } from 'react';
import WidgetShell, { WidgetSlider } from '@/components/tutorial/WidgetShell';
import { SIM_TARGETS, simulate, type SimTarget } from '@/lib/quantum/simulate';

// "When does the lock break?" Readers set the three levers — how fast
// physical qubits double, how fast error-corrected (logical) qubits
// double, and how fast better math shrinks the requirement — and watch
// the two growing lines hunt the two requirement lines on a log chart.

const W = 560;
const H = 250;
const LEFT = 52;
const RIGHT = 548;
const TOP = 14;
const BOTTOM = 214;
const MIN_LOG = 0.8;
const MAX_LOG = 7.2;
const X_START = 2027;
const X_END = 2075;

const sx = (year: number) => LEFT + ((year - X_START) / (X_END - X_START)) * (RIGHT - LEFT);
const sy = (v: number) => BOTTOM - ((Math.log10(Math.max(1, v)) - MIN_LOG) / (MAX_LOG - MIN_LOG)) * (BOTTOM - TOP);

function fmtYear(y: number | null): string {
  if (y === null) return 'not this century (on these settings)';
  const whole = Math.floor(y);
  return `${whole}`;
}

export default function QuantumBreakSimulator() {
  const [targetId, setTargetId] = useState<SimTarget['id']>('ecc');
  const [physMonths, setPhysMonths] = useState(18);
  const [logMonths, setLogMonths] = useState(18);
  const [dropPct, setDropPct] = useState(5);

  const target = SIM_TARGETS.find((t) => t.id === targetId) ?? SIM_TARGETS[0];
  const { points, breakYear } = useMemo(
    () => simulate({ target, physicalDoublingMonths: physMonths, logicalDoublingMonths: logMonths, requirementDropPctPerYear: dropPct }),
    [target, physMonths, logMonths, dropPct]
  );

  const line = (pick: (p: (typeof points)[number]) => number) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.year).toFixed(1)},${sy(pick(p)).toFixed(1)}`).join(' ');

  const yearsAway = breakYear === null ? null : Math.max(0, Math.round(breakYear - 2026.95));

  return (
    <WidgetShell
      title="When does the lock break? Run the future yourself"
      caption="Starting point (Dec 2026): 2,310 physical qubits, 8 error-corrected. The lock falls when both growing lines cross both requirement lines. Every setting here is a scenario, not a forecast — move the levers and watch how much the answer moves."
    >
      <div className="flex flex-wrap gap-1.5 mb-4" role="group" aria-label="Lock to attack">
        {SIM_TARGETS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTargetId(t.id)}
            aria-pressed={targetId === t.id}
            className={`text-xs font-mono px-3 py-1.5 rounded-full border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
              targetId === t.id ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold' : 'text-white/60 border-white/15 hover:border-white/35'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="text-center mb-3" aria-live="polite">
        <p className="font-mono text-3xl md:text-4xl font-bold text-[#e5a13c]">{fmtYear(breakYear)}</p>
        <p className="text-sm text-white/60 mt-1">
          {breakYear === null
            ? 'On these settings the lines never meet — the lock holds.'
            : `${target.label} could fall around ${fmtYear(breakYear)} — roughly ${yearsAway} years from now, on your settings.`}
        </p>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Simulation chart: physical and logical qubits growing toward the ${target.label} requirements; break year ${fmtYear(breakYear)}`}>
        {[1, 2, 3, 4, 5, 6, 7].map((e) => (
          <g key={e}>
            <line x1={LEFT} x2={RIGHT} y1={sy(10 ** e)} y2={sy(10 ** e)} stroke="rgba(255,255,255,0.08)" />
            <text x={LEFT - 6} y={sy(10 ** e) + 4} textAnchor="end" fontSize={10} fill="rgba(255,255,255,0.4)" fontFamily="monospace">
              {e >= 6 ? `${10 ** (e - 6)}M` : e >= 3 ? `${10 ** (e - 3)}K` : `${10 ** e}`}
            </text>
          </g>
        ))}
        {[2030, 2040, 2050, 2060, 2070].map((y) => (
          <text key={y} x={sx(y)} y={BOTTOM + 18} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.4)" fontFamily="monospace">{y}</text>
        ))}
        <path d={line((p) => p.requiredPhysical)} fill="none" stroke="#e5a13c" strokeWidth={2} strokeDasharray="6 4" />
        <line x1={LEFT} x2={RIGHT} y1={sy(target.requiredLogical)} y2={sy(target.requiredLogical)} stroke="#5b9bf5" strokeWidth={1.5} strokeDasharray="2 4" />
        <path d={line((p) => p.physical)} fill="none" stroke="#9ec49a" strokeWidth={2.5} strokeLinejoin="round" />
        <path d={line((p) => p.logical)} fill="none" stroke="#5b9bf5" strokeWidth={2.5} strokeLinejoin="round" />
        {breakYear !== null && breakYear <= X_END && (
          <g>
            <line x1={sx(breakYear)} x2={sx(breakYear)} y1={TOP} y2={BOTTOM} stroke="#e5484d" strokeWidth={2} />
            <circle cx={sx(breakYear)} cy={sy(target.requiredLogical)} r={5} fill="#e5484d" />
            <text x={sx(breakYear)} y={TOP + 4} textAnchor="middle" fontSize={11} fill="#e5484d" fontFamily="monospace" fontWeight={700}>
              breaks ~{fmtYear(breakYear)}
            </text>
          </g>
        )}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/55"><span className="inline-block w-4 h-0.5 bg-[#9ec49a]" aria-hidden /> physical qubits</span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/55"><span className="inline-block w-4 h-0.5 bg-[#5b9bf5]" aria-hidden /> error-corrected qubits</span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/55"><span className="inline-block w-4 border-t-2 border-dashed border-[#e5a13c]" aria-hidden /> needed (shrinks with better math)</span>
      </div>

      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3 mt-4">
        <WidgetSlider label="Physical qubits double every" value={physMonths} display={`${physMonths} mo`} min={6} max={36} onChange={setPhysMonths} />
        <WidgetSlider label="Error-corrected double every" value={logMonths} display={`${logMonths} mo`} min={6} max={36} onChange={setLogMonths} />
        <WidgetSlider label="Better math shrinks the need by" value={dropPct} display={`${dropPct}%/yr`} min={0} max={15} onChange={setDropPct} />
      </div>
    </WidgetShell>
  );
}
