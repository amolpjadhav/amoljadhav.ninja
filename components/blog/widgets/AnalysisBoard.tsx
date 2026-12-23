'use client';

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { evalBarState, statusFromFen } from '@/lib/chess/analysis-board';
import { useStockfish, type EngineLine } from './useStockfish';

const RANK_LABEL_W = 20;
const FILES_WHITE = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS_WHITE = ['8', '7', '6', '5', '4', '3', '2', '1'];
const SQUARE_RE = /^[a-h][1-8]$/;

interface StepArrow {
  from: string;
  to: string;
  color?: string;
}

function parseJsonArray<T>(raw: string | undefined, keep: (v: unknown) => T | null): T[][] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((step) => {
      if (!Array.isArray(step)) return [];
      return step.map(keep).filter((v): v is T => v !== null);
    });
  } catch {
    return [];
  }
}

function parseArrows(raw?: string): StepArrow[][] {
  return parseJsonArray<StepArrow>(raw, (v) => {
    if (!v || typeof v !== 'object') return null;
    const { from, to, color } = v as { from?: unknown; to?: unknown; color?: unknown };
    if (typeof from !== 'string' || typeof to !== 'string' || !SQUARE_RE.test(from) || !SQUARE_RE.test(to)) return null;
    return { from, to, color: typeof color === 'string' ? color : undefined };
  });
}

function parseHighlights(raw?: string): string[][] {
  return parseJsonArray<string>(raw, (v) =>
    typeof v === 'string' && SQUARE_RE.test(v) ? v : null,
  );
}

function LineRow({ line, formatMoveNumber }: { line: EngineLine; formatMoveNumber: (i: number) => string }) {
  return (
    <div className="flex gap-3 border-b border-white/5 py-2 last:border-0">
      <span
        className="h-fit w-14 shrink-0 rounded px-2 py-1 text-center font-mono text-xs font-bold"
        style={{
          background: (line.scoreCp ?? 0) >= 0 || line.scoreMate ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.4)',
          color: (line.scoreCp ?? 0) >= 0 || (line.scoreMate ?? 0) > 0 ? '#111' : '#f5f5f5',
        }}
      >
        {line.scoreMate !== null ? `M${Math.abs(line.scoreMate)}` : line.scoreCp === null ? '—' : `${line.scoreCp / 100 >= 0 ? '+' : ''}${(line.scoreCp / 100).toFixed(2)}`}
      </span>
      <p className="font-mono text-xs leading-relaxed text-white/70">
        {line.pvSan.map((san, i) => (
          <span key={i}>
            {i === 0 || san.length ? formatMoveNumber(i) : ''}
            {san}{' '}
          </span>
        ))}
      </p>
    </div>
  );
}

function ChevronIcon({ double, flip }: { double?: boolean; flip?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden>
      <path d="M9 3L4 8L9 13" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      {double && <path d="M13 3L8 8L13 13" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function NavButton({
  onClick,
  disabled,
  label,
  prominent,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  prominent?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={
        prominent
          ? 'flex items-center justify-center gap-1.5 rounded-lg bg-[#ffd75e] py-2.5 font-mono text-xs font-bold text-black transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25'
          : 'flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] py-2.5 text-white/70 transition-all duration-150 hover:border-[#5b9bf5]/40 hover:bg-[#5b9bf5]/15 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-25'
      }
    >
      {children}
    </button>
  );
}

export default function AnalysisBoard({
  moves,
  captions,
  defaultEngineOn,
  eyebrow,
  description,
  checkpoint,
  finishLabel,
  arrows,
  highlights,
  initialStep,
}: {
  moves?: string;
  captions?: string;
  defaultEngineOn?: string;
  eyebrow?: string;
  description?: string;
  /** Ply (half-move count) where the trap is set, e.g. "11". */
  checkpoint?: string;
  /** Label at the final step, e.g. "How it ends: smothered mate". */
  finishLabel?: string;
  /** JSON per step: [[], ..., [{"from":"h4","to":"e1"}]] — arrows drawn at that step. */
  arrows?: string;
  /** JSON per step: [[], ..., ["e1"]] — extra squares tinted at that step. */
  highlights?: string;
  /** Deep-link override: line boards otherwise open at step 0. */
  initialStep?: string;
}) {
  const checkpointPly = checkpoint ? Number.parseInt(checkpoint, 10) : null;
  const initialMoves = useMemo(() => (moves ? moves.trim().split(/\s+/).filter(Boolean) : []), [moves]);
  const captionList: string[] = useMemo(() => {
    if (!captions) return [];
    try {
      const parsed: unknown = JSON.parse(captions);
      return Array.isArray(parsed) ? parsed.filter((c): c is string => typeof c === 'string') : [];
    } catch {
      return [];
    }
  }, [captions]);
  const arrowsList = useMemo(() => parseArrows(arrows), [arrows]);
  const highlightsList = useMemo(() => parseHighlights(highlights), [highlights]);
  const engineDefault = defaultEngineOn ? defaultEngineOn === 'true' : initialMoves.length === 0;
  const initialCursor = useMemo(() => {
    const parsed = initialStep ? Number.parseInt(initialStep, 10) : 0;
    return Number.isFinite(parsed) ? Math.max(0, Math.min(initialMoves.length, parsed)) : 0;
  }, [initialStep, initialMoves.length]);

  const boardId = useId();
  const [history, setHistory] = useState<string[]>(initialMoves);
  const [cursor, setCursor] = useState(initialCursor);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [enabled, setEnabled] = useState(engineDefault);
  const [playing, setPlaying] = useState(false);
  const [movesExpanded, setMovesExpanded] = useState(false);
  const boardWrapRef = useRef<HTMLDivElement>(null);
  const [boardSize, setBoardSize] = useState(440);
  const containerRef = useRef<HTMLDivElement>(null);
  const moveListRef = useRef<HTMLDivElement>(null);
  const hasAutoEnabledRef = useRef(engineDefault);

  const replay = useMemo(() => {
    const g = new Chess();
    const verbose: { san: string; from: string; to: string }[] = [];
    for (const san of history.slice(0, cursor)) {
      const m = g.move(san);
      verbose.push({ san: m.san, from: m.from, to: m.to });
    }
    return { fen: g.fen(), verbose };
  }, [history, cursor]);
  const fen = replay.fen;

  useEffect(() => {
    const el = boardWrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setBoardSize(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (initialMoves.length > 0) return;
    if (hasAutoEnabledRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAutoEnabledRef.current) {
          hasAutoEnabledRef.current = true;
          setEnabled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [initialMoves.length]);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (cursor >= history.length - 1) {
        setCursor(history.length);
        setPlaying(false);
      } else {
        setCursor(cursor + 1);
      }
    }, 1100);
    return () => clearTimeout(id);
  }, [playing, cursor, history.length]);

  // Keep the current move visible inside the list's own scroll box only —
  // adjusting scrollTop directly never scrolls the page.
  useEffect(() => {
    const list = moveListRef.current;
    if (!list || cursor === 0) return;
    const current = list.querySelector<HTMLElement>(`[data-ply="${cursor}"]`);
    if (!current) return;
    const target = current.offsetTop - list.clientHeight / 2 + current.clientHeight / 2;
    list.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  }, [cursor]);

  const { lines, depth, searching, ready } = useStockfish({ fen, enabled, multiPv: 3, depth: 18 });

  const isMaterialFinish = Boolean(finishLabel?.toLowerCase().includes('material'));
  const atFinalStep = history.length > 0 && cursor === history.length;
  const status = useMemo(
    () => statusFromFen(fen, { materialFinish: isMaterialFinish, atFinalStep }),
    [fen, isMaterialFinish, atFinalStep],
  );
  const topLine = lines[0];
  const evalBar = evalBarState({
    enabled,
    scoreCp: topLine?.scoreCp ?? null,
    scoreMate: topLine?.scoreMate ?? null,
    mateWinner: status.winner,
  });

  const files = orientation === 'white' ? FILES_WHITE : [...FILES_WHITE].reverse();
  const ranks = orientation === 'white' ? RANKS_WHITE : [...RANKS_WHITE].reverse();

  const formatMoveNumber = useMemo(() => {
    const startMoveNumber = Number(fen.split(' ')[5] || '1');
    const startIsBlack = fen.split(' ')[1] === 'b';
    return (i: number) => {
      const moveNumber = startMoveNumber + Math.floor((i + (startIsBlack ? 1 : 0)) / 2);
      const isWhiteMove = startIsBlack ? i % 2 === 1 : i % 2 === 0;
      if (isWhiteMove) return `${moveNumber}. `;
      return i === 0 ? `${moveNumber}... ` : '';
    };
  }, [fen]);

  function handleDrop({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }) {
    if (!targetSquare) return false;
    try {
      const next = new Chess(fen);
      const move = next.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
      if (!move) return false;
      const branched = [...history.slice(0, cursor), move.san];
      setHistory(branched);
      setCursor(branched.length);
      return true;
    } catch {
      return false;
    }
  }

  const goTo = (ply: number) => {
    setPlaying(false);
    setCursor(Math.max(0, Math.min(history.length, ply)));
  };
  const goToStart = () => goTo(0);
  const goToPrev = () => goTo(cursor - 1);
  const goToNext = () => goTo(cursor + 1);
  const goToEnd = () => goTo(history.length);
  const togglePlay = () => {
    if (cursor >= history.length) setCursor(0);
    setPlaying((p) => !p);
  };

  function handleKeyDown(e: React.KeyboardEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    }
  }

  const caption = captionList[cursor];
  const lastMove = cursor > 0 ? replay.verbose[cursor - 1] : null;

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};
    for (const sq of highlightsList[cursor] ?? []) {
      styles[sq] = { boxShadow: 'inset 0 0 0 100px rgba(91, 155, 245, 0.45)' };
    }
    if (lastMove) {
      styles[lastMove.from] = { boxShadow: 'inset 0 0 0 100px rgba(250, 204, 21, 0.42)' };
      styles[lastMove.to] = { boxShadow: 'inset 0 0 0 100px rgba(250, 204, 21, 0.55)' };
    }
    if (status.kingSquare && (status.isCheck || status.isCheckmate)) {
      styles[status.kingSquare] = {
        boxShadow: `inset 0 0 0 100px rgba(220, 38, 38, ${status.isCheckmate ? 0.82 : 0.5})`,
      };
    }
    return styles;
  }, [highlightsList, cursor, lastMove, status.kingSquare, status.isCheck, status.isCheckmate]);

  const boardArrows = useMemo(
    () =>
      (arrowsList[cursor] ?? []).map((a) => ({
        startSquare: a.from,
        endSquare: a.to,
        color: a.color ?? '#f0b429',
      })),
    [arrowsList, cursor],
  );

  const movePairs = useMemo(() => {
    const pairs: { num: number; white?: { san: string; ply: number }; black?: { san: string; ply: number } }[] = [];
    history.forEach((san, i) => {
      if (i % 2 === 0) pairs.push({ num: i / 2 + 1, white: { san, ply: i + 1 } });
      else pairs[pairs.length - 1].black = { san, ply: i + 1 };
    });
    return pairs;
  }, [history]);

  const statusLabel = !enabled ? '' : searching ? 'Thinking' : ready ? 'Idle' : 'Loading engine';
  const statusDotColor = !enabled ? '#666' : searching ? '#4ade80' : ready ? '#5b9bf5' : '#facc15';

  const moveButton = (entry: { san: string; ply: number } | undefined, moveNum: number, showNum: boolean) => {
    if (!entry) return <span />;
    const isCurrent = cursor === entry.ply;
    return (
      <button
        data-ply={entry.ply}
        onClick={() => goTo(entry.ply)}
        aria-current={isCurrent ? 'true' : undefined}
        className="rounded px-1.5 py-0.5 text-left font-mono text-[13px] transition-colors"
        style={
          isCurrent
            ? { background: '#ffd75e', color: '#141414', fontWeight: 700 }
            : { color: '#f2f2ec', fontWeight: 400 }
        }
      >
        {showNum ? `${moveNum}. ` : ''}
        {entry.san}
      </button>
    );
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${eyebrow || 'Analysis board'} — focus and use left and right arrow keys to step through moves`}
      className="not-prose my-6 overflow-x-hidden rounded-xl border border-white/10 bg-gradient-to-b from-[#1f2023] to-[#1a1b1e] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset] focus:outline-none focus:ring-2 focus:ring-[#5b9bf5]/50 sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-xs tracking-wide text-white/40 uppercase">{eyebrow || 'Analysis board'}</p>
        <span className="flex items-center gap-2 text-xs text-white/60 select-none">
          Engine
          <button
            role="switch"
            aria-checked={enabled}
            aria-label="Engine"
            onClick={() => setEnabled((v) => !v)}
            className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
            style={{ background: enabled ? '#5b9bf5' : 'rgba(255,255,255,0.18)' }}
          >
            <span
              className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
              style={{ left: enabled ? '18px' : '2px' }}
            />
          </button>
        </span>
      </div>

      {(description ?? (initialMoves.length === 0 ? 'Move any piece to set up any position you like — the engine analyzes live, right in your browser.' : '')) && (
        <p className="mb-3 text-sm text-white/70">
          {description ?? 'Move any piece to set up any position you like — the engine analyzes live, right in your browser.'}
        </p>
      )}

      <div className="flex min-w-0 flex-col gap-5 lg:flex-row">
        {/* Board column (mobile order 2, via panel children ordering below) */}
        <div className="order-2 mx-auto flex w-full max-w-[540px] min-w-0 gap-2.5 lg:order-none lg:mx-0 lg:w-[500px] lg:shrink-0">
          <div
            aria-hidden={!evalBar.visible}
            className="relative shrink-0 self-start overflow-hidden rounded-full border border-black/40 bg-[#141414] shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]"
            style={{ width: 18, height: boardSize, visibility: evalBar.visible ? 'visible' : 'hidden' }}
          >
            <div
              className="absolute bottom-0 left-0 w-full bg-gradient-to-b from-[#fdfdfb] to-[#e8e8e3]"
              style={{ height: `${evalBar.whitePercent}%`, transition: 'height 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            {evalBar.visible && evalBar.label && (
              <span
                className="absolute left-1/2 -translate-x-1/2 font-mono text-[8px] font-bold whitespace-nowrap"
                style={
                  evalBar.whitePercent > 12
                    ? { bottom: `${Math.max(0, evalBar.whitePercent - 8)}%`, color: '#1a1a1a' }
                    : { bottom: `calc(${evalBar.whitePercent}% + 3px)`, color: '#eee' }
                }
              >
                {evalBar.label}
              </span>
            )}
          </div>

          <div className="flex shrink-0 flex-col justify-around" style={{ width: RANK_LABEL_W, height: boardSize }}>
            {ranks.map((r) => (
              <span key={r} className="text-center text-xs font-medium text-white/50">
                {r}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div
              ref={boardWrapRef}
              className="overflow-hidden rounded-md border-[3px]"
              style={{ borderColor: '#3a3a3a', boxShadow: '0 10px 30px -8px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)' }}
            >
              <Chessboard
                options={{
                  position: fen,
                  onPieceDrop: handleDrop,
                  boardOrientation: orientation,
                  showNotation: false,
                  darkSquareStyle: { backgroundColor: '#769656' },
                  lightSquareStyle: { backgroundColor: '#eeeed2' },
                  squareStyles,
                  arrows: boardArrows,
                  allowDrawingArrows: false,
                  id: boardId,
                }}
              />
            </div>
            <div className="mt-1.5 flex">
              {files.map((f) => (
                <div key={f} className="flex-1 text-center text-xs font-medium text-white/50">
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side panel: on mobile its children order around the board; on
            desktop it is a full-height column beside the board. */}
        <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
          {/* Status (mobile 1, desktop panel top) */}
          <div className="order-1 flex items-center justify-between gap-3 lg:order-1">
            <p className="text-sm font-semibold text-white/90">
              {status.statusLabel}
              {status.resultLabel && <span className="ml-2 font-mono text-[#ffd75e]">{status.resultLabel}</span>}
            </p>
            <p className="flex items-center gap-1.5 text-[10px] tracking-wide text-white/40 uppercase">
              {enabled && (
                <>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${searching ? 'animate-pulse' : ''}`}
                    style={{ background: statusDotColor, boxShadow: searching ? `0 0 6px ${statusDotColor}` : undefined }}
                  />
                  {statusLabel} {depth > 0 && `· depth ${depth}`}
                </>
              )}
            </p>
          </div>

          {/* Controls (mobile 3: directly under the board; desktop panel bottom) */}
          <div className="order-3 lg:order-6 lg:mt-auto lg:pt-3">
            <div className="grid grid-cols-5 gap-2">
              <NavButton onClick={goToStart} disabled={cursor === 0} label="Jump to start">
                <ChevronIcon double />
              </NavButton>
              <NavButton onClick={goToPrev} disabled={cursor === 0} label="Previous move">
                <ChevronIcon />
              </NavButton>
              <NavButton onClick={togglePlay} label={playing ? 'Pause' : 'Play'} prominent>
                {playing ? (
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor" /></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden><path d="M4 2l9 6-9 6z" fill="currentColor" /></svg>
                )}
                {playing ? 'Pause' : 'Play'}
              </NavButton>
              <NavButton onClick={goToNext} disabled={cursor === history.length} label="Next move">
                <ChevronIcon flip />
              </NavButton>
              <NavButton onClick={goToEnd} disabled={cursor === history.length} label="Jump to latest move">
                <ChevronIcon double flip />
              </NavButton>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[10px] tracking-wide text-white/40 uppercase">
                Step {cursor} of {history.length} · ←/→ when focused
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setHistory(initialMoves);
                    setCursor(initialCursor);
                    setPlaying(false);
                  }}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/70 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
                >
                  Reset
                </button>
                <button
                  onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/70 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
                >
                  Flip
                </button>
              </div>
            </div>
          </div>

          {/* Note for the current step (mobile 4) */}
          <div className="order-4 min-h-10 lg:order-3 lg:mt-3">
            {checkpointPly !== null && cursor === checkpointPly && (
              <p className="mb-1 font-mono text-[11px] font-bold tracking-wide text-[#ffd75e] uppercase">⚑ The trap is set</p>
            )}
            {atFinalStep && checkpointPly !== cursor && (
              <p className="mb-1 font-mono text-[11px] font-bold tracking-wide text-[#ffd75e] uppercase">
                {isMaterialFinish ? '◆' : '♚'} {finishLabel || 'How it ends'}
              </p>
            )}
            {caption && <p className="text-sm text-white/80">{caption}</p>}
          </div>

          {/* Move list (mobile 5, collapsed past 6 moves) */}
          {history.length > 0 && (
            <div className="order-5 lg:order-2 lg:mt-3 lg:flex lg:min-h-0 lg:flex-col">
              <div
                ref={moveListRef}
                style={{ '--list-max': `${Math.max(160, boardSize - 190)}px` } as CSSProperties}
                className={`min-h-0 overflow-y-auto rounded-lg border border-white/[0.04] bg-black/30 px-2 py-1.5 lg:[max-height:var(--list-max)] ${
                  movesExpanded ? 'max-h-[420px]' : 'max-h-[168px]'
                }`}
              >
                {movePairs.map((pair) => (
                  <div key={pair.num} className="grid grid-cols-[3.2rem_1fr_1fr] items-center gap-1 py-0.5">
                    <span className="pl-1 font-mono text-xs text-white/35">{pair.num}.</span>
                    {moveButton(pair.white, pair.num, false)}
                    {moveButton(pair.black, pair.num, false)}
                  </div>
                ))}
              </div>
              {movePairs.length > 6 && (
                <button
                  onClick={() => setMovesExpanded((v) => !v)}
                  className="mt-1.5 text-xs text-[#8db8f8] underline lg:hidden"
                >
                  {movesExpanded ? 'Show fewer moves' : `Show all ${movePairs.length} moves`}
                </button>
              )}
            </div>
          )}

          {/* Progress (mobile 6) */}
          {checkpointPly !== null && history.length > 0 && (
            <div className="order-6 mt-4 lg:order-4" aria-hidden>
              <div className="relative h-1.5 rounded-full bg-white/10">
                <div
                  className="absolute top-0 left-0 h-full rounded-full bg-[#ffd75e]/80"
                  style={{ width: `${(cursor / history.length) * 100}%`, transition: 'width 0.2s ease' }}
                />
                <span
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] leading-none"
                  style={{ left: `${(checkpointPly / history.length) * 100}%` }}
                  title="The trap is set"
                >
                  ⚑
                </span>
                <span className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 text-[10px] leading-none" title="How it ends">
                  {isMaterialFinish ? '◆' : '♚'}
                </span>
              </div>
              <div className="relative mt-1 h-3 font-mono text-[9px] tracking-wide text-white/35 uppercase">
                <span className="absolute -translate-x-1/2" style={{ left: `${(checkpointPly / history.length) * 100}%` }}>
                  ⚑ trap set
                </span>
                <span className="absolute right-0">{isMaterialFinish ? '◆ material' : '♚ mate'}</span>
              </div>
            </div>
          )}

          {/* Engine lines (mobile 7): no space at all while the engine is off */}
          {enabled && (
            <div className="order-7 lg:order-5">
              <div className="mt-3 min-h-[104px] rounded-lg border border-white/[0.04] bg-black/30 px-3">
                {lines.length === 0 ? (
                  <p className="py-4 text-center text-xs text-white/40">Waiting for the first lines…</p>
                ) : (
                  lines.map((line) => <LineRow key={line.multipv} line={line} formatMoveNumber={formatMoveNumber} />)
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
