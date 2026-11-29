// Live-position sharing for the WCC live widget: clicking Share freezes
// the position on screen into the URL (?live=5&fen=…&cp=8&mv=32&lm=Bh6),
// crawlers read a snapshot OG card (/api/og/wcc-live) from it, and humans
// land on the live widget, which by then shows the current position.
// Everything arriving back on those params is untrusted: the FEN must
// load in chess.js and every number is clamped here.

import { Chess } from 'chess.js';

export interface LiveSnapshot {
  gameNo: number; // 1..14
  fen: string;
  cp: number | null; // White-perspective centipawns, -600..600
  mate: number | null; // signed for White
  halfMoves: number; // 0..300
  lastMove: string; // SAN, sanitized
}

function clampInt(v: string | null, min: number, max: number, fallback: number): number {
  const n = v === null ? NaN : Number.parseInt(v, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeSan(v: string | null): string {
  if (!v) return '';
  return v.replace(/[^A-Za-z0-9+#=x-]/g, '').slice(0, 12);
}

export function buildLiveShareParams(s: LiveSnapshot): URLSearchParams {
  const params = new URLSearchParams({
    live: String(s.gameNo),
    fen: s.fen,
    mv: String(s.halfMoves),
    lm: sanitizeSan(s.lastMove),
  });
  if (s.mate !== null) params.set('mate', String(s.mate));
  else if (s.cp !== null) params.set('cp', String(Math.round(s.cp)));
  return params;
}

export function parseLiveShareParams(get: (key: string) => string | null): LiveSnapshot | null {
  const fen = get('fen');
  if (!fen || fen.length > 100) return null;
  try {
    new Chess(fen);
  } catch {
    return null;
  }
  const mateRaw = get('mate');
  const mate = mateRaw !== null && /^-?\d{1,2}$/.test(mateRaw) ? Number.parseInt(mateRaw, 10) : null;
  const cpRaw = get('cp');
  const cp = mate !== null ? null : cpRaw !== null ? clampInt(cpRaw, -600, 600, 0) : null;
  return {
    gameNo: clampInt(get('live'), 1, 14, 1),
    fen,
    cp,
    mate,
    halfMoves: clampInt(get('mv'), 0, 300, 0),
    lastMove: sanitizeSan(get('lm')),
  };
}
