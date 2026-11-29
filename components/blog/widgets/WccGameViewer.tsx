'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { WCC, WCC_GAMES, formatScore, gamePgn, matchScore, pairMoves, resultLabel, type WccGame } from '@/lib/chess/wcc2026';
import { appendShareToken, mintShareToken } from '@/lib/share';
import { staticEvalPawns, evalWinShare, type EngineEval } from '@/lib/chess/eval';

// Engine evals (Lichess cloud Stockfish via /api/chess/eval), cached per
// FEN across every board on the page. undefined = not fetched yet,
// null = Lichess has no eval (fall back to the quick static eval).
const engineCache = new Map<string, Promise<EngineEval | null>>();

function fetchEngineEval(fen: string): Promise<EngineEval | null> {
  let p = engineCache.get(fen);
  if (!p) {
    p = fetch(`/api/chess/eval?fen=${encodeURIComponent(fen)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j && j.source === 'lichess' ? (j as EngineEval) : null))
      .catch(() => null);
    engineCache.set(fen, p);
  }
  return p;
}

export function useEngineEvals(moves: string[]): (EngineEval | null | undefined)[] {
  const fens = useMemo(() => {
    const c = new Chess();
    const out = [c.fen()];
    for (const san of moves) {
      try { c.move(san); } catch { break; }
      out.push(c.fen());
    }
    return out;
  }, [moves]);
  const [evals, setEvals] = useState<(EngineEval | null | undefined)[]>([]);
  useEffect(() => {
    let cancelled = false;
    Promise.all(fens.map((f) => fetchEngineEval(f))).then((res) => {
      if (!cancelled) setEvals(res);
    });
    return () => { cancelled = true; };
  }, [fens]);
  return evals;
}

export function evalLabel(e: EngineEval | null | undefined, staticPawns: number): string {
  if (e?.mate) return e.mate > 0 ? `#${e.mate}` : `-#${-e.mate}`;
  const v = e ? e.pawns : staticPawns;
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}`;
}

const LAST_MOVE_BG = 'rgba(205, 180, 60, 0.45)';

function Chevron({ double, flip }: { double?: boolean; flip?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden>
      <path d="M9 3L4 8L9 13" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      {double && <path d="M13 3L8 8L13 13" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function NavBtn({ onClick, disabled, label, children }: { onClick: () => void; disabled: boolean; label: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex items-center justify-center py-2 rounded-md bg-white/[0.06] text-white/75 border border-white/10 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-white/[0.12] hover:text-white active:scale-95 transition-all"
    >
      {children}
    </button>
  );
}


/** Vertical eval bar for the left of the board: White's share grows
 * from the bottom. Shared by the finished games and the live widget. */
export function EvalBar({ moves, cursor, orientation }: { moves: string[]; cursor: number; orientation: 'white' | 'black' }) {
  const engine = useEngineEvals(moves);
  const current = engine[cursor];
  const staticPawns = staticEvalPawns(moves, cursor);
  const pawns = current ? current.pawns : staticPawns;
  const share = evalWinShare(pawns);
  const whitePct = Math.round((orientation === 'white' ? share : 1 - share) * 100);
  const label = evalLabel(current, staticPawns);
  const source = current ? `Stockfish (Lichess cloud, depth ${current.depth})` : 'quick static evaluation';
  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0" aria-label={`Evaluation ${label} for White`}>
      <div
        className="relative w-[18px] flex-1 min-h-[120px] rounded-full overflow-hidden border border-white/25 bg-[#151515]"
        role="img"
        title={`Eval ${label} — ${source}`}
      >
        <div className="absolute inset-x-0 bottom-0 bg-[#e8e6df] transition-all duration-300" style={{ height: `${whitePct}%` }} />
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#e5c07b]" />
      </div>
      <span className="text-[10px] font-mono text-white/60">{label}</span>
    </div>
  );
}

export function EvalGraph({ moves, cursor, onJump }: { moves: string[]; cursor: number; onJump: (i: number) => void }) {
  const engine = useEngineEvals(moves);
  const evals = useMemo(() => {
    const out = [0];
    for (let i = 1; i <= moves.length; i++) out.push(engine[i] ? engine[i].pawns : staticEvalPawns(moves, i));
    return out;
  }, [moves, engine]);
  const currentEngine = engine[cursor];
  const W = 640;
  const H = 120;
  const sx = (i: number) => (i / Math.max(1, moves.length)) * W;
  const sy = (v: number) => H / 2 - (v / 6) * (H / 2 - 6);
  const path = evals.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  return (
    <div className="mt-4 bg-black/30 border border-white/[0.06] rounded-lg p-3">
      <div className="flex justify-between text-[10px] uppercase tracking-wide text-white/50 mb-1">
        <span>Advantage graph</span>
        <span>White + / Black −</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-pointer" role="img" aria-label="Advantage across the game. Click to jump to that move."
        onClick={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          onJump(Math.round(ratio * moves.length));
        }}>
        <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="rgba(255,255,255,0.25)" strokeWidth={1} />
        <path d={path} fill="none" stroke="#9ec49a" strokeWidth={2} strokeLinejoin="round" />
        <line x1={sx(cursor)} x2={sx(cursor)} y1={4} y2={H - 4} stroke="#e5c07b" strokeWidth={1.5} />
        <circle cx={sx(cursor)} cy={sy(evals[cursor])} r={4} fill="#e5c07b" />
      </svg>
      <p className="text-[11px] text-white/50 mt-1">
        {currentEngine
          ? `Stockfish evaluation (Lichess cloud, depth ${currentEngine.depth}) where available; quick static eval otherwise.`
          : 'Quick static evaluation (material + piece placement) — engine eval still loading or unavailable.'}{' '}
        Gold marker = board position above. Click the graph to jump. Now: {evalLabel(currentEngine, staticEvalPawns(moves, cursor))}.
      </p>
    </div>
  );
}

export default function WccGameViewer({ game: gameProp, collapsed, showEval }: { game?: string; collapsed?: string; showEval?: string } = {}) {
  const played = useMemo(() => WCC_GAMES.filter((g) => g.result !== null), []);
  // Embedded per game via <div data-widget="wcc-2026" data-game="1">: that
  // instance is locked to its game (no match header, no selector). Without
  // data-game it is the full match viewer with the game selector.
  const fixedGame = gameProp ? Number.parseInt(gameProp, 10) : null;
  const isFixed = fixedGame !== null && WCC_GAMES.some((g) => g.n === fixedGame);
  const [gameNo, setGameNo] = useState(isFixed ? (fixedGame as number) : played.length ? played[played.length - 1].n : 1);
  const game: WccGame = WCC_GAMES.find((g) => g.n === gameNo) ?? WCC_GAMES[0];
  const [cursor, setCursor] = useState(game.moves.length);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(collapsed !== 'true');
  const moveListRef = useRef<HTMLDivElement>(null);

  const selectGame = useCallback((g: WccGame) => {
    setGameNo(g.n);
    setCursor(g.moves.length);
    setPlaying(false);
    setCopied(false);
  }, []);

  const { fen, lastMove } = useMemo(() => {
    const c = new Chess();
    let last: { from: string; to: string } | null = null;
    for (const san of game.moves.slice(0, cursor)) {
      const m = c.move(san);
      if (m) last = { from: m.from, to: m.to };
    }
    return { fen: c.fen(), lastMove: last };
  }, [game, cursor]);

  // Autoplay: advance every 1.4s; stop at the final position.
  useEffect(() => {
    if (!playing || cursor >= game.moves.length) return;
    const t = setTimeout(() => setCursor((c) => Math.min(game.moves.length, c + 1)), 1400);
    return () => clearTimeout(t);
  }, [playing, cursor, game.moves.length]);

  const isAtEnd = cursor >= game.moves.length;
  const effectivePlaying = playing && !isAtEnd;

  // Keep the current move visible inside the move list. Scroll the list
  // container itself — scrollIntoView here would also drag the whole page
  // to the board on mount (every board did this, so the article jumped).
  useEffect(() => {
    if (!expanded) return;
    const container = moveListRef.current;
    const el = container?.querySelector<HTMLElement>('[data-current="true"]');
    if (!container || !el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.top < cRect.top || eRect.bottom > cRect.bottom) {
      container.scrollTop += eRect.top - cRect.top - cRect.height / 2 + eRect.height / 2;
    }
  }, [cursor, gameNo, expanded]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); setCursor((c) => Math.min(game.moves.length, c + 1)); }
    if (e.key === 'Home') { e.preventDefault(); setCursor(0); }
    if (e.key === 'End') { e.preventDefault(); setCursor(game.moves.length); }
  };

  const score = matchScore();
  const pairs = pairMoves(game.moves);
  const caption = game.keyMoments[cursor];
  const currentLabel =
    cursor === 0 ? 'Starting position' : `${cursor % 2 === 1 ? `${Math.ceil(cursor / 2)}.` : `${Math.ceil(cursor / 2)}...`} ${game.moves[cursor - 1]}`;

  const copyPgn = async () => {
    try {
      await navigator.clipboard.writeText(gamePgn(game));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable — download still works */ }
  };

  const shareText =
    game.result !== null
      ? `Game ${game.n} - World Chess Championship 2026: ${game.white} vs ${game.black}, ${resultLabel(game).toLowerCase()} in ${Math.ceil(game.moves.length / 2)} moves (${game.opening}). Replay every move:`
      : `Game ${game.n} - World Chess Championship 2026: ${game.white} vs ${game.black}, ${game.date}. Follow every move:`;
  // Fresh token minted at click time: re-sharing the same game must not
  // reuse the card X cached on its first fetch.
  const xIntent = (url: string) =>
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${shareText} #Chess #WorldChessChampionship2026`)}&url=${encodeURIComponent(url)}`;
  const freshXShareHref = () =>
    xIntent(
      appendShareToken(
        `https://www.amoljadhav.ai/blog/world-championship-2026?game=${game.n}#game-${game.n}`,
        mintShareToken()
      )
    );
  const xShareHref = xIntent(
    `https://www.amoljadhav.ai/blog/world-championship-2026?game=${game.n}#game-${game.n}`
  );

  const downloadPgn = () => {
    const blob = new Blob([gamePgn(game)], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wcc-2026-game-${game.n}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!expanded) {
    const firstSentence = game.summary.split('. ')[0] + '.';
    return (
      <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl px-5 py-4 my-6 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <p className="text-sm text-white/90 font-medium">
            Game {game.n} · {game.date} · {game.white} White · {game.result} · {Math.ceil(game.moves.length / 2)} moves
          </p>
          <p className="text-sm text-white/60 leading-relaxed mt-0.5">{firstSentence}</p>
        </div>
        <button
          onClick={() => setExpanded(true)}
          className="text-xs font-semibold px-4 py-2 rounded-md bg-white text-black hover:bg-[#e5c07b] active:scale-[0.98] transition-all"
        >
          ▶ Replay Game {game.n}
        </button>
      </div>
    );
  }

  return (
    <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-5 md:p-6 my-6" onKeyDown={onKeyDown}>
      {/* Match header — full-match mode only; per-game embeds show just their game */}
      {!isFixed && (
      <div className="flex flex-wrap items-end justify-between gap-3 mb-1">
        <div>
          <p className="text-xs uppercase tracking-wide text-white/40">FIDE World Chess Championship 2026 · {WCC.venue}</p>
          <p className="text-white/90 font-semibold text-lg leading-snug">
            {WCC.champion.name} <span className="text-white/40 font-normal">({WCC.champion.elo})</span>
            <span className="mx-2 text-[#e5c07b] font-mono">{formatScore(score.gukesh)} – {formatScore(score.sindarov)}</span>
            {WCC.challenger.name} <span className="text-white/40 font-normal">({WCC.challenger.elo})</span>
          </p>
          <p className="text-white/45 text-xs">{WCC.format} · Champion Gukesh defends; first to 7½ wins the title.</p>
        </div>
        <span className="text-[11px] font-mono px-2 py-1 rounded bg-white/[0.06] border border-white/10 text-white/60">
          {played.length} of 14 games played
        </span>
      </div>
      )}

      {/* Game selector */}
      {!isFixed && (
      <div className="flex flex-wrap gap-1.5 my-4" role="tablist" aria-label="Games">
        {WCC_GAMES.map((g) => {
          const isPlayed = g.result !== null;
          const active = g.n === gameNo;
          return (
            <button
              key={g.n}
              role="tab"
              aria-selected={active}
              disabled={!isPlayed}
              onClick={() => selectGame(g)}
              title={isPlayed ? `Game ${g.n} — ${g.date}, ${g.white} White, ${g.result}` : `Game ${g.n} — ${g.date} (not yet played)`}
              className={`text-xs font-mono px-2.5 py-1.5 rounded-md border transition-colors ${
                active
                  ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold'
                  : isPlayed
                    ? 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/[0.12]'
                    : 'bg-transparent text-white/25 border-white/[0.06] cursor-not-allowed'
              }`}
            >
              G{g.n}{isPlayed ? ` ${g.result === '1/2-1/2' ? '½–½' : g.result}` : ''}
            </button>
          );
        })}
      </div>
      )}

      {/* Game meta */}
      <div className="rounded-lg bg-black/30 border border-white/[0.06] px-4 py-3 mb-4">
        <p className="text-sm text-white/90 font-medium">
          Game {game.n} · {game.date} · {game.white === 'Gukesh' ? WCC.champion.name : WCC.challenger.name} (White) vs{' '}
          {game.black === 'Gukesh' ? WCC.champion.name : WCC.challenger.name} (Black)
          {game.result && <span className="ml-2 font-mono text-[#e5c07b]">{game.result} — {resultLabel(game)}</span>}
        </p>
        <p className="text-xs text-white/50 mt-0.5">
          {game.eco ? `${game.eco} · ` : ''}{game.opening}
          {game.result && ` · ${Math.ceil(game.moves.length / 2)} moves`}
          {!game.result && ' · 15:00 Geneva (14:00 UTC)'}
        </p>
        <p className="text-sm text-white/70 leading-relaxed mt-2">{game.summary}</p>
      </div>

      {game.result ? (
        <>
        <div className="flex flex-col md:flex-row gap-5 w-full min-w-0">
          {/* Board */}
          <div className="shrink-0 mx-auto md:mx-0" style={{ width: 'min(88vw, 400px)', maxWidth: '100%' }}>
            <div className="flex gap-2">
              <EvalBar moves={game.moves} cursor={cursor} orientation={orientation} />
              <div className="flex-1 min-w-0 rounded-md overflow-hidden border-[3px] border-[#3a3a3a]" tabIndex={0} aria-label={`Game ${game.n} board. Use left and right arrow keys to step through moves.`}>
                <Chessboard
                  options={{
                    position: fen,
                    boardOrientation: orientation,
                    allowDragging: false,
                    showNotation: true,
                    darkSquareStyle: { backgroundColor: '#769656' },
                    lightSquareStyle: { backgroundColor: '#eeeed2' },
                    squareStyles: lastMove ? { [lastMove.from]: { backgroundColor: LAST_MOVE_BG }, [lastMove.to]: { backgroundColor: LAST_MOVE_BG } } : {},
                    id: `wcc-2026-game-${game.n}`,
                  }}
                />
              </div>
            </div>
            <p className="text-center text-xs font-mono text-white/60 mt-2" aria-live="polite">
              {currentLabel} · move {cursor} of {game.moves.length}
            </p>
            {caption && <p className="text-sm text-[#e5c07b]/90 bg-[#e5c07b]/[0.07] border border-[#e5c07b]/20 rounded-md px-3 py-2 mt-2 leading-relaxed">{caption}</p>}

            <div className="grid grid-cols-5 gap-1.5 mt-3">
              <NavBtn onClick={() => { setPlaying(false); setCursor(0); }} disabled={cursor === 0} label="Jump to start"><Chevron double /></NavBtn>
              <NavBtn onClick={() => { setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }} disabled={cursor === 0} label="Previous move"><Chevron /></NavBtn>
              <button
                onClick={() => { if (cursor >= game.moves.length) setCursor(0); setPlaying((p) => !p); }}
                aria-label={effectivePlaying ? 'Pause autoplay' : 'Play through the game automatically'}
                className="flex items-center justify-center py-2 rounded-md bg-[#e5c07b] text-black border border-[#e5c07b] hover:brightness-110 active:scale-95 transition-all text-sm font-bold"
              >
                {effectivePlaying ? '❚❚' : '▶'}
              </button>
              <NavBtn onClick={() => { setPlaying(false); setCursor((c) => Math.min(game.moves.length, c + 1)); }} disabled={cursor === game.moves.length} label="Next move"><Chevron flip /></NavBtn>
              <NavBtn onClick={() => { setPlaying(false); setCursor(game.moves.length); }} disabled={cursor === game.moves.length} label="Jump to final position"><Chevron double flip /></NavBtn>
            </div>
            <div className="flex gap-1.5 mt-1.5">
              <button onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))} className="flex-1 text-xs py-1.5 rounded-md border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.1]">Flip board</button>
              <button onClick={copyPgn} className="flex-1 text-xs py-1.5 rounded-md border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.1]">{copied ? 'Copied ✓' : 'Copy PGN'}</button>
              <button onClick={downloadPgn} className="flex-1 text-xs py-1.5 rounded-md border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.1]">Download .pgn</button>
            </div>
            <a
              href={xShareHref}
              onClick={(e) => {
                e.preventDefault();
                window.open(freshXShareHref(), '_blank', 'noopener,noreferrer');
              }}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 mt-1.5 w-full text-xs font-semibold py-2 rounded-md bg-white text-black hover:bg-[#e5c07b] active:scale-[0.98] transition-all"
            >
              <XIcon /> Share Game {game.n} on X
            </a>
            <p className="text-[11px] text-white/35 mt-2 text-center">Tip: click the board, then use ← → arrow keys.</p>
          </div>

          {/* Move list */}
          <div className="flex-1 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-white/40 mb-1.5">Moves — click any move to jump to it</p>
            <div ref={moveListRef} className="bg-black/30 rounded-lg border border-white/[0.06] p-2 overflow-auto" style={{ maxHeight: 430 }}>
              <table className="w-full text-sm font-mono">
                <tbody>
                  {pairs.map((p) => (
                    <tr key={p.no} className="border-b border-white/[0.04] last:border-0">
                      <td className="text-white/30 text-right pr-2 py-0.5 w-8">{p.no}.</td>
                      {(['white', 'black'] as const).map((side) => {
                        const san = p[side];
                        if (!san) return <td key={side} />;
                        const idx = (p.no - 1) * 2 + (side === 'black' ? 2 : 1);
                        const current = idx === cursor;
                        return (
                          <td key={side} className="py-0.5">
                            <button
                              data-current={current}
                              onClick={() => { setPlaying(false); setCursor(idx); }}
                              className={`px-1.5 py-0.5 rounded text-left ${current ? 'bg-[#e5c07b] text-black font-bold' : 'text-white/80 hover:bg-white/10'}`}
                            >
                              {san}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-center text-white/50 text-xs py-2 font-mono">{game.result}</p>
            </div>
          </div>
        </div>
        {showEval === 'true' && <EvalGraph moves={game.moves} cursor={cursor} onJump={(i) => { setPlaying(false); setCursor(i); }} />}
        </>
      ) : (
        <p className="text-sm text-white/50 bg-black/20 border border-white/[0.06] rounded-lg px-4 py-3">
          Not yet played — {game.date}, 15:00 Geneva (14:00 UTC, 19:30 IST, 09:00 EST). The board and full move list will appear here as soon as the game finishes. Games start at the same time every playing day; rest days fall after every three games.
        </p>
      )}
    </div>
  );
}
