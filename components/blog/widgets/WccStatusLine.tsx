'use client';

import { useSyncExternalStore } from 'react';
import { WCC_GAMES, formatScore, gameStartUtc, matchScore, titleOdds } from '@/lib/chess/wcc2026';

/**
 * One-line status directly under the article title:
 * score · model odds · next game in the reader's time zone · who has White.
 * Segments are joined only when present, so no separator ever dangles.
 * Local time is computed on the client (useSyncExternalStore): the server
 * renders the Geneva time, the reader's own time swaps in after hydration.
 */
export default function WccStatusLine() {
  const score = matchScore();
  const odds = titleOdds();
  const next = WCC_GAMES.find((g) => g.result === null);

  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );

  const segments: string[] = [`Gukesh ${formatScore(score.gukesh)}–${formatScore(score.sindarov)} Sindarov`];
  segments.push(odds.sindarov >= odds.gukesh ? `Model: Sindarov ${Math.round(odds.sindarov * 100)}%` : `Model: Gukesh ${Math.round(odds.gukesh * 100)}%`);
  if (next) {
    const start = gameStartUtc(next);
    const when = tz
      ? `${start.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz })}, ${start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz })} your time`
      : `${next.date}, 15:00 Geneva`;
    segments.push(`Game ${next.n}`, when, `${next.white} White`);
  } else {
    segments.push('Classical match complete');
  }

  return (
    <div className="not-prose font-mono bg-[#1c1d20] border border-white/10 rounded-lg px-4 py-3 mb-6">
      <p className="text-sm md:text-base text-white/85">
        {segments.map((s, i) => (
          <span key={i}>
            {i > 0 && <span className="text-white/35"> · </span>}
            {i === 0 ? <strong className="text-white/95">{s}</strong> : s}
          </span>
        ))}
      </p>
      <nav aria-label="Games" className="flex flex-wrap items-center gap-x-1 gap-y-1.5 mt-2.5 pt-2.5 border-t border-white/[0.07]">
        <span className="text-[11px] uppercase tracking-wide text-white/45 mr-1">Games:</span>
        {WCC_GAMES.map((g) => {
          const playedGame = g.result !== null;
          return (
            <a
              key={g.n}
              href={playedGame ? `#game-${g.n}` : '#schedule-and-results'}
              title={playedGame ? `Game ${g.n} · ${g.date} · ${g.white} White · ${g.result}` : `Game ${g.n} · ${g.date} · ${g.white} White · not yet played`}
              className={`text-xs px-2 py-1 rounded border transition-colors ${
                playedGame
                  ? 'border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/[0.14] hover:text-white'
                  : 'border-white/[0.07] text-white/40 hover:text-white/70'
              }`}
            >
              Game {g.n}
              {playedGame && <span className="text-white/50"> · {g.result === '1/2-1/2' ? '½–½' : g.result}</span>}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
