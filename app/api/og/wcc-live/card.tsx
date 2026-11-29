import { ImageResponse } from 'next/og';
import { Chess } from 'chess.js';
import type { LiveSnapshot } from '@/lib/chess/live-share';
import { evalWinShare } from '@/lib/chess/eval';
import { WCC } from '@/lib/chess/wcc2026';

// Snapshot share card for a live WCC position: the board as it stood when
// the reader hit Share, with the Stockfish eval at that moment. Same
// palette as the match/per-game cards in app/api/og/wcc/card.tsx.
// Content ends ~500px; the bottom stays empty for X's caption overlay.

const W = 1200;
const H = 630;
const BG = '#141518';
const INK = '#f5f2ea';
const MUTED = '#9aa0a3';
const GOLD = '#e5c07b';
const LIGHT_SQ = '#eeeed2';
const DARK_SQ = '#769656';

const PIECE_LETTER: Record<string, string> = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: 'P' };

/** Position from a FEN as an 8x8 board with letter pieces in circles. */
function FenBoard({ fen }: { fen: string }) {
  const board = new Chess(fen).board();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: 288, height: 288, borderRadius: 10, overflow: 'hidden', border: '3px solid #3a3a3a' }}>
      {board.map((row, r) => (
        <div key={r} style={{ display: 'flex' }}>
          {row.map((cell, c) => (
            <div
              key={c}
              style={{
                width: 36,
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: (r + c) % 2 === 1 ? DARK_SQ : LIGHT_SQ,
              }}
            >
              {cell && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 27,
                    height: 27,
                    borderRadius: 14,
                    fontSize: 16,
                    fontWeight: 700,
                    background: cell.color === 'w' ? '#f8f8f4' : '#191a1c',
                    color: cell.color === 'w' ? '#191a1c' : '#f8f8f4',
                    border: cell.color === 'w' ? '1px solid #191a1c' : '1px solid #f8f8f4',
                  }}
                >
                  {PIECE_LETTER[cell.type]}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function buildWccLiveOgImage(s: LiveSnapshot, white: string, black: string) {
  const pawns = s.mate !== null ? (s.mate > 0 ? 6 : -6) : (s.cp ?? 0) / 100;
  const evalText = s.mate !== null ? (s.mate > 0 ? `#${s.mate}` : `-#${-s.mate}`) : `${pawns >= 0 ? '+' : ''}${pawns.toFixed(2)}`;
  const whitePct = Math.round(evalWinShare(pawns) * 100);
  const moveNo = Math.max(1, Math.ceil(s.halfMoves / 2));
  const sideToMove = s.fen.split(' ')[1] === 'b' ? 'Black' : 'White';

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', background: BG, padding: '48px 56px', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: 3, color: GOLD }}>
            ● LIVE · GAME {s.gameNo} · WORLD CHESS CHAMPIONSHIP 2026
          </div>
          <div style={{ display: 'flex', fontSize: 20, color: MUTED }}>GENEVA</div>
        </div>

        <div style={{ display: 'flex', marginTop: 38, gap: 44 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', fontSize: 34, color: INK, fontWeight: 700 }}>
              {white} <span style={{ color: MUTED, fontWeight: 400, marginLeft: 12 }}>(White)</span>
            </div>
            <div style={{ display: 'flex', fontSize: 34, color: INK, fontWeight: 700, marginTop: 8 }}>
              {black} <span style={{ color: MUTED, fontWeight: 400, marginLeft: 12 }}>(Black)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginTop: 30 }}>
              <div style={{ display: 'flex', fontSize: 76, fontWeight: 700, color: GOLD }}>{evalText}</div>
              <div style={{ display: 'flex', fontSize: 22, color: MUTED, marginLeft: 20 }}>
                eval · Stockfish (Lichess)
              </div>
            </div>

            {/* Horizontal eval bar: White share from the left. */}
            <div style={{ display: 'flex', width: 430, height: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.35)', marginTop: 18, background: '#151515' }}>
              <div style={{ display: 'flex', width: `${whitePct}%`, height: '100%', background: '#e8e6df' }} />
            </div>

            <div style={{ display: 'flex', fontSize: 22, color: MUTED, marginTop: 22 }}>
              Move {moveNo} · {sideToMove} to move{s.lastMove ? ` · last move ${s.lastMove}` : ''}
            </div>
            <div style={{ display: 'flex', fontSize: 22, color: MUTED, marginTop: 8 }}>
              Match: Gukesh (champion, {WCC.champion.elo}) vs Sindarov ({WCC.challenger.elo})
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <FenBoard fen={s.fen} />
            <div style={{ display: 'flex', fontSize: 18, color: MUTED, marginTop: 12 }}>
              POSITION WHEN SHARED
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', marginTop: 30, fontSize: 21, color: INK }}>
          Follow it live, move by move: www.amoljadhav.ai/blog/world-championship-2026#live
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { 'Cache-Control': 'public, max-age=86400' },
    }
  );
}
