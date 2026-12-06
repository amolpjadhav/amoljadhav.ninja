'use client';

import { useMemo, useRef, useState } from 'react';
import WidgetShell, { WidgetButton, WidgetSlider } from '@/components/tutorial/WidgetShell';
import { primesUpTo, primePi, gaussGuess, liIntegral, psiTrue, psiApprox } from '@/lib/riemann/math';

// Four widgets for the Riemann article. All math comes from
// lib/riemann/math (sieve, numeric Li, exact psi, explicit formula over
// Odlyzko's gammas). Sounds are off by default and only start on a
// user click; animations are single transitions, reduced-motion safe.

const PRIMES_1M = primesUpTo(1_000_000);
const PRIMES_100 = primesUpTo(100);

/* ---------------- A: Prime sieve ---------------- */

const SIEVE_STEPS = [2, 3, 5, 7];

export function PrimeSieve() {
  const [step, setStep] = useState(0); // how many of 2,3,5,7 have been applied
  const crossed = useMemo(() => {
    const dead = new Set<number>();
    for (let s = 0; s < step; s++) {
      const p = SIEVE_STEPS[s];
      for (let m = p * p; m <= 100; m += p) dead.add(m);
    }
    return dead;
  }, [step]);
  const done = step >= SIEVE_STEPS.length;

  return (
    <WidgetShell
      title="Cross out the non-primes (the sieve)"
      caption="You just did a 2,000-year-old algorithm — the Sieve of Eratosthenes, from ancient Greece. What glows is prime."
    >
      <div className="grid grid-cols-10 gap-1" role="img" aria-label={`Numbers 1 to 100 sieve, step ${step} of 4`}>
        {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
          const isDead = crossed.has(n) || n === 1;
          const isPrime = !isDead && step > 0;
          return (
            <span
              key={n}
              className={`flex items-center justify-center h-8 rounded font-mono text-xs transition-opacity duration-300 ${
                n === 1
                  ? 'bg-white/[0.03] text-white/25'
                  : isDead
                    ? 'bg-white/[0.03] text-white/25 line-through'
                    : isPrime
                      ? 'bg-[#e5c07b] text-black font-bold'
                      : 'bg-white/[0.07] text-white/75'
              }`}
            >
              {n}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        {!done ? (
          <WidgetButton primary onClick={() => setStep((s) => Math.min(SIEVE_STEPS.length, s + 1))} label={step === 0 ? 'Start crossing out' : `Cross out multiples of ${SIEVE_STEPS[step]}`}>
            {step === 0 ? 'Start: cross out multiples of 2' : `Now ${SIEVE_STEPS[step]} (next prime standing)`}
          </WidgetButton>
        ) : (
          <WidgetButton onClick={() => setStep(0)} label="Run the sieve again">Run it again</WidgetButton>
        )}
        <span className="font-mono text-sm text-white/70" aria-live="polite">
          {done ? '25 primes glow. Every other number was built from smaller bricks.' : step === 0 ? 'Tap to start. 1 is special — it is not prime (next section says why).' : `Multiples of ${SIEVE_STEPS.slice(0, step).join(', ')} crossed out.`}
        </span>
      </div>
    </WidgetShell>
  );
}

/* ---------------- B: Prime staircase ---------------- */

export function PrimeStaircase() {
  const [logN, setLogN] = useState(4); // 10^4
  const N = Math.round(Math.pow(10, logN));
  const { piPath, gaussPath, liPath, maxY } = useMemo(() => {
    const pts: [number, number][] = [];
    const g: [number, number][] = [];
    const l: [number, number][] = [];
    const samples = 60;
    for (let i = 0; i <= samples; i++) {
      const x = 10 + (N - 10) * (i / samples);
      pts.push([x, primePi(PRIMES_1M, Math.floor(x))]);
      g.push([x, gaussGuess(x)]);
      l.push([x, liIntegral(x)]);
    }
    return { piPath: pts, gaussPath: g, liPath: l, maxY: Math.max(...pts.map((p) => p[1]), ...l.map((p) => p[1])) * 1.08 };
  }, [N]);

  const W = 560, H = 220, L = 46, R = 552, T = 12, B = 188;
  const sx = (x: number) => L + ((x - 10) / (N - 10)) * (R - L);
  const sy = (y: number) => B - (y / maxY) * (B - T);
  const path = (pts: [number, number][], steppy = false) =>
    pts.map((p, i) => {
      if (i === 0) return `M${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`;
      if (steppy) return `L${sx(p[0]).toFixed(1)},${sy(pts[i - 1][1]).toFixed(1)} L${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`;
      return `L${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`;
    }).join(' ');

  const pi = primePi(PRIMES_1M, N);
  const li = Math.round(liIntegral(N));

  return (
    <WidgetShell
      title="The prime staircase vs the smooth guess"
      caption="The staircase is the true count. The smooth curves are guesses — close, but always a little off. How far off, exactly? That little gap is the mystery this article is about."
    >
      <WidgetSlider label="Count primes up to N" value={logN} display={N.toLocaleString()} min={1} max={6} step={0.01} onChange={setLogN} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mt-2" role="img" aria-label={`Prime staircase to ${N}, with Gauss guesses`}>
        <line x1={L} x2={R} y1={B} y2={B} stroke="rgba(255,255,255,0.25)" />
        <path d={path(liPath)} fill="none" stroke="#5b9bf5" strokeWidth={2} />
        <path d={path(gaussPath)} fill="none" stroke="#9ec49a" strokeWidth={2} strokeDasharray="5 3" />
        <path d={path(piPath, true)} fill="none" stroke="#e5c07b" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={R} y={T + 4} textAnchor="end" fontSize={11} fill="#e5c07b" fontFamily="monospace">staircase π(N)</text>
        <text x={R} y={T + 20} textAnchor="end" fontSize={11} fill="#5b9bf5" fontFamily="monospace">Li(N)</text>
        <text x={R} y={T + 36} textAnchor="end" fontSize={11} fill="#9ec49a" fontFamily="monospace">N / ln N</text>
      </svg>
      <p className="font-mono text-sm text-white/80" aria-live="polite">
        At N = {N.toLocaleString()}: true count <strong className="text-white/95">{pi.toLocaleString()}</strong> · Li guess{' '}
        {li.toLocaleString()} (off by {Math.abs(li - pi).toLocaleString()}) · N/ln N guess {Math.round(gaussGuess(N)).toLocaleString()}
      </p>
    </WidgetShell>
  );
}

/* ---------------- C: Build the primes from music ---------------- */

const ZERO_STEPS = [0, 1, 10, 50, 100];

export function BuildPrimesMusic() {
  const [zeros, setZeros] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const { truePts, approxPts, maxY } = useMemo(() => {
    const tp: [number, number][] = [];
    const ap: [number, number][] = [];
    for (let x = 2; x <= 100; x += 0.5) {
      tp.push([x, psiTrue(PRIMES_100, x)]);
      ap.push([x, psiApprox(x, zeros)]);
    }
    return { truePts: tp, approxPts: ap, maxY: 105 };
  }, [zeros]);

  const W = 560, H = 230, L = 40, R = 552, T = 12, B = 196;
  const sx = (x: number) => L + ((x - 2) / 98) * (R - L);
  const sy = (y: number) => B - (Math.max(-8, Math.min(maxY, y)) / maxY) * (B - T);
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');

  const playNotes = () => {
    if (!soundOn) return;
    try {
      audioRef.current ??= new AudioContext();
      const ctx = audioRef.current;
      const count = Math.min(zeros, 12);
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const gamma = [14.13, 21.02, 25.01, 30.42, 32.93, 37.58, 40.91, 43.32, 48.0, 49.77, 52.97, 56.44][i];
        osc.frequency.value = 160 + gamma * 9;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.34);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.16);
        osc.stop(ctx.currentTime + i * 0.16 + 0.36);
      }
    } catch { /* sound is optional garnish */ }
  };

  return (
    <WidgetShell
      title="Build the primes from music"
      caption="Each note is one of Riemann's hidden notes (grown-ups call them zeros). One note makes a wavy guess; a hundred notes trace the staircase almost exactly. The notes are real published numbers (Odlyzko's table)."
    >
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="How many notes (zeros) to add">
        <span className="text-xs font-mono text-white/55 mr-1">Notes:</span>
        {ZERO_STEPS.map((z) => (
          <button
            key={z}
            onClick={() => { setZeros(z); }}
            aria-pressed={zeros === z}
            className={`text-xs font-mono px-3 py-1.5 rounded-full border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
              zeros === z ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold' : 'text-white/60 border-white/15 hover:border-white/35'
            }`}
          >
            {z === 0 ? 'smooth only' : z}
          </button>
        ))}
        <label className="inline-flex items-center gap-2 text-xs font-mono text-white/60 ml-3 cursor-pointer">
          <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} className="accent-[#e5c07b]" />
          hear the notes
        </label>
        {soundOn && zeros > 0 && (
          <WidgetButton onClick={playNotes} label="Play the first notes as sound">▶ Play notes</WidgetButton>
        )}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mt-3" role="img" aria-label={`Prime staircase built from ${zeros} notes versus the true staircase`}>
        <line x1={L} x2={R} y1={sy(0)} y2={sy(0)} stroke="rgba(255,255,255,0.2)" />
        <path d={path(truePts)} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2} strokeLinejoin="round" />
        <path d={path(approxPts)} fill="none" stroke="#e5c07b" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={R} y={T + 4} textAnchor="end" fontSize={11} fill="#e5c07b" fontFamily="monospace">built from {zeros} note{zeros === 1 ? '' : 's'}</text>
        <text x={R} y={T + 20} textAnchor="end" fontSize={11} fill="rgba(255,255,255,0.5)" fontFamily="monospace">true staircase</text>
      </svg>
      <p className="text-sm text-white/65" aria-live="polite">
        {zeros === 0 && 'Just the smooth song with no notes: close, but featureless.'}
        {zeros === 1 && 'One note and the wiggles start — the staircase shape is hiding in it.'}
        {zeros === 10 && 'Ten notes: the big steps are in the right places.'}
        {zeros === 50 && 'Fifty notes: small steps appear. The song is becoming the staircase.'}
        {zeros === 100 && 'A hundred notes, and the built curve hugs the true staircase. With all infinitely many, it would be exact.'}
      </p>
    </WidgetShell>
  );
}

/* ---------------- D: What if one note were off the line? ---------------- */

export function OffTheLine() {
  const [off, setOff] = useState(0.5); // slider 0.5 .. 0.95 (pretend)
  const { onPts, offPts } = useMemo(() => {
    const on: [number, number][] = [];
    const offP: [number, number][] = [];
    for (let x = 2; x <= 100; x += 0.5) {
      on.push([x, psiApprox(x, 50)]);
      offP.push([x, psiApprox(x, 50, { movedIndex: 0, movedRe: off, exaggerate: 3 })]);
    }
    return { onPts: on, offPts: offP };
  }, [off ]);

  const W = 560, H = 210, L = 40, R = 552, T = 12, B = 178;
  const sx = (x: number) => L + ((x - 2) / 98) * (R - L);
  const sy = (y: number) => B - (Math.max(-14, Math.min(110, y)) / 110) * (B - T);
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');

  // Line diagram geometry: real part 0..1 maps to 80..300 px.
  const lineX = 190;
  const dotX = 80 + off * 220;

  return (
    <WidgetShell
      title="What if one note were off the line? (pretend)"
      caption="This is an illustration, not real math: one note is dragged sideways and its wave is exaggerated so you can see the effect. In reality, a single off-line zero would force its mirror twin too — and the prime staircase would wobble far more than the tidy one we actually count."
    >
      <div className="flex flex-wrap items-center gap-6">
        <svg viewBox="0 0 340 90" className="w-[300px] max-w-full h-auto" role="img" aria-label="Notes on a vertical line; one note dragged off it">
          <line x1={lineX} x2={lineX} y1={8} y2={82} stroke="#9ec49a" strokeWidth={2.5} />
          {[18, 36, 54, 72].map((y) => (
            <circle key={y} cx={lineX} cy={y} r={4.5} fill="#9ec49a" />
          ))}
          <circle cx={dotX} cy={45} r={7} fill="#e5484d" stroke="#fff" strokeWidth={1.5} />
          <text x={lineX} y={88} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.5)" fontFamily="monospace">the line (1/2)</text>
          <text x={dotX} y={30} textAnchor="middle" fontSize={10} fill="#e5484d" fontFamily="monospace">dragged note</text>
        </svg>
        <div className="flex-1 min-w-[220px]">
          <WidgetSlider
            label="Drag the red note off the line"
            value={off}
            display={off.toFixed(2)}
            min={0.5}
            max={0.95}
            step={0.01}
            onChange={setOff}
          />
          <p className="text-xs text-white/50 mt-1">
            {off < 0.56 ? 'On the line: the guess stays tidy.' : off < 0.75 ? 'Off the line, its wave grows teeth…' : 'Far off: the staircase wobbles hard. This is why the line matters.'}
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto mt-3" role="img" aria-label="Staircase guess with one note off the line (pretend)">
        <path d={path(onPts)} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
        <path d={path(offPts)} fill="none" stroke="#e5484d" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={R} y={T + 4} textAnchor="end" fontSize={11} fill="#e5484d" fontFamily="monospace">one note off (pretend)</text>
        <text x={R} y={T + 20} textAnchor="end" fontSize={11} fill="rgba(255,255,255,0.5)" fontFamily="monospace">all notes on</text>
      </svg>
    </WidgetShell>
  );
}
