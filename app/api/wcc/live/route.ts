import { NextResponse } from 'next/server';
import { clocksBySide, currentLiveState, estimateLastMoveEpochMs, parsePgnGames } from '@/lib/chess/live';

// GET /api/wcc/live — current position from the TWIC live PGN, proxied
// server-side (the feed has no CORS headers for browsers) and cached 30s.
// Clocks come from the Lichess broadcast of the same game: its PGN carries
// [%clk] after every move, and the round is discovered via
// /api/broadcast/top (slug match). Clocks attach only when the Lichess
// move list matches TWIC's exactly — otherwise they are omitted rather
// than risk showing another game's times.
// Always 200 with a status field so clients can fall back silently:
//   { status: 'live', ... }  a game is in progress
//   { status: 'idle', ... }  feed reachable, nothing in progress
//   { status: 'unavailable' } feed unreachable or unparsable

const FEED = 'https://theweekinchess.com/assets/files/livepgn/wchlive.pgn';
const TOUR_SLUG = 'fide-world-chess-championship-2026';

interface ClockInfo {
  clocks: (number | null)[];
  whiteClock: number | null;
  blackClock: number | null;
  lastMoveAt: number | null; // estimated epoch ms (start + burned clock time)
}

async function lichessClocks(gameNo: number, twicMoves: string[]): Promise<ClockInfo | null> {
  try {
    const top = await fetch('https://lichess.org/api/broadcast/top', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 60 },
    });
    if (!top.ok) return null;
    const body = (await top.json()) as {
      active?: { tour?: { slug?: string }; round?: { id?: string; slug?: string; startsAt?: number } }[];
    };
    const entry = (body.active ?? []).find(
      (b) => b.tour?.slug === TOUR_SLUG && b.round?.slug === `game-${gameNo}` && b.round?.id
    );
    if (!entry?.round?.id) return null;
    const pgnRes = await fetch(`https://lichess.org/broadcast/-/-/${entry.round.id}.pgn`, {
      next: { revalidate: 30 },
    });
    if (!pgnRes.ok) return null;
    const lichessGame = parsePgnGames(await pgnRes.text())[0];
    if (!lichessGame) return null;
    // Attach clocks only when both feeds agree move-for-move.
    if (lichessGame.moves.length !== twicMoves.length) return null;
    if (!lichessGame.moves.every((m, i) => m === twicMoves[i])) return null;
    if (!lichessGame.clocks.some((c) => c !== null)) return null;
    const { white, black } = clocksBySide(lichessGame);
    return {
      clocks: lichessGame.clocks,
      whiteClock: white,
      blackClock: black,
      lastMoveAt: estimateLastMoveEpochMs(entry.round.startsAt ?? null, lichessGame),
    };
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const res = await fetch(FEED, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const state = currentLiveState(await res.text());
    if (!state) return NextResponse.json({ status: 'unavailable' }, { headers: { 'Cache-Control': 'public, max-age=30' } });
    const gameNo = Number.parseInt((state.game.round ?? '').split('.')[0], 10);
    const clocks = Number.isInteger(gameNo) ? await lichessClocks(gameNo, state.game.moves) : null;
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
        ...(clocks
          ? {
              clocks: clocks.clocks,
              whiteClock: clocks.whiteClock,
              blackClock: clocks.blackClock,
              lastMoveAt: clocks.lastMoveAt,
              clockSource: 'lichess',
            }
          : {}),
        fetchedAt: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { headers: { 'Cache-Control': 'public, max-age=30' } });
  }
}
