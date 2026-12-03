import { buildPostQuantumOgImage } from './card';

// GET /api/og/post-quantum — banner-mirror OG card for
// /blog/post-quantum-era-explained (two lock cards + progress bars).
export async function GET() {
  return buildPostQuantumOgImage();
}
