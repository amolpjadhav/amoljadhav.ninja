'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { pairMoves } from '@/lib/chess/wcc2026';
import { followCursor } from '@/lib/chess/live';
import { buildLiveShareParams } from '@/lib/chess/live-share';
import { moveQuality, pvToSan, staticEvalPawns, uciToSan } from '@/lib/chess/eval';
import { appendShareToken, mintShareToken } from '@/lib/share';
import { EvalBar, EvalGraph, evalLabel, useEngineEvals } from './WccGameViewer';

function XIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

interface LiveData {
  status: 'live' | 'idle' | 'unavailable';
  round?: string;
  white?: string;
  black?: string;
  result?: string;
  eco?: string;
  opening?: string;
  moves?: string[];
  fen?: string;
  moveNumber?: number;
  sideToMove?: 'White' | 'Black';
  lastMove?: string | null;
  material?: number;
  clocks?: (number | null)[];
  whiteClock?: number | null;
  blackClock?: number | null;
  lastMoveAt?: number | null; // estimated epoch ms
  clockSource?: string;
}

/** One player's clock strip, placed at their end of the board. */
function ClockEnd({
  name,
  side,
  clock,
  active,
  thinking,
}: {
  name: string;
  side: 'White' | 'Black';
  clock: number | null;
  active: boolean;
  thinking: number;
}) {
  const display = clock === null ? null : clock - (active ? thinking : 0);
  return (
    <div
      className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-md border font-mono ${
        active ? 'border-[#e5c07b]/60 bg-[#e5c07b]/[0.08] text-white/90' : 'border-white/10 bg-white/[0.03] text-white/60'
      }`}
      title={active && thinking > 0 ? `Thinking for ~${fmtClock(thinking)}` : undefined}
    >
      <span className="inline-flex items-center gap-2 text-xs min-w-0">
        <span
          aria-hidden
          className="inline-block w-2.5 h-2.5 shrink-0 rounded-[2px] border"
          style={
            side === 'White'
              ? { background: '#f5f5f5', borderColor: 'rgba(255,255,255,0.5)' }
              : { background: '#111111', borderColor: 'rgba(255,255,255,0.55)' }
          }
        />
        <span className="truncate">{name}</span>
        {active && thinking > 0 ? <span className="text-[#e5c07b] tabular-nums">· ~{fmtClock(thinking)}</span> : null}
      </span>
      <span className="text-sm font-bold tabular-nums">{display === null ? '—' : fmtClock(display)}</span>
    </div>
  );
}

/** 4522s -> "1:15:22"; 779s -> "12:59". */
function fmtClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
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

/**
 * Live board for the article: polls /api/wcc/live every 60s and renders
 * only while a game is actually in progress. Same replay widget as the
 * finished games (step/play/flip, move list, advantage graph) fed by the
 * moves so far; a reader following live sticks to the latest move, a
 * reader who stepped back is left where they are (followCursor).
 */
export default function WccLive() {
  const [data, setData] = useState<LiveData | null>(null);
  const [cursor, setCursor] = useState(0);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [playing, setPlaying] = useState(false);
  const [showBest, setShowBest] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // One-second tick for the running clock and thinking counter.
  useEffect(() => {
    if (!data || data.status !== 'live') return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [data]);
  const moveListRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/wcc/live');
        const json = (await res.json()) as LiveData;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setData({ status: 'unavailable' });
      }
    };
    load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const moves = useMemo(() => data?.moves ?? [], [data]);
  const engine = useEngineEvals(moves);

  // Per-move grades from the engine eval stream: how much win-share each
  // played move gave away (Lichess-style thresholds, see moveQuality).
  const qualities = useMemo(
    () =>
      moves.map((_, idx) => {
        const before = engine[idx];
        const after = engine[idx + 1];
        if (!before || !after) return null;
        return moveQuality(before.pawns, after.pawns, idx % 2 === 0 ? 'w' : 'b');
      }),
    [engine, moves]
  );
  const turningPoints = useMemo(
    () =>
      qualities
        .map((q, idx) => (q && q.quality ? { idx: idx + 1, san: moves[idx], ...q } : null))
        .filter((x): x is NonNullable<typeof x> => x !== null)
        .sort((a, b) => b.drop - a.drop)
        .slice(0, 3),
    [qualities, moves]
  );

  // New moves arrived: follow if we were on the latest move. Capture the
  // previous length before updating the ref — reading the ref inside the
  // state updater would see the new length already (and StrictMode's
  // double-effect on mount makes that ordering deterministic, not rare).
  useEffect(() => {
    const prevLength = prevLengthRef.current;
    prevLengthRef.current = moves.length;
    setCursor((c) => followCursor(c, prevLength, moves.length));
  }, [moves]);

  const { fen, lastMoveSq } = useMemo(() => {
    const c = new Chess();
    let last: { from: string; to: string } | null = null;
    for (const san of moves.slice(0, cursor)) {
      const m = c.move(san);
      if (m) last = { from: m.from, to: m.to };
    }
    return { fen: c.fen(), lastMoveSq: last };
  }, [moves, cursor]);

  // Autoplay: advance every 1.4s; stop at the latest move.
  useEffect(() => {
    if (!playing || cursor >= moves.length) return;
    const t = setTimeout(() => setCursor((c) => Math.min(moves.length, c + 1)), 1400);
    return () => clearTimeout(t);
  }, [playing, cursor, moves.length]);

  // Keep the current move visible inside the move list (scroll the list
  // itself, never the page — same rule as WccGameViewer).
  useEffect(() => {
    const container = moveListRef.current;
    const el = container?.querySelector<HTMLElement>('[data-current="true"]');
    if (!container || !el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.top < cRect.top || eRect.bottom > cRect.bottom) {
      container.scrollTop += eRect.top - cRect.top - cRect.height / 2 + eRect.height / 2;
    }
  }, [cursor]);

  if (!data || data.status !== 'live' || !data.fen) return null;

  const gameNo = Number.parseInt((data.round ?? '').split('.')[0], 10);
  const materialLabel =
    data.material === 0 ? 'material level' : data.material && data.material > 0 ? `White +${data.material}` : `Black +${Math.abs(data.material ?? 0)}`;
  const pairs = pairMoves(moves);
  const isAtLive = cursor >= moves.length;
  const effectivePlaying = playing && !isAtLive;
  const currentLabel =
    cursor === 0 ? 'Starting position' : `${cursor % 2 === 1 ? `${Math.ceil(cursor / 2)}.` : `${Math.ceil(cursor / 2)}...`} ${moves[cursor - 1]}`;

  const currentEngine = engine[cursor];
  const shareEval = evalLabel(currentEngine, staticEvalPawns(moves, cursor));

  const hasClocks = data.whiteClock != null || data.blackClock != null;
  const clockFor = (side: 'White' | 'Black') => (side === 'White' ? data.whiteClock ?? null : data.blackClock ?? null);
  const nameFor = (side: 'White' | 'Black') => ((side === 'White' ? data.white : data.black) ?? side).split(',')[0];
  const thinkingFor = (side: 'White' | 'Black') =>
    side === data.sideToMove && data.lastMoveAt ? Math.max(0, (nowMs - data.lastMoveAt) / 1000) : 0;
  const topSide: 'White' | 'Black' = orientation === 'white' ? 'Black' : 'White';
  const bottomSide: 'White' | 'Black' = orientation === 'white' ? 'White' : 'Black';

  const bestUci = showBest ? currentEngine?.bestMoveUci ?? null : null;
  const bestSan = bestUci ? uciToSan(fen, bestUci) : null;
  const bestPv = bestUci && currentEngine ? pvToSan(fen, currentEngine.pvUci, 5).join(' ') : '';
  const sideToMoveLabel = fen.split(' ')[1] === 'b' ? 'Black' : 'White';
  // Share freezes the position on screen: FEN + eval ride in the URL and
  // the OG card renders exactly that snapshot (see /api/og/wcc-live).
  const liveShareHref = (token: string | null) => {
    const snap = buildLiveShareParams({
      gameNo: Number.isInteger(gameNo) ? gameNo : 1,
      fen,
      cp: currentEngine && currentEngine.mate === null ? Math.round(currentEngine.pawns * 100) : currentEngine ? null : Math.round(staticEvalPawns(moves, cursor) * 100),
      mate: currentEngine?.mate ?? null,
      halfMoves: cursor,
      lastMove: cursor > 0 ? moves[cursor - 1] : '',
    });
    const url = appendShareToken(
      `https://www.amoljadhav.ai/blog/world-championship-2026?${snap.toString()}#live`,
      token
    );
    const moveNo = Math.max(1, Math.ceil(cursor / 2));
    const text = `Live now - Game ${gameNo} - World Chess Championship 2026: ${data.white} vs ${data.black}, move ${moveNo}, eval ${shareEval}. Follow every move: #Chess #WorldChessChampionship2026`;
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  };
  const freshLiveShareHref = () => liveShareHref(mintShareToken());

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); setCursor((c) => Math.min(moves.length, c + 1)); }
    if (e.key === 'Home') { e.preventDefault(); setCursor(0); }
    if (e.key === 'End') { e.preventDefault(); setCursor(moves.length); }
  };

  return (
    <div className="not-prose bg-[#1c1d20] border border-[#e2c27f]/40 rounded-xl p-5 md:p-6 my-6" onKeyDown={onKeyDown}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#e2c27f] font-bold font-mono">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e2c27f] opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e2c27f]" />
          </span>
          Live now{Number.isInteger(gameNo) ? ` · Game ${gameNo}` : ''}
        </p>
        <p className="text-xs text-white/55 font-mono">
          Move {data.moveNumber} · {data.sideToMove} to move · {materialLabel}
        </p>
      </div>

      <div className="rounded-lg bg-black/30 border border-white/[0.06] px-4 py-3 mb-4">
        <p className="text-sm text-white/90 font-medium">
          {data.white} (White) vs {data.black} (Black)
          {data.lastMove && <span className="text-white/55"> · last move {data.lastMove}</span>}
        </p>
        {(data.eco || data.opening) && (
          <p className="text-xs text-white/50 mt-0.5 font-mono">
            {data.eco ? `${data.eco} · ` : ''}{data.opening}
          </p>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-5 w-full min-w-0">
        <div className="shrink-0 mx-auto md:mx-0" style={{ width: 'min(88vw, 400px)', maxWidth: '100%' }}>
          {hasClocks && (
            <div className="mb-2 ml-[26px]">
              <ClockEnd name={nameFor(topSide)} side={topSide} clock={clockFor(topSide)} active={topSide === data.sideToMove} thinking={thinkingFor(topSide)} />
            </div>
          )}
          <div className="flex gap-2">
            <EvalBar moves={moves} cursor={cursor} orientation={orientation} />
            <div className="flex-1 min-w-0 rounded-md overflow-hidden border-[3px] border-[#3a3a3a]" tabIndex={0} aria-label="Live game board. Use left and right arrow keys to step through the moves so far.">
              <Chessboard
                options={{
                  position: fen,
                  boardOrientation: orientation,
                  allowDragging: false,
                  showNotation: true,
                  darkSquareStyle: { backgroundColor: '#769656' },
                  lightSquareStyle: { backgroundColor: '#eeeed2' },
                  squareStyles: lastMoveSq ? { [lastMoveSq.from]: { backgroundColor: LAST_MOVE_BG }, [lastMoveSq.to]: { backgroundColor: LAST_MOVE_BG } } : {},
                  arrows: bestUci ? [{ startSquare: bestUci.slice(0, 2), endSquare: bestUci.slice(2, 4), color: '#e5c07b' }] : [],
                  id: 'wcc-live-board',
                }}
              />
            </div>
          </div>
          {hasClocks && (
            <div className="mt-2 ml-[26px]">
              <ClockEnd name={nameFor(bottomSide)} side={bottomSide} clock={clockFor(bottomSide)} active={bottomSide === data.sideToMove} thinking={thinkingFor(bottomSide)} />
              <p className="text-[10px] text-white/35 font-mono mt-1 text-right">clocks: Lichess broadcast</p>
            </div>
          )}
          <p className="text-center text-xs font-mono text-white/60 mt-2" aria-live="polite">
            {currentLabel} · move {cursor} of {moves.length}
          </p>

          <div className="grid grid-cols-5 gap-1.5 mt-3">
            <NavBtn onClick={() => { setPlaying(false); setCursor(0); }} disabled={cursor === 0} label="Jump to start"><Chevron double /></NavBtn>
            <NavBtn onClick={() => { setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }} disabled={cursor === 0} label="Previous move"><Chevron /></NavBtn>
            <button
              onClick={() => { if (cursor >= moves.length) setCursor(0); setPlaying((p) => !p); }}
              aria-label={effectivePlaying ? 'Pause autoplay' : 'Play through the game so far automatically'}
              className="flex items-center justify-center py-2 rounded-md bg-[#e5c07b] text-black border border-[#e5c07b] hover:brightness-110 active:scale-95 transition-all text-sm font-bold"
            >
              {effectivePlaying ? '❚❚' : '▶'}
            </button>
            <NavBtn onClick={() => { setPlaying(false); setCursor((c) => Math.min(moves.length, c + 1)); }} disabled={cursor === moves.length} label="Next move"><Chevron flip /></NavBtn>
            <NavBtn onClick={() => { setPlaying(false); setCursor(moves.length); }} disabled={cursor === moves.length} label="Jump to latest move"><Chevron double flip /></NavBtn>
          </div>
          <div className="flex gap-1.5 mt-1.5">
            <button onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))} className="flex-1 text-xs py-1.5 rounded-md border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.1]">Flip board</button>
            {!isAtLive && (
              <button onClick={() => { setPlaying(false); setCursor(moves.length); }} className="flex-1 text-xs font-semibold py-1.5 rounded-md bg-[#e5c07b] text-black hover:brightness-110 active:scale-[0.98] transition-all">
                ● Back to live
              </button>
            )}
          </div>
          <a
            href={liveShareHref(null)}
            onClick={(e) => {
              e.preventDefault();
              window.open(freshLiveShareHref(), '_blank', 'noopener,noreferrer');
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 mt-1.5 w-full text-xs font-semibold py-2 rounded-md bg-white text-black hover:bg-[#e5c07b] active:scale-[0.98] transition-all"
          >
            <XIcon /> Share this position on X
          </a>
          <p className="text-[11px] text-white/35 mt-2 text-center">Tip: click the board, then use ← → arrow keys.</p>
        </div>

        <div className="flex-1 min-w-0">
          <div className="bg-black/30 border border-[#e5c07b]/25 rounded-lg px-3.5 py-3 mb-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-wide text-[#e5c07b]/80 font-mono">
                Stockfish best · {sideToMoveLabel} to move
              </p>
              <button
                onClick={() => setShowBest((s) => !s)}
                className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/15 text-white/60 hover:text-white hover:border-white/30"
              >
                {showBest ? 'Hide' : 'Show'}
              </button>
            </div>
            {bestSan ? (
              <>
                <p className="text-lg font-mono text-white/95 mt-1">
                  {bestSan} <span className="text-sm text-white/55">{shareEval} · depth {currentEngine?.depth}</span>
                </p>
                {bestPv && <p className="text-xs font-mono text-white/50 mt-0.5 truncate">{bestPv}…</p>}
              </>
            ) : (
              <p className="text-sm font-mono text-white/50 mt-1">{showBest ? 'Analysing position…' : 'Best move hidden'}</p>
            )}
          </div>

          <p className="text-[10px] uppercase tracking-wide text-white/40 mb-1.5 font-mono">Moves so far — click any move to jump to it</p>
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
                            title={
                              qualities[idx - 1]?.quality
                                ? `${qualities[idx - 1]?.quality}: eval ${evalLabel(engine[idx - 1], 0)} → ${evalLabel(engine[idx], 0)} (Stockfish)`
                                : undefined
                            }
                            className={`px-1.5 py-0.5 rounded text-left ${current ? 'bg-[#e5c07b] text-black font-bold' : 'text-white/80 hover:bg-white/10'}`}
                          >
                            {san}
                            {qualities[idx - 1]?.quality === 'blunder' && <span className="text-[#e5484d] font-bold">??</span>}
                            {qualities[idx - 1]?.quality === 'mistake' && <span className="text-[#f0a13c] font-bold">?</span>}
                            {qualities[idx - 1]?.quality === 'inaccuracy' && <span className="text-[#e5c07b]">?!</span>}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-center text-white/50 text-xs py-2 font-mono">* (in progress)</p>
          </div>
          {turningPoints.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] uppercase tracking-wide text-white/40 mb-1.5 font-mono">Turning points · Stockfish</p>
              <div className="flex flex-col gap-1.5">
                {turningPoints.map((tp) => (
                  <button
                    key={tp.idx}
                    onClick={() => { setPlaying(false); setCursor(tp.idx); }}
                    className="text-left text-xs font-mono px-3 py-2 rounded-lg bg-black/30 border border-white/[0.06] text-white/75 hover:bg-white/[0.06]"
                  >
                    <span className={tp.quality === 'blunder' ? 'text-[#e5484d] font-bold' : tp.quality === 'mistake' ? 'text-[#f0a13c] font-bold' : 'text-[#e5c07b]'}>
                      {Math.ceil(tp.idx / 2)}{tp.idx % 2 === 1 ? '.' : '...'} {tp.san}
                      {tp.quality === 'blunder' ? '??' : tp.quality === 'mistake' ? '?' : '?!'}
                    </span>{' '}
                    {tp.quality} — eval {evalLabel(engine[tp.idx - 1], 0)} → {evalLabel(engine[tp.idx], 0)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="text-[11px] text-white/45 mt-2 font-mono">
            Auto-updates every minute from the live feed (The Week in Chess). When the game ends, its full board appears below like the others.
          </p>
        </div>
      </div>

      <EvalGraph moves={moves} cursor={cursor} onJump={(i) => { setPlaying(false); setCursor(i); }} />
    </div>
  );
}
