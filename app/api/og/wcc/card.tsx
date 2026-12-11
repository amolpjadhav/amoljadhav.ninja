import { ImageResponse } from 'next/og';
import { Chess } from 'chess.js';
import { WCC, WCC_GAMES, formatScore, gameByNumber, matchScore, matchWinner, nextGame, resultLabel, runningScoreAfter, titleOdds } from '@/lib/chess/wcc2026';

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

// ---------------------------------------------------------------------------
// Match share card (rebuilt layout): kicker + AFTER GAME N, one-line score
// with the ½ glyph (Inter loaded for it), played-game chips + dashed next
// chip, one model hook line, and the latest game's final position as SVG.
// Content ends above y=520: the bottom 110px stays empty for X's overlay.
// ---------------------------------------------------------------------------

async function fontCss(family: string): Promise<string | null> {
  try {
    const res = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;700&display=swap`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; og-image/1.0)' },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function pickFontUrl(css: string, codepoint: number): string | null {
  const blocks = css.match(/@font-face\s*\{[^}]+\}/g) ?? [];
  for (const b of blocks) {
    const url = b.match(/url\((https:\/\/[^)]+)\)/)?.[1];
    const ranges = b.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!url) continue;
    if (!ranges) return url;
    for (const part of ranges.split(',')) {
      const m = part.trim().match(/U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?/);
      if (!m) continue;
      const lo = parseInt(m[1], 16);
      const hi = m[2] ? parseInt(m[2], 16) : lo;
      if (codepoint >= lo && codepoint <= hi) return url;
    }
  }
  return null;
}

async function loadFont(family: string, codepoint: number): Promise<ArrayBuffer | null> {
  const css = await fontCss(family);
  if (!css) return null;
  const url = pickFontUrl(css, codepoint);
  if (!url) return null;
  try {
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 700; style: 'normal' };
let fontsPromise: Promise<OgFont[]> | null = null;
function loadOgFonts(): Promise<OgFont[]> {
  fontsPromise ??= (async () => {
    const [inter400, inter700, symbols] = await Promise.all([
      loadFont('Inter', 0xbd),
      loadFont('Inter', 0xbd),
      loadFont('Noto Sans Symbols 2', 0x265a),
    ]);
    const fonts: OgFont[] = [];
    if (inter400) fonts.push({ name: 'Inter', data: inter400, weight: 400, style: 'normal' });
    if (inter700) fonts.push({ name: 'Inter', data: inter700, weight: 700, style: 'normal' });
    if (symbols) fonts.push({ name: 'Noto Sans Symbols 2', data: symbols, weight: 400, style: 'normal' });
    return fonts;
  })();
  return fontsPromise;
}

const PIECE_GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

/**
 * Latest game's final position: SVG squares with piece glyphs overlaid.
 * (SVG <text> crashes satori's stream, so glyphs are HTML text in
 * contrast circles positioned over the SVG board.)
 */
function FinalPositionSvg({ fen }: { fen: string }) {
  const SIZE = 248;
  const SQ = SIZE / 8;
  const rows = fen.split(' ')[0].split('/');
  const squares = [];
  const pieces = [];
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of rows[r] ?? '') {
      if (/\d/.test(ch)) {
        for (let i = 0; i < Number(ch); i++) {
          squares.push(<rect key={`s${r}-${c}`} x={c * SQ} y={r * SQ} width={SQ} height={SQ} fill={(r + c) % 2 === 1 ? DARK_SQ : LIGHT_SQ} />);
          c++;
        }
      } else {
        squares.push(<rect key={`s${r}-${c}`} x={c * SQ} y={r * SQ} width={SQ} height={SQ} fill={(r + c) % 2 === 1 ? DARK_SQ : LIGHT_SQ} />);
        const isWhite = ch === ch.toUpperCase();
        pieces.push(
          <div
            key={`p${r}-${c}`}
            style={{
              position: 'absolute',
              left: c * SQ + 2,
              top: r * SQ + 2,
              width: SQ - 4,
              height: SQ - 4,
              borderRadius: (SQ - 4) / 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isWhite ? '#f8f8f4' : '#191a1c',
              border: isWhite ? '1px solid #191a1c' : '1px solid #f8f8f4',
              color: isWhite ? '#191a1c' : '#f8f8f4',
              fontSize: SQ * 0.52,
              fontFamily: "'Noto Sans Symbols 2', sans-serif",
              lineHeight: 1,
            }}
          >
            {PIECE_GLYPH[ch.toLowerCase()]}
          </div>,
        );
        c++;
      }
    }
  }
  return (
    <div style={{ position: 'relative', width: SIZE, height: SIZE, borderRadius: 10, border: '3px solid #3a3a3a', overflow: 'hidden', display: 'flex' }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {squares}
      </svg>
      {pieces}
    </div>
  );
}

function resultText(result: string): string {
  if (result === '1/2-1/2') return '½–½';
  return result.replace('-', '–');
}

export async function buildWccOgImage(): Promise<ImageResponse> {
  const score = matchScore();
  const odds = titleOdds();
  const played = WCC_GAMES.filter((g) => g.result !== null);
  const latest = played[played.length - 1];
  const next = nextGame();
  const fonts = await loadOgFonts();
  const leaderPct = Math.round(Math.max(odds.gukesh, odds.sindarov) * 100);
  const leaderName = odds.sindarov >= odds.gukesh ? 'Sindarov' : 'Gukesh';
  const nextWeekday = next ? next.date.split(' ')[0] : null;
  const winner = matchWinner();

  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height: H,
          display: 'flex',
          flexDirection: 'column',
          background: BG,
          padding: '44px 56px',
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 20, letterSpacing: 4, color: GOLD, fontWeight: 700 }}>
            WORLD CHESS CHAMPIONSHIP 2026 · GENEVA
          </div>
          <div style={{ display: 'flex', fontSize: 20, letterSpacing: 2, color: MUTED }}>
            {played.length > 0 ? `AFTER GAME ${played.length}` : 'BEFORE GAME 1'}
          </div>
        </div>

        <div style={{ display: 'flex', marginTop: 34, gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: INK, letterSpacing: 1 }}>GUKESH</div>
                <div style={{ display: 'flex', fontSize: 18, color: MUTED, marginTop: 4 }}>{winner === 'Gukesh' ? 'World champion' : 'Champion'}</div>
              </div>
              <div style={{ display: 'flex', fontSize: 104, fontWeight: 700, color: GOLD, lineHeight: 1, margin: '0 20px', flexShrink: 0 }}>
                {formatScore(score.gukesh)} – {formatScore(score.sindarov)}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: INK, letterSpacing: 1 }}>SINDAROV</div>
                <div style={{ display: 'flex', fontSize: 18, color: MUTED, marginTop: 4 }}>{winner === 'Sindarov' ? 'World champion' : 'Challenger'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', marginTop: 30, gap: 8, flexWrap: 'wrap' }}>
              {played.map((g) => (
                <div
                  key={g.n}
                  style={{
                    display: 'flex',
                    padding: '7px 12px',
                    borderRadius: 8,
                    background: PANEL,
                    border: '1px solid #33353a',
                    fontSize: 20,
                    color: INK,
                  }}
                >
                  G{g.n} {resultText(g.result as string)}
                </div>
              ))}
              {next && (
                <div
                  style={{
                    display: 'flex',
                    padding: '7px 12px',
                    borderRadius: 8,
                    border: '1px dashed #e2c27f',
                    fontSize: 20,
                    color: GOLD,
                  }}
                >
                  G{next.n} {nextWeekday}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', marginTop: 26, fontSize: 25, color: INK }}>
              {winner ? `${winner} is world champion · Final result` : `Model: ${leaderName} ${leaderPct}%${next ? ` · Game ${next.n} ${nextWeekday}` : ' · Final result'}`}
            </div>
          </div>

          {latest?.finalFen && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <FinalPositionSvg fen={latest.finalFen} />
              <div style={{ display: 'flex', fontSize: 17, color: MUTED, marginTop: 10 }}>
                Game {latest.n} · {Math.ceil(latest.moves.length / 2)} moves · {resultLabel(latest)}
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: fonts.length ? fonts : undefined,
      headers: { 'Cache-Control': 'public, max-age=3600' },
    },
  );
}
