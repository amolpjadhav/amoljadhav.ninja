import { buildRiemannOgImage } from './card';

// GET /api/og/riemann — hero-banner OG card for
// /blog/the-riemann-hypothesis-explained-like-youre-10.
export async function GET() {
  return buildRiemannOgImage();
}
