import { ImageResponse } from 'next/og';

// Share card for the Situational Awareness Q3 letter article: the Mona
// Lisa quote as the image, so X previews carry the line, not the title.
// Layout budget (1200x630): content ends ~500px — the bottom ~110px
// stays empty because X overlays its caption there (same rule as the
// WCC card in app/api/og/wcc/card.tsx). ASCII apostrophes only: the OG
// renderer's font has no guaranteed curly-quote glyphs.

const W = 1200;
const H = 630;
const BG = '#141518';
const PANEL = '#1d1e22';
const INK = '#f5f2ea';
const MUTED = '#9aa0a3';
const GOLD = '#e5c07b';

export function buildSaOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: BG,
          padding: '56px 64px',
          fontFamily: 'monospace',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            flex: 1,
            background: PANEL,
            border: '2px solid rgba(255,255,255,0.14)',
            borderLeft: `6px solid ${GOLD}`,
            borderRadius: 16,
            padding: '48px 56px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 700,
              color: GOLD,
              letterSpacing: 3,
              marginBottom: 28,
            }}
          >
            SITUATIONAL AWARENESS · Q3 LETTER
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 52,
              fontWeight: 700,
              color: INK,
              lineHeight: 1.25,
            }}
          >
            {'"Perhaps the best \'buy and hold\' asset we can come up with is the Mona Lisa."'}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              color: MUTED,
              marginTop: 28,
            }}
          >
            — Leopold Aschenbrenner, on what survives the singularity
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 22,
            color: MUTED,
            marginTop: 24,
          }}
        >
          The AI fund that lost 65% in a quarter — and is still up 88% · amoljadhav.ai
        </div>
      </div>
    ),
    { width: W, height: H }
  );
}
