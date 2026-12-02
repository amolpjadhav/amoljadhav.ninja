'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { WCC_GAMES, formatScore, gameStartUtc, matchScore, titleOdds } from '@/lib/chess/wcc2026';

/**
 * Special-event banner for the World Chess Championship 2026, between the
 * hero and the tools row. Fully data-driven from the match lib: score,
 * model odds and the next game (in the reader's time zone) update after
 * every game with no homepage edit. Once the classical match is complete
 * it switches to the final score.
 */
export default function WccBanner() {
  const score = matchScore();
  const odds = titleOdds();
  const playedCount = WCC_GAMES.filter((g) => g.result !== null).length;
  const next = WCC_GAMES.find((g) => g.result === null);

  // Reader's time zone after hydration; '' on the server (Geneva label shown).
  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );

  const nextLabel = next
    ? tz
      ? `${gameStartUtc(next).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz })}, ${gameStartUtc(next).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz })} your time`
      : `${next.date}, 15:00 Geneva`
    : null;

  const leader = odds.sindarov >= odds.gukesh ? `Sindarov ${Math.round(odds.sindarov * 100)}%` : `Gukesh ${Math.round(odds.gukesh * 100)}%`;

  // Countdown to the next game's start, ticking every second on the client.
  // Null until mounted so SSR (which has no reader clock) renders no timer.
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    if (!next) return;
    const update = () => setNowMs(Date.now());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [next]);

  // Live state, client-only (nowMs is null on the server and first paint):
  // the pulsing dot shows from game start until +6h; the countdown block
  // and live button take over as soon as the game has started.
  const startMs = next ? gameStartUtc(next).getTime() : null;
  const isLiveWindow = startMs !== null && nowMs !== null && nowMs >= startMs && nowMs < startMs + 6 * 3600_000;
  const isStarted = startMs !== null && nowMs !== null && nowMs >= startMs;

  // Live stat from /api/wcc/live, polled once a minute while a game is on.
  const [liveStat, setLiveStat] = useState<string | null>(null);
  const [liveSeenAt, setLiveSeenAt] = useState<number | null>(null);
  useEffect(() => {
    if (!isStarted) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/wcc/live');
        const json = (await res.json()) as { status?: string; moveNumber?: number; sideToMove?: string; lastMove?: string | null };
        if (!cancelled && json.status === 'live') {
          setLiveStat(`Move ${json.moveNumber} · ${json.sideToMove} to move${json.lastMove ? ` · last ${json.lastMove}` : ''}`);
          setLiveSeenAt(Date.now());
        }
      } catch {
        /* banner keeps the plain LIVE NOW state */
      }
    };
    load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [isStarted]);

  // Staleness guard: the banner may only call itself LIVE when the live
  // feed has confirmed a game in progress within the last 8 hours. If the
  // feed stalls or the game ended without a result being entered, it
  // falls back to the between-games state instead of claiming LIVE all day.
  const STALE_MS = 8 * 3600_000;
  const isLive = isLiveWindow && liveSeenAt !== null && nowMs !== null && nowMs - liveSeenAt < STALE_MS;

  let countdownTime: string | null = null;
  if (next && startMs !== null && nowMs !== null && !isStarted) {
    const diffSec = Math.floor((startMs - nowMs) / 1000);
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    countdownTime = h >= 1 ? `${h}h ${pad(m)}m` : `${m}m ${pad(s)}s`;
  }

  return (
    <section aria-label="World Chess Championship 2026" className="relative mt-8 animate-fadeIn">
      <Link
        href={isLive ? '/blog/world-championship-2026#live' : '/blog/world-championship-2026'}
        className="group block rounded-2xl border border-[#e2c27f]/35 bg-[#141518] px-5 py-4 sm:px-6 hover:border-[#e2c27f]/70 transition-colors"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2c27f]">
              {isLive && (
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e2c27f] opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e2c27f]" />
                </span>
              )}
              {isLive ? 'Live · ' : ''}World Chess Championship 2026 · Geneva
            </p>
            <p className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-white/95 leading-tight">
              Gukesh <span style={{ color: 'var(--wp-gukesh)' }}>{formatScore(score.gukesh)}</span>
              <span className="text-white/35 mx-1">–</span>
              <span style={{ color: 'var(--wp-sindarov)' }}>{formatScore(score.sindarov)}</span> Sindarov
              <span className="block sm:inline font-mono text-[13px] sm:text-sm font-normal text-white/55 sm:ml-3">
                {next ? `after Game ${playedCount}` : 'final score'}
              </span>
            </p>
            <p className="mt-1 font-mono text-xs sm:text-[13px] text-white/60">
              {next ? (
                <>
                  Model: {leader} to win the title · {nextLabel} · {next.white} White
                </>
              ) : (
                <>Every game of the match, replayed move by move.</>
              )}
            </p>
          </div>
          <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:items-end">
            {next && nowMs !== null && (
              isLive ? (
                <div>
                  <p className="font-mono text-[22px] leading-none font-bold uppercase" style={{ color: 'var(--wp-gukesh)' }}>
                    Game {next.n} · Live now
                  </p>
                  {liveStat && <p className="font-mono text-[11px] text-white/60 mt-1.5 sm:text-right">{liveStat}</p>}
                </div>
              ) : isStarted ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">Game {next.n} · in progress</p>
                  <p className="font-mono text-[13px] text-white/60 mt-1">Live feed unavailable — follow the tracker</p>
                </div>
              ) : (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">Game {next.n} starts in</p>
                  <p className="font-mono text-[22px] leading-tight font-bold tabular-nums" style={{ color: 'var(--wp-gukesh)' }}>
                    {countdownTime}
                  </p>
                </div>
              )
            )}
            <span className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#e2c27f] px-4 py-2.5 font-mono text-sm font-bold text-black group-hover:brightness-110 group-active:scale-[0.98] transition-all">
              {next ? (isLive ? `Watch Game ${next.n}` : 'Follow every game') : 'Relive the match'} <span aria-hidden>→</span>
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
