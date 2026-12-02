'use client';

import { useEffect, useState } from 'react';
import PythonCode from './PythonCode';

// Scripted 7-step trace of run_agent() on one task. Each step highlights
// the code lines that are executing, chess-replay style (prev / play /
// next), so readers see the loop turn instead of just reading about it.

interface TraceStep {
  label: string;
  detail: string;
  lines: number[];
}

const TASK = 'Is NVDA up more than 5% this week, and why?';

const STEPS: TraceStep[] = [
  { label: 'Task arrives', detail: `"${TASK}" becomes the user message. Nothing has run yet.`, lines: [0, 1, 2, 3, 4, 5] },
  { label: 'Model thinks', detail: 'First loop turn: the model reads the task and decides it needs a price before it can answer.', lines: [6, 7] },
  { label: 'Tool call: get_stock_price', detail: 'The model emits get_stock_price(ticker="NVDA"). Your code — not the model — runs it.', lines: [12, 13, 14] },
  { label: 'Result comes back', detail: '"NVDA $212.40, +6.2% this week" is appended as a tool message, capped at 4,000 characters.', lines: [17, 18] },
  { label: 'Model thinks again', detail: 'Second turn: price alone doesn\'t answer "why", so the model asks for news next.', lines: [6, 7] },
  { label: 'Tool call: get_news', detail: 'get_news(ticker="NVDA") runs; headlines about a data-center order come back as another tool message.', lines: [12, 13, 14, 17, 18] },
  { label: 'Final answer', detail: 'No tool calls this turn, so the loop returns the text: "Yes — up 6.2%, driven by..." Two tool calls, three model turns, done.', lines: [9, 10] },
];

export default function AgentLoopStepper() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= STEPS.length - 1) return;
    const t = setTimeout(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 2200);
    return () => clearTimeout(t);
  }, [playing, step]);

  const current = STEPS[step];
  const atEnd = step >= STEPS.length - 1;

  return (
    <div className="mt-5 rounded-xl bg-black/30 border border-white/[0.08] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e5c07b]">
          Watch the loop turn · step {step + 1} of {STEPS.length}
        </p>
        <div className="flex gap-1.5">
          <button
            onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}
            disabled={step === 0}
            aria-label="Previous step"
            className="px-3 py-1.5 rounded-md bg-white/[0.06] text-white/80 border border-white/10 disabled:opacity-25 hover:bg-white/[0.12] text-sm"
          >
            ←
          </button>
          <button
            onClick={() => { if (atEnd) setStep(0); setPlaying((p) => !p); }}
            aria-label={playing && !atEnd ? 'Pause trace' : 'Play trace'}
            className="px-3.5 py-1.5 rounded-md bg-[#e5c07b] text-black font-bold hover:brightness-110 text-sm"
          >
            {playing && !atEnd ? '❚❚' : '▶'}
          </button>
          <button
            onClick={() => { setPlaying(false); setStep((s) => Math.min(STEPS.length - 1, s + 1)); }}
            disabled={atEnd}
            aria-label="Next step"
            className="px-3 py-1.5 rounded-md bg-white/[0.06] text-white/80 border border-white/10 disabled:opacity-25 hover:bg-white/[0.12] text-sm"
          >
            →
          </button>
        </div>
      </div>

      <PythonCode highlighted={current.lines} />

      <div className="mt-3 min-h-[64px]" aria-live="polite">
        <p className="font-mono text-sm text-white/90">
          <span className="text-[#e5c07b] font-semibold">{current.label}.</span> {current.detail}
        </p>
      </div>

      <div className="flex gap-1 mt-1" role="tablist" aria-label="Trace steps">
        {STEPS.map((s, i) => (
          <button
            key={s.label}
            role="tab"
            aria-selected={i === step}
            aria-label={`Step ${i + 1}: ${s.label}`}
            onClick={() => { setPlaying(false); setStep(i); }}
            className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-[#e5c07b]' : 'bg-white/15 hover:bg-white/30'}`}
          />
        ))}
      </div>
    </div>
  );
}
