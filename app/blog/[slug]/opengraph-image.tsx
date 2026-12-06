import { ImageResponse } from 'next/og';
import { supabase } from '@/lib/supabase';
import { buildWccOgImage } from '@/app/api/og/wcc/card';
import { buildSaOgImage } from '@/app/api/og/situational-awareness/card';
import { buildPostQuantumOgImage } from '@/app/api/og/post-quantum/card';
import { buildRiemannOgImage } from '@/app/api/og/riemann/card';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // The championship tracker gets its live score card (same image as
  // /api/og/wcc), so X previews show the current match score.
  if (slug === 'world-championship-2026') return buildWccOgImage();
  // The Situational Awareness Q3 letter gets its Mona Lisa quote card
  // (same image as /api/og/situational-awareness).
  if (slug === 'situational-awareness-q3-letter') return buildSaOgImage();
  // The post-quantum article gets its banner as the OG image (two lock
  // cards + progress bars), same card as /api/og/post-quantum.
  if (slug === 'post-quantum-era-explained') return buildPostQuantumOgImage();
  if (slug === 'the-riemann-hypothesis-explained-like-youre-10') return buildRiemannOgImage();
  const { data: post } = await supabase
    .from('blog_posts')
    .select('title')
    .eq('slug', slug)
    .eq('published', true)
    .single();

  const title = post?.title ?? 'Amol Jadhav';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          fontFamily: 'monospace',
          padding: 80,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            border: '2px solid rgba(245,245,245,0.85)',
            borderRadius: 16,
            padding: 64,
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 60,
              fontWeight: 700,
              color: '#f5f5f5',
              textAlign: 'center',
              lineHeight: 1.3,
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    size
  );
}
