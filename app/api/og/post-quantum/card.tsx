import { ImageResponse } from 'next/og';

// OG card for the post-quantum article, mirroring its hero banner:
// two lock cards (RSA-2048, ECC-256) plus the two progress bars.
// Content ends ~500px; the bottom stays empty for X's caption overlay.

const W = 1200;
const H = 630;
const BG = '#141518';
const INK = '#f5f2ea';
const MUTED = '#9aa0a3';
const GOLD = '#e5c07b';
const GREEN = '#9ec49a';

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
  { label: 'Physical qubits', have: '2,310', need: '~500,000', pct: '0.5%', frac: 0.59 }, // log-scale fill, as in the article
  { label: 'Error-corrected qubits', have: '8', need: '~1,200', pct: '0.7%', frac: 0.27 },
];

function LockCard(l: (typeof LOCKS)[number]) {
  const rows: [string, string][] = [
    ['Used for:', l.usedFor],
    ['Puzzle:', l.puzzle],
    ['Normal computers:', l.normal],
    ['Quantum needs:', l.quantum],
    ['Breaking it gets you:', l.getsYou],
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '18px 20px' }}>
      <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, color: INK, fontFamily: 'monospace' }}>{l.name}</div>
      {rows.map(([k, v]) => (
        <div key={k} style={{ display: 'flex', flexDirection: 'column', marginTop: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: INK }}>{k}</span>
          <span style={{ fontSize: 17, color: MUTED, lineHeight: 1.35 }}>{v}</span>
        </div>
      ))}
    </div>
  );
}

export function buildPostQuantumOgImage() {
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', background: BG, padding: '44px 52px', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', fontSize: 21, letterSpacing: 3, color: GOLD, fontWeight: 700 }}>
          {'WHAT IT WOULD TAKE TO BREAK TODAY\u2019S INTERNET LOCKS'}
        </div>

        <div style={{ display: 'flex', gap: 20, marginTop: 26 }}>
          {LockCard(LOCKS[0])}
          {LockCard(LOCKS[1])}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 24 }}>
          <div style={{ display: 'flex', fontSize: 16, letterSpacing: 2, color: MUTED }}>HOW FAR ALONG ARE WE?</div>
          {BARS.map((b) => (
            <div key={b.label} style={{ display: 'flex', flexDirection: 'column', marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                <span style={{ color: INK }}>{b.label}</span>
                <span style={{ color: INK }}>
                  {b.have} of {b.need} <span style={{ color: '#e5a13c', fontWeight: 700, marginLeft: 6 }}>({b.pct})</span>
                </span>
              </div>
              <div style={{ display: 'flex', height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', marginTop: 5, overflow: 'hidden' }}>
                <div style={{ display: 'flex', width: `${b.frac * 100}%`, height: '100%', background: GREEN }} />
              </div>
            </div>
          ))}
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
