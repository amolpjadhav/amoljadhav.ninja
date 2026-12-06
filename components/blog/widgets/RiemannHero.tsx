'use client';

import { useState } from 'react';

// Hero banner for the Riemann article: two columns on desktop (text
// left, critical-strip diagram right), stacked on mobile. Rendered by
// the article template directly under the title/meta — not inside the
// article body — so it is the first thing a reader sees.

const DOTS_Y = [26, 48, 70, 92, 114, 136, 158, 180, 202, 224];

export default function RiemannHero() {
  const [showExact, setShowExact] = useState(false);
  const yearsUnsolved = new Date().getFullYear() - 1859;

  return (
    <section
      aria-label="The Riemann Hypothesis at a glance"
      className="relative overflow-hidden rounded-[20px] border border-white/10 bg-[#141518] px-5 py-5 md:p-6 mb-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,111,181,0.12) 0%, rgba(255,111,181,0) 70%)' }}
      />

      <div className="relative grid gap-5 lg:grid-cols-[58%_42%]">
        <div>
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

          <h2 className="mt-3.5 font-sans text-[28px] md:text-[34px] font-extrabold leading-tight text-white/95">
            Do prime numbers follow a secret pattern?
          </h2>
          <p className="mt-2.5 text-[16.5px] leading-relaxed text-white/70 max-w-[60ch]">
            In 1859, Bernhard Riemann guessed that the hidden &ldquo;notes&rdquo; behind the primes all sit on one straight
            line. Nobody has proved it — and whoever does wins a million dollars.
          </p>

          <div className="grid gap-3 grid-cols-3 mt-5">
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-3.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">$1M</div>
              <div className="text-[11px] text-white/50 mt-1.5">Clay Millennium Prize</div>
            </div>
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-3.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">{yearsUnsolved} years</div>
              <div className="text-[11px] text-white/50 mt-1.5">still unsolved</div>
            </div>
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-3.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">12+ trillion ✓</div>
              <div className="text-[11px] text-white/50 mt-1.5">notes checked, all on the line</div>
            </div>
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

        <figure className="flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 300 260"
            className="w-full max-w-[280px] h-[200px] lg:h-[215px]"
            role="img"
            aria-label="The critical strip: notes could be anywhere between 0 and 1, but every one found sits exactly on the middle line, one half"
          >
            {/* shaded strip 0..1 */}
            <rect x={70} y={18} width={150} height={216} fill="rgba(255,255,255,0.055)" />
            <line x1={70} x2={70} y1={18} y2={234} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            <line x1={220} x2={220} y1={18} y2={234} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            {/* Riemann's line at 1/2 */}
            <line x1={145} x2={145} y1={18} y2={234} stroke="#9ec49a" strokeWidth={2.5} />
            {/* notes on the line */}
            {DOTS_Y.map((y, i) => (
              <circle
                key={y}
                cx={145}
                cy={y}
                r={4.2}
                fill="#FF6FB5"
                className="motion-safe:animate-pulse"
                style={{ animationDelay: `${i * 0.22}s`, animationDuration: '2.8s' }}
              />
            ))}
            {/* one faded note off the line */}
            <circle cx={182} cy={103} r={5} fill="none" stroke="#e5484d" strokeWidth={1.6} opacity={0.75} />
            <text x={190} y={99} fontSize={13} fill="#e5484d" fontFamily="monospace">?</text>
            <text x={196} y={118} fontSize={9.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace">one off would</text>
            <text x={196} y={130} fontSize={9.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace">break the pattern</text>
            {/* axis labels */}
            <text x={70} y={12} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,0.55)" fontFamily="monospace">0</text>
            <text x={145} y={12} textAnchor="middle" fontSize={12} fill="#9ec49a" fontFamily="monospace">½</text>
            <text x={220} y={12} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,0.55)" fontFamily="monospace">1</text>
            <text x={145} y={252} textAnchor="middle" fontSize={10.5} fill="#9ec49a" fontFamily="monospace">Riemann&rsquo;s line ↑</text>
          </svg>
          <figcaption className="text-xs text-white/45 text-center leading-relaxed max-w-[300px]">
            Notes could be anywhere in the strip — every one found so far sits exactly in the middle.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
