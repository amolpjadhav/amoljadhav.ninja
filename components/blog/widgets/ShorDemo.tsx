'use client';

import { useMemo, useState } from 'react';
import WidgetShell from '@/components/tutorial/WidgetShell';
import { SHOR_DEMOS, shorDemo } from '@/lib/quantum/shor';

// "Break 15 like Shor": pick N and a starting number, watch the powers
// repeat, then split N with two gcds. Every step is computed live with
// BigInt and the check line at the bottom proves it.
export default function ShorDemo() {
  const [n, setN] = useState(15);
  const demo = SHOR_DEMOS.find((d) => d.n === n) ?? SHOR_DEMOS[0];
  const [a, setA] = useState(demo.defaultA);
  const d = useMemo(() => shorDemo(n, a), [n, a]);

  const pickN = (next: number) => {
    setN(next);
    const cfg = SHOR_DEMOS.find((x) => x.n === next) ?? SHOR_DEMOS[0];
    setA(cfg.defaultA);
  };

  const seq = [...d.powers, ...d.powers.slice(0, 2)]; // show the repeat starting

  return (
    <WidgetShell
      title={`Break ${n} like Shor`}
      caption="A quantum computer finds the repeating pattern fast, even for 617-digit numbers. Normal computers can't. (This toy uses small numbers so your browser can check every step.)"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5" role="group" aria-label="Number to break">
          <span className="text-xs font-mono text-white/55 mr-1">Break:</span>
          {SHOR_DEMOS.map((cfg) => (
            <button
              key={cfg.n}
              onClick={() => pickN(cfg.n)}
              aria-pressed={n === cfg.n}
              className={`text-xs font-mono px-2.5 py-1.5 rounded border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                n === cfg.n ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold' : 'text-white/60 border-white/15 hover:border-white/35'
              }`}
            >
              {cfg.n}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs font-mono text-white/55">
          Starting number a =
          <select
            value={a}
            onChange={(e) => setA(Number(e.target.value))}
            aria-label="Starting number a"
            className="bg-black/40 border border-white/20 rounded px-2 py-1.5 text-white/90"
          >
            {demo.choices.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-sm text-white/70 mt-4">
        Keep multiplying by {a}, and keep only the remainder after dividing by {n}:
      </p>
      <p className="font-mono text-base md:text-lg mt-2 flex flex-wrap gap-x-2 gap-y-1" aria-live="polite">
        {seq.map((v, i) => (
          <span key={i} className={i > 0 && i % d.period === 0 ? 'text-[#e5c07b] font-bold' : 'text-white/85'}>
            {v}{i < seq.length - 1 ? ',' : ' …'}
          </span>
        ))}
      </p>
      <p className="text-sm text-white/70 mt-2">
        The pattern repeats every <strong className="text-white/95">{d.period}</strong> steps. That repeat length is the clue that cracks it.
      </p>

      <div className="mt-3 rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3 font-mono text-sm leading-relaxed">
        <p className="text-white/80">
          gcd({a}^{d.period / 2} − 1, {n}) = gcd({d.halfExact} − 1, {n}) = <strong className="text-[#9ec49a]">{d.factorA}</strong>
        </p>
        <p className="text-white/80">
          gcd({a}^{d.period / 2} + 1, {n}) = gcd({d.halfExact} + 1, {n}) = <strong className="text-[#9ec49a]">{d.factorB}</strong>
        </p>
        <p className="text-[#9ec49a] font-bold mt-1.5">✓ {d.check} — so {n} = {d.factorA} × {d.factorB}. Broken.</p>
      </div>
    </WidgetShell>
  );
}
