'use client';

import { useState } from 'react';
import WidgetShell, { WidgetButton } from '@/components/tutorial/WidgetShell';
import { SEMIPRIME, SEMIPRIME_FACTORS, isFactorGuess } from '@/lib/quantum/factor';

// Multiply vs factor, felt in the hands: step 1 is instant, step 2 is a
// small search, step 3 is a 12-digit semiprime you will not crack —
// and RSA uses 617 digits.
export default function MultiplyVsFactor() {
  const [step1Open, setStep1Open] = useState(false);
  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [step2State, setStep2State] = useState<'idle' | 'wrong' | 'right'>('idle');
  const [guess, setGuess] = useState('');
  const [tries, setTries] = useState(0);
  const [bigState, setBigState] = useState<'idle' | 'wrong' | 'right' | 'gaveup'>('idle');

  const checkStep2 = () => {
    const a = Number(g1);
    const b = Number(g2);
    setStep2State(a * b === 91 && a > 1 && b > 1 ? 'right' : 'wrong');
  };

  const tryFactor = () => {
    const v = Number(guess.replace(/[^0-9]/g, ''));
    if (!v) return;
    setTries((t) => t + 1);
    if (isFactorGuess(v)) setBigState('right');
    else setBigState('wrong');
  };

  return (
    <WidgetShell
      title="Multiply vs factor: feel the one-way door"
      caption="Multiplying is one step. Factoring means search. RSA just makes the search 617 digits long — that is the whole lock."
    >
      <ol className="space-y-4">
        <li className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3">
          <p className="text-sm text-white/80"><strong className="text-white/95">Step 1 — multiply.</strong> What is 7 × 13?</p>
          {step1Open ? (
            <p className="font-mono text-sm text-[#9ec49a] mt-1.5" aria-live="polite">91. Instant — you did that in your head.</p>
          ) : (
            <div className="mt-2"><WidgetButton onClick={() => setStep1Open(true)} label="Show the product of 7 and 13">Answer</WidgetButton></div>
          )}
        </li>

        <li className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3">
          <p className="text-sm text-white/80"><strong className="text-white/95">Step 2 — go backward.</strong> 91 = ? × ? (both bigger than 1)</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <input value={g1} onChange={(e) => setG1(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" aria-label="First factor of 91" className="w-20 bg-black/40 border border-white/20 rounded px-2.5 py-1.5 font-mono text-sm text-white/90" placeholder="?" />
            <span className="text-white/50 font-mono">×</span>
            <input value={g2} onChange={(e) => setG2(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" aria-label="Second factor of 91" className="w-20 bg-black/40 border border-white/20 rounded px-2.5 py-1.5 font-mono text-sm text-white/90" placeholder="?" />
            <WidgetButton onClick={checkStep2} label="Check your factors for 91">Check</WidgetButton>
            {step2State === 'right' && <span className="font-mono text-sm text-[#9ec49a]" aria-live="polite">✓ 7 × 13. Took a few tries, right?</span>}
            {step2State === 'wrong' && <span className="font-mono text-sm text-[#e5a13c]" aria-live="polite">Not 91 — keep searching.</span>}
          </div>
        </li>

        <li className="rounded-lg bg-black/30 border border-white/[0.07] px-4 py-3">
          <p className="text-sm text-white/80">
            <strong className="text-white/95">Step 3 — now a real one.</strong> One factor of{' '}
            <span className="font-mono text-white/95">{SEMIPRIME.toLocaleString()}</span> (12 digits). It has exactly two.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <input value={guess} onChange={(e) => setGuess(e.target.value)} inputMode="numeric" aria-label="Your factor guess for the 12-digit number" className="w-44 bg-black/40 border border-white/20 rounded px-2.5 py-1.5 font-mono text-sm text-white/90" placeholder="your guess" />
            <WidgetButton onClick={tryFactor} label="Test my factor guess">Try it</WidgetButton>
            <WidgetButton onClick={() => setBigState('gaveup')} label="Give up and show the factors">Give up → show answer</WidgetButton>
            <span className="font-mono text-xs text-white/45">{tries} tries</span>
          </div>
          {bigState === 'wrong' && <p className="font-mono text-sm text-[#e5a13c] mt-2" aria-live="polite">Does not divide it. There are ~500,000 candidates below a million alone.</p>}
          {bigState === 'right' && <p className="font-mono text-sm text-[#9ec49a] mt-2" aria-live="polite">✓ Found one — the other is {SEMIPRIME_FACTORS.find((f) => String(f) !== guess.replace(/[^0-9]/g, ''))?.toLocaleString()}.</p>}
          {bigState === 'gaveup' && (
            <p className="font-mono text-sm text-white/75 mt-2" aria-live="polite">
              {SEMIPRIME_FACTORS[0].toLocaleString()} × {SEMIPRIME_FACTORS[1].toLocaleString()} = {SEMIPRIME.toLocaleString()}.
              A computer finds these by *checking candidates* — and RSA uses a number with 617 digits, not 12.
            </p>
          )}
          {bigState !== 'right' && bigState !== 'gaveup' && (
            <p className="text-xs text-white/40 mt-2">Hint: both factors hide just under 1,000,000 — and finding them is still a search, not a calculation.</p>
          )}
        </li>
      </ol>
    </WidgetShell>
  );
}
