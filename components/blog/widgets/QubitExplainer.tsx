'use client';

import { useEffect, useRef, useState } from 'react';
import WidgetShell, { WidgetButton } from '@/components/tutorial/WidgetShell';
import { measureCoin, spinLifetimeMs } from '@/lib/quantum/qubit';

// Bit vs qubit for a 10-year-old: a light switch (on or off, stays put)
// vs a spinning coin (a bit of heads and a bit of tails until you look).
// One coin falls over in ~2.5s; with checking friends (error correction)
// the group keeps spinning — that difference is the whole article.

type CoinState = 'still' | 'spinning' | 'fallen' | 'measured';

export default function QubitExplainer() {
  const [bit, setBit] = useState<0 | 1>(0);
  const [headsPct, setHeadsPct] = useState(50);
  const [friends, setFriends] = useState(false);
  const [coin, setCoin] = useState<CoinState>('still');
  const [result, setResult] = useState<'heads' | 'tails' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFall = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const spin = () => {
    clearFall();
    setResult(null);
    setCoin('spinning');
    timer.current = setTimeout(() => setCoin('fallen'), spinLifetimeMs(friends));
  };

  const look = () => {
    if (coin !== 'spinning') return;
    clearFall();
    setResult(measureCoin(headsPct, Math.random()));
    setCoin('measured');
  };

  useEffect(() => clearFall, []);

  // Toggling friends mid-spin re-arms the fall timer for the group.
  useEffect(() => {
    if (coin !== 'spinning') return;
    clearFall();
    timer.current = setTimeout(() => setCoin('fallen'), spinLifetimeMs(friends));
    return clearFall;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [friends]);

  const coinFace =
    coin === 'measured' ? (result === 'heads' ? 'H' : 'T') : coin === 'fallen' ? '✕' : headsPct >= 50 ? 'H' : 'T';

  return (
    <WidgetShell
      title="Bit vs qubit: switch vs spinning coin"
      caption="A normal computer thinks with light switches. A quantum computer thinks with spinning coins. Try both — then notice which one you can trust to stay put."
    >
      <style>{`@keyframes qubit-spin { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }`}</style>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-black/30 border border-white/[0.07] p-4 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wide text-white/50">Normal computer · a bit</p>
          <button
            onClick={() => setBit(bit === 0 ? 1 : 0)}
            aria-pressed={bit === 1}
            aria-label={`Light switch, currently ${bit === 1 ? 'on' : 'off'}. Click to flip it.`}
            className="mt-3 inline-flex flex-col items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]"
          >
            <span
              className={`w-14 h-24 rounded-lg border-2 flex items-start justify-center pt-1.5 transition-colors ${
                bit === 1 ? 'bg-[#e5c07b] border-[#e5c07b]' : 'bg-white/[0.06] border-white/25'
              }`}
            >
              <span className={`w-8 h-8 rounded ${bit === 1 ? 'bg-black/70' : 'bg-white/25'}`} />
            </span>
            <span className="font-mono text-lg text-white/90">{bit === 1 ? 'ON (1)' : 'OFF (0)'}</span>
          </button>
          <p className="text-xs text-white/50 mt-2 leading-relaxed">
            On or off. Nothing in between. And it stays exactly where you left it, for years.
          </p>
        </div>

        <div className="rounded-lg bg-black/30 border border-white/[0.07] p-4 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wide text-white/50">Quantum computer · a qubit</p>

          <div className="mt-3 flex items-center justify-center gap-2" aria-hidden>
            {(friends ? [0, 1, 2, 3, 4] : [0]).map((i) => (
              <span
                key={i}
                className="inline-flex w-11 h-11 rounded-full border-2 items-center justify-center font-mono font-bold text-sm"
                style={{
                  borderColor: coin === 'fallen' ? '#e5484d' : '#e5c07b',
                  color: coin === 'fallen' ? '#e5484d' : '#f5f2ea',
                  background: 'rgba(0,0,0,0.35)',
                  animation: coin === 'spinning' ? `qubit-spin ${friends ? 1.1 : 0.7}s linear infinite` : undefined,
                  animationDelay: `${i * 90}ms`,
                  opacity: friends && i > 0 ? 0.75 : 1,
                }}
              >
                {coinFace}
              </span>
            ))}
          </div>

          <p className="font-mono text-sm text-white/85 mt-2" aria-live="polite">
            {coin === 'still' && 'Not spinning yet.'}
            {coin === 'spinning' && (friends ? 'Spinning — and the friends keep checking each other…' : 'Spinning… quick, it will fall!')}
            {coin === 'fallen' && (friends ? 'It fell anyway (error correction buys time, not forever).' : 'It fell over. One coin cannot stay spinning.')}
            {coin === 'measured' && `You looked: it landed ${result}. Now it is just a normal answer.`}
          </p>

          <label className="block mt-3 text-left">
            <span className="flex justify-between text-xs font-mono text-white/55">
              <span>Mix while spinning</span>
              <span className="text-white/85">{headsPct}% heads · {100 - headsPct}% tails</span>
            </span>
            <input
              type="range" min={0} max={100} value={headsPct}
              onChange={(e) => setHeadsPct(Number(e.target.value))}
              aria-label="Heads-tails mix while spinning, percent heads"
              className="w-full mt-1 accent-[#e5c07b]"
            />
          </label>

          <div className="flex flex-wrap justify-center gap-1.5 mt-3">
            <WidgetButton primary onClick={spin} label="Spin the coin">
              {coin === 'spinning' ? 'Spin again' : 'Spin it'}
            </WidgetButton>
            <WidgetButton onClick={look} disabled={coin !== 'spinning'} label="Look at the coin (measure it)">
              Look!
            </WidgetButton>
            <button
              onClick={() => setFriends((f) => !f)}
              aria-pressed={friends}
              className={`px-3 py-1.5 rounded-md text-sm border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                friends ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold' : 'text-white/60 border-white/15 hover:border-white/35'
              }`}
            >
              Checking friends: {friends ? 'on' : 'off'}
            </button>
          </div>

          <p className="text-xs text-white/50 mt-3 leading-relaxed">
            While it spins, it is a bit of heads <em>and</em> a bit of tails at the same time. Looking forces it to pick one.
            Checking friends are extra coins that keep fixing each other — that is what “error-corrected” means on this page.
          </p>
        </div>
      </div>
    </WidgetShell>
  );
}
