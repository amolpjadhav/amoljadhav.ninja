'use client';

import { useState } from 'react';

// Hero banner for the Riemann article: two columns on desktop (text
// left, critical-strip diagram right), stacked on mobile. Rendered by
// the article template directly under the title/meta — not inside the
// article body — so it is the first thing a reader sees.

const DOTS_Y = [26, 48, 70, 92, 114, 136, 158, 180, 202, 224];

export default function RiemannHero() {
  const [showExact, setShowExact] = useState(false);
  const [offLineHot, setOffLineHot] = useState(false);
  const yearsUnsolved = new Date().getFullYear() - 1859;

  return (
    <section
      aria-label="The Riemann Hypothesis at a glance"
      className="relative overflow-hidden rounded-[20px] border border-white/10 bg-[#141518] px-5 py-4 md:p-5 mb-8"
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
          <blockquote className="mt-3 border-l-2 border-[#FF6FB5]/60 pl-4 max-w-[60ch]">
            <p className="font-serif italic text-[17px] leading-relaxed text-white/85">
              What if the random-looking prime numbers were secretly a song? Riemann found the notes, and noticed
              something strange: every one he checked sat on the same line. Is that true for all of them? That&rsquo;s
              the million-dollar question.
            </p>
          </blockquote>

          <div className="grid gap-3 grid-cols-1 min-[480px]:grid-cols-3 mt-5">
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-2.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">$1M</div>
              <div className="text-[11px] text-white/50 mt-1.5">Clay Millennium Prize</div>
            </div>
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-2.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">{yearsUnsolved} years</div>
              <div className="text-[11px] text-white/50 mt-1.5">still unsolved</div>
            </div>
            <div className="rounded-lg bg-black/30 border border-white/[0.07] px-3 py-2.5 text-center">
              <div className="font-sans text-[26px] leading-none font-bold text-white/95 [font-variant-numeric:tabular-nums]">12+ trillion ✓</div>
              <div className="text-[11px] text-white/50 mt-1.5">notes checked, all on the line</div>
            </div>
          </div>

          <div className="mt-4">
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
            viewBox="0 0 340 286"
            className="w-full max-w-[320px] h-[215px] lg:h-[235px]"
            role="img"
            aria-labelledby="strip-title strip-desc"
          >
            <title id="strip-title">What the line means</title>
            <desc id="strip-desc">
              Every note has a pitch (how high it sits) and a volume (how far left or right). On Riemann&apos;s line, every
              note plays at the same, balanced volume — so the primes spread out as evenly as possible. One note off the
              line would be turned up louder, and over time it would drown out the rest, making primes clump in strange ways.
            </desc>
            {/* shaded strip 0..1 */}
            <rect x={86} y={22} width={150} height={212} fill="rgba(255,255,255,0.055)" />
            <line x1={86} x2={86} y1={22} y2={234} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            <line x1={236} x2={236} y1={22} y2={234} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            {/* Riemann's line at 1/2 */}
            <line x1={161} x2={161} y1={22} y2={234} stroke="#9ec49a" strokeWidth={2.5} />
            {/* notes on the line */}
            {DOTS_Y.map((y, i) => (
              <circle
                key={y}
                cx={161}
                cy={y + 4}
                r={4.2}
                fill="#FF6FB5"
                className="motion-safe:animate-pulse"
                style={{ animationDelay: `${i * 0.22}s`, animationDuration: '2.8s' }}
              />
            ))}
            {/* one faded note off the line; hover/tap makes its wave grow taller */}
            <g
              onPointerEnter={() => setOffLineHot(true)}
              onPointerLeave={() => setOffLineHot(false)}
              onClick={() => setOffLineHot((v) => !v)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={198} cy={107} r={10} fill="transparent" />
              <circle cx={198} cy={107} r={5} fill="none" stroke="#e5484d" strokeWidth={1.6} opacity={0.8} />
              <text x={207} y={103} fontSize={13} fill="#e5484d" fontFamily="monospace" aria-hidden="true">?</text>
              {offLineHot && (
                <path
                  d="M186,196 q4,-26 8,0 q4,-52 8,0 q4,-26 8,0"
                  fill="none"
                  stroke="#e5484d"
                  strokeWidth={1.8}
                  transform="translate(-12,-84)"
                  aria-hidden="true"
                />
              )}
            </g>
            <text x={244} y={100} fontSize={10} fill="#e5484d" fontFamily="monospace" aria-hidden="true">
              <tspan x={244} dy={0}>Too loud —</tspan>
              <tspan x={244} dy={12}>would mess up</tspan>
              <tspan x={244} dy={12}>the primes</tspan>
            </text>
            {/* axis labels (decorative; the desc above carries the meaning) */}
            <g aria-hidden="true">
              <text x={86} y={14} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,0.55)" fontFamily="monospace">0</text>
              <text x={161} y={14} textAnchor="middle" fontSize={12} fill="#9ec49a" fontFamily="monospace">½ balanced</text>
              <text x={236} y={14} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,0.55)" fontFamily="monospace">1</text>
              <text x={58} y={252} fontSize={10.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace">← quieter</text>
              <text x={161} y={252} textAnchor="middle" fontSize={10.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace">volume</text>
              <text x={264} y={252} textAnchor="end" fontSize={10.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace">louder →</text>
              <text x={34} y={128} fontSize={10.5} fill="rgba(255,255,255,0.55)" fontFamily="monospace" transform="rotate(-90 34 128)" textAnchor="middle">pitch ↑</text>
              <text x={161} y={272} textAnchor="middle" fontSize={10.5} fill="#9ec49a" fontFamily="monospace">Riemann&rsquo;s line ↑</text>
            </g>
          </svg>
          <figcaption className="text-[16px] text-white/65 text-left leading-relaxed max-w-[340px] mt-1">
            <strong className="text-white/90">What does the line mean?</strong>{' '}Every note has a pitch (how high it sits)
            and a volume (how far left or right). On Riemann&rsquo;s line, every note plays at the same, balanced volume —
            so the primes spread out as evenly as possible. One note off the line would be turned up louder, and over time
            it would drown out the rest, making primes clump in strange ways.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
