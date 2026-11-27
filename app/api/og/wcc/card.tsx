import { ImageResponse } from 'next/og';
import { Chess } from 'chess.js';
import { WCC, WCC_GAMES, gameByNumber, matchScore, resultLabel, runningScoreAfter } from '@/lib/chess/wcc2026';

// Share card for the World Championship 2026 article (X / social previews).
// Score, game strip and next-game line all derive from lib/chess/wcc2026,
// so re-publishing after a game refreshes the card with no image edit.
// Layout budget (1200x630): content ends ~510px — the bottom ~110px stays
// empty because X overlays its caption there. ASCII scores only (1.5, not
// the fraction glyph): the OG renderer ships no font that guarantees it.

const W = 1200;
const H = 630;
const BG = '#141518';
const PANEL = '#1d1e22';
const INK = '#f5f2ea';
const MUTED = '#9aa0a3';
const GOLD = '#e5c07b';
const LIGHT_SQ = '#eeeed2';
const DARK_SQ = '#769656';

function decimal(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}

function MiniBoard() {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    const cells = [];
    for (let c = 0; c < 8; c++) {
      cells.push(
        <div key={`${r}-${c}`} style={{ width: 26, height: 26, background: (r + c) % 2 === 1 ? DARK_SQ : LIGHT_SQ }} />,
      );
    }
    rows.push(
      <div key={r} style={{ display: 'flex' }}>
        {cells}
      </div>,
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: 214, height: 214, borderRadius: 10, overflow: 'hidden', border: '3px solid #3a3a3a' }}>
      {rows}
    </div>
  );
}

const PIECE_LETTER: Record<string, string> = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: 'P' };

/** Final position of a game as an 8x8 board with letter pieces in circles. */
function FinalBoard({ moves }: { moves: string[] }) {
  const chess = new Chess();
  for (const san of moves) chess.move(san);
  const board = chess.board();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: 246, height: 246, borderRadius: 10, overflow: 'hidden', border: '3px solid #3a3a3a' }}>
      {board.map((row, r) => (
        <div key={r} style={{ display: 'flex' }}>
          {row.map((cell, c) => (
            <div
              key={c}
              style={{
                width: 30,
                height: 30,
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
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    fontSize: 13,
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

function fullName(short: 'Gukesh' | 'Sindarov'): string {
  return short === 'Gukesh' ? WCC.champion.name : WCC.challenger.name;
}

/** Per-game share card: result, opening, running score and final position. */
export function buildWccGameOgImage(gameNo: number): ImageResponse | null {
  const game = gameByNumber(gameNo);
  if (!game || !game.result) return null;
  const running = runningScoreAfter(game.n);
  const fullMoves = Math.ceil(game.moves.length / 2);
  const headline = game.result === '1/2-1/2' ? 'DRAW' : `${(game.result === '1-0' ? game.white : game.black).toUpperCase()} WINS`;

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', background: BG, padding: '48px 56px', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: 3, color: GOLD }}>GAME {game.n} - WORLD CHESS CHAMPIONSHIP 2026</div>
          <div style={{ display: 'flex', fontSize: 20, color: MUTED }}>{game.date.toUpperCase()} - GENEVA</div>
        </div>

        <div style={{ display: 'flex', marginTop: 38, gap: 44 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', fontSize: 36, color: INK, fontWeight: 700 }}>
              {fullName(game.white)} <span style={{ color: MUTED, fontWeight: 400, marginLeft: 12 }}>(White)</span>
            </div>
            <div style={{ display: 'flex', fontSize: 36, color: INK, fontWeight: 700, marginTop: 8 }}>
              {fullName(game.black)} <span style={{ color: MUTED, fontWeight: 400, marginLeft: 12 }}>(Black)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginTop: 28 }}>
              <div style={{ display: 'flex', fontSize: 84, fontWeight: 700, color: GOLD }}>{headline}</div>
              <div style={{ display: 'flex', fontSize: 40, color: INK, marginLeft: 24 }}>{game.result}</div>
            </div>

            <div style={{ display: 'flex', fontSize: 21, color: MUTED, marginTop: 20 }}>
              {game.eco} - {game.opening} - {fullMoves} moves
            </div>
            <div style={{ display: 'flex', fontSize: 21, color: MUTED, marginTop: 8 }}>
              Match score after Game {game.n}: Gukesh {decimal(running.gukesh)} - {decimal(running.sindarov)} Sindarov
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <FinalBoard moves={game.moves} />
            <div style={{ display: 'flex', fontSize: 18, color: MUTED, marginTop: 12 }}>FINAL POSITION - {resultLabel(game).toUpperCase()}</div>
          </div>
        </div>

        <div style={{ display: 'flex', marginTop: 30, fontSize: 21, color: INK }}>
          Replay every move: www.amoljadhav.ai/blog/world-championship-2026?game={game.n}
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { 'Cache-Control': 'public, max-age=86400' },
    },
  );
}

export function buildWccOgImage(): ImageResponse {
  const score = matchScore();
  const played = WCC_GAMES.filter((g) => g.result !== null);
  const next = WCC_GAMES.find((g) => g.result === null);
  const decisive = played.filter((g) => g.result !== '1/2-1/2').length;

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', background: BG, padding: '48px 56px', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: 3, color: GOLD }}>FIDE WORLD CHESS CHAMPIONSHIP 2026</div>
          <div style={{ display: 'flex', fontSize: 20, color: MUTED }}>GENEVA</div>
        </div>

        <div style={{ display: 'flex', marginTop: 36, gap: 44 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 34, color: INK, fontWeight: 700 }}>Gukesh Dommaraju</div>
              <div style={{ display: 'flex', fontSize: 20, color: MUTED, marginTop: 4 }}>Champion - India - {WCC.champion.elo}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginTop: 22, marginBottom: 22 }}>
              <div style={{ display: 'flex', fontSize: 96, fontWeight: 700, color: GOLD }}>{decimal(score.gukesh)}</div>
              <div style={{ display: 'flex', fontSize: 64, color: '#565a5e', margin: '0 22px' }}>-</div>
              <div style={{ display: 'flex', fontSize: 96, fontWeight: 700, color: GOLD }}>{decimal(score.sindarov)}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 34, color: INK, fontWeight: 700 }}>Javokhir Sindarov</div>
              <div style={{ display: 'flex', fontSize: 20, color: MUTED, marginTop: 4 }}>Challenger - Uzbekistan - {WCC.challenger.elo}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <MiniBoard />
            <div style={{ display: 'flex', fontSize: 18, color: MUTED, marginTop: 12 }}>
              {played.length > 0 ? `AFTER GAME ${played.length}` : 'STARTS 24 NOV'}
            </div>
          </div>
        </div>

        {/* Game strip */}
        <div style={{ display: 'flex', marginTop: 34, gap: 6 }}>
          {WCC_GAMES.map((g) => (
            <div
              key={g.n}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: 68,
                padding: '8px 0',
                borderRadius: 8,
                background: g.result ? PANEL : 'transparent',
                border: g.result ? '1px solid #33353a' : '1px dashed #33353a',
              }}
            >
              <div style={{ display: 'flex', fontSize: 15, color: MUTED }}>G{g.n}</div>
              <div style={{ display: 'flex', fontSize: 19, color: g.result ? INK : '#55585c', fontWeight: 700 }}>
                {g.result === '1/2-1/2' ? 'DRAW' : g.result === null ? '--' : g.result}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', marginTop: 26, fontSize: 21, color: MUTED }}>
          <div style={{ display: 'flex' }}>
            {played.length} played - {played.length - decisive} draws - {decisive} decisive - first to 7.5
            {next ? ` - Next: Game ${next.n}, ${next.date}, ${next.white} White` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 10, fontSize: 21, color: INK }}>
          <div style={{ display: 'flex' }}>Every game, move by move - www.amoljadhav.ai/blog/world-championship-2026</div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { 'Cache-Control': 'public, max-age=3600' },
    },
  );
}
