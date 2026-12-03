'use client';

import { useState } from 'react';
import WidgetShell, { WidgetSlider } from '@/components/tutorial/WidgetShell';
import { assessRisk } from '@/lib/quantum/risk';

// "Is my data at risk?" — Mosca's rule as three sliders and a timeline.
export default function QuantumRiskCalculator() {
  const [secret, setSecret] = useState(25);
  const [migration, setMigration] = useState(5);
  const [quantum, setQuantum] = useState(15);
  const r = assessRisk(secret, migration, quantum);
  const maxYear = 55;
  const color = r.verdict === 'late' ? '#e5484d' : r.verdict === 'tight' ? '#e5a13c' : '#9ec49a';

  return (
    <WidgetShell
      title="Is my data at risk? (Mosca's rule)"
      caption="Drag the sliders. Red = already late."
    >
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        <WidgetSlider label="Secret must stay safe for" value={secret} display={`${secret} y`} min={0} max={50} onChange={setSecret} />
        <WidgetSlider label="Time to switch locks" value={migration} display={`${migration} y`} min={0} max={10} onChange={setMigration} />
        <WidgetSlider label="Quantum can break it in" value={quantum} display={`${quantum} y`} min={5} max={30} onChange={setQuantum} />
      </div>

      <div className="mt-4" role="img" aria-label={`Your secrets need ${r.total} years of safety; the quantum deadline you picked is ${quantum} years`}>
        <div className="relative h-6 rounded bg-white/[0.05] border border-white/15 overflow-hidden">
          <div className="absolute inset-y-0 left-0 bg-[#5b9bf5]/70" style={{ width: `${(secret / maxYear) * 100}%` }} title={`Secret lifetime: ${secret} years`} />
          <div className="absolute inset-y-0 bg-[#e5c07b]/80" style={{ left: `${(secret / maxYear) * 100}%`, width: `${(migration / maxYear) * 100}%` }} title={`Migration: ${migration} years`} />
          <div className="absolute inset-y-0 w-0.5 bg-[#e5484d]" style={{ left: `${(quantum / maxYear) * 100}%` }} title="Quantum deadline" />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-white/40 mt-1">
          <span>today</span>
          <span className="text-[#5b9bf5]">secret lifetime {secret}y</span>
          <span className="text-[#e5c07b]">+ migration {migration}y</span>
          <span className="text-[#e5484d]">quantum at {quantum}y</span>
        </div>
      </div>

      <p className="font-mono text-sm mt-3" style={{ color }} aria-live="polite">
        {r.headline}
      </p>
    </WidgetShell>
  );
}
