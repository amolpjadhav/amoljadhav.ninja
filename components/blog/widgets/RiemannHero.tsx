'use client';

import { useState } from 'react';

// Hero banner for the Riemann article: the question, three stats, and a
// line of glowing notes (zeros on the critical line). Rendered from the
// draft's data-widget="riemann-hero" so preview and published page match.

const DOTS = 12;

export default function RiemannHero() {
  const [showExact, setShowExact] = useState(false);
  const yearsUnsolved = new Date().getFullYear() - 1859;

  return (
    <section
      aria-label="The Riemann Hypothesis at a glance"
      className="relative overflow-hidden rounded-[20px] border border-white/10 bg-[#141518] px-5 py-8 md:p-8 mb-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,111,181,0.12) 0%, rgba(255,111,181,0) 70%)' }}
      />

      <div className="relative">
        <div className="flex flex-wrap gap-1.5">
          {['Unsolved since 1859', '$1,000,000 prize'].map((chip) => (
            <span
              key={chip}
              className="font-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full border border-[#FF6FB5]/40 text-[#FF6FB5]"
            >
              {chip}
            </span>
          ))}
        </div>

        <h2 className="mt-4 font-sans text-[28px] md:text-4xl font-extrabold leading-tight text-white/95">
          Do prime numbers follow a secret pattern?
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed text-white/70 max-w-[60ch]">
          In 1859, Bernhard Riemann guessed that the hidden &ldquo;notes&rdquo; behind the primes all sit on one straight
          line. Nobody has proved it — and whoever does wins a million dollars.
        </p>

        <div className="grid gap-3 sm:grid-cols-3 mt-6">
          <div className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3.5 text-center">
            <div className="font-mono text-xl font-bold text-white/95">$1M</div>
            <div className="text-[11px] text-white/50 mt-0.5">Clay Millennium Prize</div>
          </div>
          <div className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3.5 text-center">
            <div className="font-mono text-xl font-bold text-white/95">{yearsUnsolved} years</div>
            <div className="text-[11px] text-white/50 mt-0.5">still unsolved</div>
          </div>
          <div className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3.5 text-center">
            <div className="font-mono text-xl font-bold text-white/95">12+ trillion ✓</div>
            <div className="text-[11px] text-white/50 mt-0.5">notes checked, all on the line</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <svg viewBox="0 0 60 190" className="h-[170px] w-auto" role="img" aria-label="Twelve notes (zeros) sitting on one vertical line">
            <line x1={30} x2={30} y1={6} y2={184} stroke="#9ec49a" strokeWidth={2.5} />
            {Array.from({ length: DOTS }, (_, i) => (
              <circle
                key={i}
                cx={30}
                cy={14 + i * 14.5}
                r={4}
                fill="#FF6FB5"
                className="motion-safe:animate-pulse"
                style={{ animationDelay: `${i * 0.22}s`, animationDuration: '2.8s' }}
              />
            ))}
          </svg>
          <p className="text-xs text-white/45 mt-1.5">Every note found so far sits on the line.</p>
        </div>

        <div className="mt-5">
          <button
            onClick={() => setShowExact((s) => !s)}
            aria-expanded={showExact}
            className="font-mono text-sm text-[#FF6FB5] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6FB5]"
          >
            The exact statement {showExact ? '▴' : '▾'}
          </button>
          {showExact && (
            <div className="mt-2.5 rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3" aria-live="polite">
              <p className="text-[15px] text-white/80 leading-relaxed">
                Every non-trivial zero of the Riemann zeta function has real part ½.
              </p>
              <a href="#grown-up-corner" className="inline-block mt-1.5 font-mono text-xs text-[#FF6FB5] underline underline-offset-2">
                Grown-up corner ↓
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
