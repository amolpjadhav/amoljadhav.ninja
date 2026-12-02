'use client';

import { useState } from 'react';
import WidgetShell, { WidgetSlider } from './WidgetShell';

// Context budget bar: four sliders fill a 200K-token window; cost assumes
// $5 per 1M input tokens (state your model's real price when you build).
const WINDOW_K = 200;
const PRICE_PER_M = 5;

const PARTS = [
  { key: 'system', label: 'System prompt', color: '#5b9bf5' },
  { key: 'history', label: 'Conversation history', color: '#9ec49a' },
  { key: 'docs', label: 'Retrieved documents', color: '#e5c07b' },
  { key: 'tools', label: 'Tool outputs', color: '#e5a13c' },
] as const;

type PartKey = (typeof PARTS)[number]['key'];

export default function ContextBudget() {
  const [vals, setVals] = useState<Record<PartKey, number>>({ system: 4, history: 40, docs: 60, tools: 25 });
  const total = PARTS.reduce((a, p) => a + vals[p.key], 0);
  const pct = Math.min(100, (total / WINDOW_K) * 100);
  const over = total > WINDOW_K;

  return (
    <WidgetShell
      title="Context budget: 200K is a budget, not a warehouse"
      caption={`Cost assumes $${PRICE_PER_M} per 1M input tokens, charged on every call — history and tool outputs are re-sent each turn. Quality usually sags well before the window is full.`}
    >
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {PARTS.map((p) => (
          <WidgetSlider
            key={p.key}
            label={p.label}
            value={vals[p.key]}
            display={`${vals[p.key]}K tok`}
            min={0}
            max={160}
            onChange={(v) => setVals((prev) => ({ ...prev, [p.key]: v }))}
          />
        ))}
      </div>

      <div
        className="flex h-7 rounded-md overflow-hidden border border-white/20 mt-4"
        role="img"
        aria-label={`Context window ${pct.toFixed(0)} percent full at ${total}K tokens`}
      >
        {PARTS.map((p) => (
          <div
            key={p.key}
            style={{ width: `${(vals[p.key] / WINDOW_K) * 100}%`, background: p.color }}
            className="h-full transition-all duration-200"
            title={`${p.label}: ${vals[p.key]}K`}
          />
        ))}
        <div className="flex-1 bg-white/[0.04]" />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {PARTS.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/55">
            <span className="inline-block w-2.5 h-2.5 rounded-[2px]" style={{ background: p.color }} aria-hidden />
            {p.label} {vals[p.key]}K
          </span>
        ))}
      </div>

      <p className="font-mono text-sm text-white/85 mt-3" aria-live="polite">
        {over ? (
          <span className="text-[#e5484d] font-bold">{total}K of {WINDOW_K}K — over budget: something gets truncated, usually the part you needed.</span>
        ) : (
          <>
            {total}K of {WINDOW_K}K ({pct.toFixed(0)}%) · ≈ ${((total * 1000) / 1_000_000 * PRICE_PER_M).toFixed(3)} of input per call
            {pct > 70 && <span className="text-[#e5a13c]"> · past ~70%, expect quality to sag before the limit hits</span>}
          </>
        )}
      </p>
    </WidgetShell>
  );
}
