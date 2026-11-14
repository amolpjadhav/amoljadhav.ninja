import { ImageResponse } from 'next/og';

// TFT guide hub card.

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ACCENT = '#BF5AF2';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1c1d20',
          fontFamily: 'monospace',
          padding: 60,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            border: '2px solid rgba(255,255,255,0.15)',
            borderLeft: `6px solid ${ACCENT}`,
            borderRadius: 16,
            padding: '48px 64px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              fontWeight: 700,
              color: ACCENT,
              letterSpacing: 2,
            }}
          >
            TFT SET 18 CHAMPION GUIDE
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 60,
              fontWeight: 700,
              color: '#f5f5f5',
              lineHeight: 1.2,
            }}
          >
            Tanks, Fighters, Casters &amp; Carries
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 30,
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            All 73 champions · live Patch 18.6 item stats · search included
          </div>
        </div>
      </div>
    ),
    size
  );
}
