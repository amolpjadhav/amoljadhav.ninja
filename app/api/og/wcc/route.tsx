import { buildWccGameOgImage, buildWccOgImage } from './card';

// GET /api/og/wcc — live match share card for the World Championship article.
// GET /api/og/wcc?game=3 — per-game card (result, opening, final position).
// Unknown or unplayed game numbers fall back to the match card, never a 404:
// a mistyped share link should still preview the match.
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get('game');
  const gameNo = raw ? Number.parseInt(raw, 10) : NaN;
  if (Number.isInteger(gameNo)) {
    const perGame = buildWccGameOgImage(gameNo);
    if (perGame) return perGame;
  }
  return buildWccOgImage();
}
