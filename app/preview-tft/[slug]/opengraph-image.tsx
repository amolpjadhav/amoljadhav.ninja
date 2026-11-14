import { ImageResponse } from 'next/og';
import { CHAMPIONS } from '../champions';

// DEV ONLY — local draft preview. Delete before publishing.

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ACCENT = '#BF5AF2';

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const champion = CHAMPIONS.find((c) => c.slug === slug);

  const name = champion?.name ?? 'TFT Set 18';
  const sub = champion
    ? `${champion.cost} gold · ${champion.role} · ${champion.traits.join(' / ')}`
    : 'Every champion, grouped by the job they do';

  let portrait: string | null = null;
  if (champion) {
    try {
      const res = await fetch(champion.portrait);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer()).toString('base64');
        portrait = `data:image/png;base64,${buf}`;
      }
    } catch {
      portrait = null;
    }
  }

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
            alignItems: 'center',
            gap: 48,
            border: '2px solid rgba(255,255,255,0.15)',
            borderLeft: `6px solid ${ACCENT}`,
            borderRadius: 16,
            padding: '48px 64px',
            width: '100%',
          }}
        >
          {portrait ? (
            <img
              src={portrait}
              alt=""
              width={220}
              height={220}
              style={{ borderRadius: 16 }}
            />
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: 28,
                fontWeight: 700,
                color: ACCENT,
                letterSpacing: 2,
              }}
            >
              TFT SET 18
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 64,
                fontWeight: 700,
                color: '#f5f5f5',
                lineHeight: 1.15,
              }}
            >
              {name}
            </div>
            <div
              style={{ display: 'flex', fontSize: 30, color: 'rgba(255,255,255,0.6)' }}
            >
              {sub}
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
