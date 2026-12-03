'use client';

import { useState } from 'react';

// Hero banner for the post-quantum article: what it would take to break
// today's internet locks, and how far along we are. Plain words in the
// cards; monospace only for numbers and labels. The progress bars offer
// a log-scale view because at 0.5% a linear fill is invisible.

const LOCKS = [
  {
    name: 'RSA-2048',
    usedFor: 'Older HTTPS, signatures',
    puzzle: 'Find the 2 hidden primes inside a 617-digit number',
    normal: '~630,000 years with a billion processors',
    quantum: '~1,400 error-corrected qubits (Gidney, 2025)',
    getsYou: 'Read recorded traffic, forge signatures',
  },
  {
    name: 'ECC-256',
    usedFor: 'Most HTTPS, Bitcoin',
    puzzle: 'Find the secret multiplier on a curve',
    normal: '~700x the age of the universe',
    quantum: '~1,200 error-corrected qubits (Google, 2026)',
    getsYou: 'Read recorded HTTPS, spend coins from exposed Bitcoin addresses',
  },
];

const BARS = [
  { label: 'Physical qubits', have: 2310, need: 500_000, pct: '0.5%', def: 'Raw hardware units — noisy, forgetful, plentiful.' },
  { label: 'Error-corrected qubits', have: 8, need: 1200, pct: '0.7%', def: 'Reliable ones, built from many physical qubits checking each other.' },
];

export default function QuantumBanner() {
  const [logScale, setLogScale] = useState(true);

  const fillPct = (have: number, need: number) => {
    if (!logScale) return Math.max(0.4, (have / need) * 100);
    const lo = 0;
    const hi = Math.log10(need);
    return Math.max(1.5, ((Math.log10(have) - lo) / (hi - lo)) * 100);
  };

  return (
    <section aria-label="What it would take to break today's internet locks" className="mb-10 rounded-xl border border-[#e5c07b]/35 bg-[#141518] px-5 py-5">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#e5c07b]">
        What it would take to break today&rsquo;s internet locks
      </p>
      <p className="mt-2 text-sm leading-relaxed text-white/60">
        A normal computer thinks with light switches: on or off. A quantum computer thinks with spinning coins — a bit of
        heads <em>and</em> a bit of tails at the same time, until you look. One coin falls over almost at once, so the machine
        groups thousands together to keep checking each other. Those coins are <strong className="text-white/85">qubits</strong>.
      </p>

      <div className="grid gap-4 md:grid-cols-2 mt-4">
        {LOCKS.map((l) => (
          <div key={l.name} className="rounded-lg bg-black/30 border border-white/[0.07] p-4">
            <p className="font-mono text-base font-bold text-white/95">{l.name}</p>
            <dl className="mt-2.5 space-y-2 text-sm leading-relaxed font-sans">
              <div><dt className="inline font-mono text-[13px] font-semibold text-white/85">Used for: </dt><dd className="inline text-white/65">{l.usedFor}</dd></div>
              <div><dt className="inline font-mono text-[13px] font-semibold text-white/85">Puzzle: </dt><dd className="inline text-white/65">{l.puzzle}</dd></div>
              <div><dt className="inline font-mono text-[13px] font-semibold text-white/85">Normal computers: </dt><dd className="inline text-white/65">{l.normal}</dd></div>
              <div><dt className="inline font-mono text-[13px] font-semibold text-white/85">Quantum needs: </dt><dd className="inline text-white/65">{l.quantum}</dd></div>
              <div><dt className="inline font-mono text-[13px] font-semibold text-white/85">Breaking it gets you: </dt><dd className="inline text-white/65">{l.getsYou}</dd></div>
            </dl>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">How far along are we?</p>
          <div className="flex gap-1" role="group" aria-label="Progress bar scale">
            {(['Linear', 'Log scale'] as const).map((s) => {
              const active = (s === 'Log scale') === logScale;
              return (
                <button
                  key={s}
                  onClick={() => setLogScale(s === 'Log scale')}
                  aria-pressed={active}
                  className={`text-[10px] font-mono px-2 py-1 rounded border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                    active ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold' : 'text-white/50 border-white/15 hover:border-white/35'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-3.5 mt-3">
          {BARS.map((b) => (
            <div key={b.label}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-white/80">{b.label}</span>
                <span className="font-mono text-white/90">
                  {b.have.toLocaleString()} of ~{b.need.toLocaleString()} <span className="text-[#e5a13c] font-bold">({b.pct})</span>
                </span>
              </div>
              <div className="h-3.5 rounded bg-white/[0.06] border border-white/12 overflow-hidden mt-1" role="img" aria-label={`${b.label}: ${b.have} of about ${b.need}, ${b.pct}`}>
                <div className="h-full bg-[#9ec49a] transition-all duration-300" style={{ width: `${fillPct(b.have, b.need)}%` }} />
              </div>
              <p className="text-xs text-white/40 mt-1">{b.def}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-md border border-dashed border-white/20 px-3 py-2 text-[13px] text-white/60">
          If machines doubled every 1–2 years: ~8–18 years. A scenario, not a forecast.
        </p>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-white/70">
        <span className="font-semibold text-white/90">Or: find a shortcut in the math.</span> No new machine needed. This week
        an AI found one for the <em>new</em> locks, but only at key sizes nobody uses.{' '}
        <a href="#what-post-quantum-era-means-and-what-happened-this-week" className="text-[#e5c07b] underline underline-offset-2">
          What happened this week →
        </a>
      </p>

      <p className="text-sm text-white/55 mt-3 leading-relaxed">
        The new locks (ML-KEM) are built to survive even that machine: ~10<sup>29</sup> years for a normal computer, still out of reach
        for a quantum one.
      </p>
    </section>
  );
}
