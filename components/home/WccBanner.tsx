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

  let countdown: string | null = null;
  if (next && nowMs !== null) {
    const diffSec = Math.floor((gameStartUtc(next).getTime() - nowMs) / 1000);
    if (diffSec <= 0) {
      countdown = `Game ${next.n} is under way`;
    } else {
      const d = Math.floor(diffSec / 86400);
      const h = Math.floor((diffSec % 86400) / 3600);
      const m = Math.floor((diffSec % 3600) / 60);
      const s = diffSec % 60;
      const pad = (n: number) => String(n).padStart(2, '0');
      countdown = d > 0 ? `starts in ${d}d ${h}h ${pad(m)}m` : `starts in ${h}h ${pad(m)}m ${pad(s)}s`;
    }
  }

  return (
    <section aria-label="World Chess Championship 2026" className="relative mt-8 animate-fadeIn">
      <Link
        href="/blog/world-championship-2026"
        className="group block rounded-2xl border border-[#e2c27f]/35 bg-[#141518] px-5 py-4 sm:px-6 hover:border-[#e2c27f]/70 transition-colors"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2c27f]">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e2c27f] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e2c27f]" />
              </span>
              {next ? 'Live · World Chess Championship 2026 · Geneva' : 'World Chess Championship 2026 · Geneva'}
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
                  Model: {leader} to win the title · Next: Game {next.n} · {nextLabel} · {next.white} White
                  {countdown && (
                    <span className="text-[#e2c27f]"> · {countdown}</span>
                  )}
                </>
              ) : (
                <>Every game of the match, replayed move by move.</>
              )}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#e2c27f] px-4 py-2.5 font-mono text-sm font-bold text-black group-hover:brightness-110 group-active:scale-[0.98] transition-all">
            {next ? 'Follow every game' : 'Relive the match'} <span aria-hidden>→</span>
          </span>
        </div>
      </Link>
    </section>
  );
}
