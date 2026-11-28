import { buildSaOgImage } from './card';

// GET /api/og/situational-awareness — Mona Lisa quote card for the
// Situational Awareness Q3 letter article (see ./card).
export async function GET() {
  return buildSaOgImage();
}
