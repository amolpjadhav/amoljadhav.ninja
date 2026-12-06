import { ImageResponse } from 'next/og';

// OG card for the Riemann article, generated from its hero banner:
// headline, $1M chip, and the line of notes (zeros on the critical line).
// Content ends ~500px; the bottom stays empty for X's caption overlay.

const W = 1200;
const H = 630;
const BG = '#141518';
const INK = '#f5f2ea';
const MUTED = '#9aa0a3';
const PINK = '#FF6FB5';
const GREEN = '#9ec49a';

export function buildRiemannOgImage() {
  const yearsUnsolved = new Date().getFullYear() - 1859;
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', background: BG, padding: '52px 60px', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            {['UNSOLVED SINCE 1859', '$1,000,000 PRIZE'].map((chip) => (
              <span key={chip} style={{ display: 'flex', fontSize: 17, letterSpacing: 2, color: PINK, border: `1.5px solid rgba(255,111,181,0.45)`, borderRadius: 999, padding: '7px 16px' }}>
                {chip}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', fontSize: 62, fontWeight: 800, color: INK, lineHeight: 1.12, marginTop: 30, maxWidth: 760 }}>
            Do prime numbers follow a secret pattern?
          </div>
          <div style={{ display: 'flex', fontSize: 23, color: MUTED, lineHeight: 1.45, marginTop: 18, maxWidth: 720 }}>
            In 1859, Bernhard Riemann guessed that the hidden notes behind the primes all sit on one straight line.
            Nobody has proved it — and whoever does wins a million dollars.
          </div>

          <div style={{ display: 'flex', fontSize: 21, color: INK, marginTop: 30 }}>
            <span style={{ color: PINK, fontWeight: 700 }}>$1M prize</span>
            <span style={{ color: MUTED, marginLeft: 8, marginRight: 8 }}>· {yearsUnsolved} years unsolved ·</span>
            <span style={{ color: PINK, fontWeight: 700 }}>12+ trillion checked, all on the line</span>
          </div>
          <div style={{ display: 'flex', fontSize: 19, color: MUTED, marginTop: 26 }}>
            The Riemann Hypothesis, explained · amoljadhav.ai
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 150, marginLeft: 30 }}>
          <svg width="70" height="400" viewBox="0 0 60 400">
            <line x1={30} x2={30} y1={6} y2={394} stroke={GREEN} strokeWidth={3} />
            {Array.from({ length: 12 }, (_, i) => (
              <circle key={i} cx={30} cy={22 + i * 31} r={7} fill={PINK} />
            ))}
          </svg>
          <div style={{ display: 'flex', fontSize: 15, color: MUTED, textAlign: 'center', marginTop: 10, lineHeight: 1.4 }}>
            every note on the line
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { 'Cache-Control': 'public, max-age=86400' },
    }
  );
}
