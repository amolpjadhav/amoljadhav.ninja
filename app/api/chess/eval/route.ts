import { NextResponse } from 'next/server';
import { normalizeCloudEval } from '@/lib/chess/eval';

export const runtime = 'nodejs';

// GET /api/chess/eval?fen=... — Stockfish eval for one position, proxied
// from the Lichess cloud-eval database (the eval behind Lichess
// broadcasts; White-perspective cp, usually depth 25+ on broadcast
// positions). Always 200 with a source field, same contract as
// /api/chess/explorer: { source: 'lichess', pawns, mate, depth } or
// { source: 'none' } when Lichess has not analyzed the position, so the
// UI falls back to its quick static eval instead of inventing a number.

const FEN_RE = /^[a-zA-Z0-9/+\- ]{10,100}$/;

export async function GET(req: Request) {
  const fen = new URL(req.url).searchParams.get('fen')?.trim();
  if (!fen || !FEN_RE.test(fen)) {
    return NextResponse.json({ source: 'none' }, { status: 400 });
  }
  try {
    const res = await fetch(`https://lichess.org/api/cloud-eval?fen=${encodeURIComponent(fen)}&multiPv=1`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return NextResponse.json({ source: 'none' });
    const normalized = normalizeCloudEval(await res.json());
    if (!normalized) return NextResponse.json({ source: 'none' });
    return NextResponse.json(
      { source: 'lichess', ...normalized },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  } catch {
    return NextResponse.json({ source: 'none' });
  }
}
