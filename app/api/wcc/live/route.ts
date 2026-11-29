import { NextResponse } from 'next/server';
import { currentLiveState } from '@/lib/chess/live';

// GET /api/wcc/live — current position from the TWIC live PGN, proxied
// server-side (the feed has no CORS headers for browsers) and cached 30s.
// Always 200 with a status field so clients can fall back silently:
//   { status: 'live', ... }  a game is in progress
//   { status: 'idle', ... }  feed reachable, nothing in progress
//   { status: 'unavailable' } feed unreachable or unparsable

const FEED = 'https://theweekinchess.com/assets/files/livepgn/wchlive.pgn';

export async function GET() {
  try {
    const res = await fetch(FEED, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const state = currentLiveState(await res.text());
    if (!state) return NextResponse.json({ status: 'unavailable' }, { headers: { 'Cache-Control': 'public, max-age=30' } });
    return NextResponse.json(
      {
        status: state.inProgress ? 'live' : 'idle',
        round: state.game.round,
        white: state.game.white,
        black: state.game.black,
        result: state.game.result,
        eco: state.game.eco,
        opening: state.game.opening,
        moves: state.game.moves,
        fen: state.fen,
        moveNumber: state.moveNumber,
        sideToMove: state.sideToMove,
        lastMove: state.lastMove,
        material: state.material,
        fetchedAt: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { headers: { 'Cache-Control': 'public, max-age=30' } });
  }
}
