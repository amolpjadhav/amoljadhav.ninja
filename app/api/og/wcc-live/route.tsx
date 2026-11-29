import { parseLiveShareParams } from '@/lib/chess/live-share';
import { buildWccLiveOgImage } from './card';

// GET /api/og/wcc-live?live=5&fen=…&cp=8&mv=32&lm=Bh6&w=…&b=…
// Snapshot card for a shared live position (see lib/chess/live-share).
// Invalid snapshots fall back to a starting-position card for game 1
// rather than an error image: a mistyped share link still previews.
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function name(raw: string | null, fallback: string): string {
  const clean = (raw ?? '').replace(/[^A-Za-z ,.'-]/g, '').trim().slice(0, 40);
  return clean || fallback;
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const snapshot =
    parseLiveShareParams((k) => sp.get(k)) ??
    { gameNo: 1, fen: START_FEN, cp: 0, mate: null, halfMoves: 0, lastMove: '' };
  const white = name(sp.get('w'), 'White');
  const black = name(sp.get('b'), 'Black');
  return buildWccLiveOgImage(snapshot, white, black);
}
