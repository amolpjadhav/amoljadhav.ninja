import { NextResponse } from 'next/server';
import { parseScoreboard } from '@/lib/football/nfl';

// GET /api/football/nfl — current NFL week scoreboard from ESPN, proxied
// server-side and cached 30s. Always 200 with a status field so the banner
// can fall back silently:
//   { status: 'ok', weekLabel, games, fetchedAt }
//   { status: 'unavailable' } feed unreachable or unparsable

const FEED = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard';

export async function GET() {
  try {
    const res = await fetch(FEED, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const scoreboard = parseScoreboard(await res.json());
    if (scoreboard.games.length === 0) {
      return NextResponse.json(
        { status: 'unavailable' },
        { headers: { 'Cache-Control': 'public, max-age=30' } },
      );
    }
    return NextResponse.json(
      {
        status: 'ok',
        weekLabel: scoreboard.weekLabel,
        seasonLabel: scoreboard.seasonLabel,
        games: scoreboard.games,
        fetchedAt: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  } catch {
    return NextResponse.json(
      { status: 'unavailable' },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  }
}
