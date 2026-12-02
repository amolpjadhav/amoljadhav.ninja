'use client';

import { useState } from 'react';
import WidgetShell, { WidgetSlider } from './WidgetShell';
import { multiAgentCost } from '@/lib/tutorial/widgets-logic';

export default function MultiAgentCost() {
  const [agents, setAgents] = useState(3);
  const [steps, setSteps] = useState(15);
  const [tokensK, setTokensK] = useState(4);
  const r = multiAgentCost({ agents, stepsPerAgent: steps, tokensPerStep: tokensK * 1000, pricePerMillion: 5 });
  const single = multiAgentCost({ agents: 1, stepsPerAgent: steps, tokensPerStep: tokensK * 1000, pricePerMillion: 5 });

  return (
    <WidgetShell
      title="The multi-agent multiplier"
      caption="Sketch math: $5 per 1M tokens, 15% coordination overhead per extra agent, and a generous 95% success chance per agent-step. Real systems do worse — which is the point."
    >
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        <WidgetSlider label="Agents" value={agents} display={String(agents)} min={1} max={8} onChange={setAgents} />
        <WidgetSlider label="Steps per agent" value={steps} display={String(steps)} min={5} max={50} step={5} onChange={setSteps} />
        <WidgetSlider label="Tokens per step" value={tokensK} display={`${tokensK}K`} min={1} max={20} onChange={setTokensK} />
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4 text-center">
        <div className="rounded-lg bg-black/30 border border-white/[0.06] px-3 py-3">
          <div className="font-mono text-lg font-bold text-white/95">{(r.totalTokens / 1000).toFixed(0)}K</div>
          <div className="text-[11px] text-white/50 mt-0.5">total tokens ({r.overheadFactor.toFixed(2)}x overhead)</div>
        </div>
        <div className="rounded-lg bg-black/30 border border-white/[0.06] px-3 py-3">
          <div className="font-mono text-lg font-bold text-white/95">${r.costUsd.toFixed(2)}</div>
          <div className="text-[11px] text-white/50 mt-0.5">per run · vs ${single.costUsd.toFixed(2)} single-agent</div>
        </div>
        <div className="rounded-lg bg-black/30 border border-white/[0.06] px-3 py-3">
          <div className={`font-mono text-lg font-bold ${r.allSucceedPct >= 50 ? 'text-white/95' : 'text-[#e5a13c]'}`}>
            {r.allSucceedPct.toFixed(0)}%
          </div>
          <div className="text-[11px] text-white/50 mt-0.5">chance every agent-step succeeds</div>
        </div>
      </div>
      <p className="text-sm text-white/65 mt-3" aria-live="polite">
        {agents === 1
          ? 'One agent: the baseline. Everything after this has to earn its keep in quality, not just spend.'
          : `Going from 1 to ${agents} agents costs ${(r.costUsd / single.costUsd).toFixed(1)}x the money, and each extra agent multiplies the places the run can quietly go wrong.`}
      </p>
    </WidgetShell>
  );
}
