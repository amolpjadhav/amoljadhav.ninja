'use client';

import { useSyncExternalStore } from 'react';
import { WCC_GAMES, formatScore, gameStartUtc, matchScore } from '@/lib/chess/wcc2026';

/** One-line status under the article title: score + next game in the reader's time zone. */
export default function WccStatusLine() {
  const score = matchScore();
  const next = WCC_GAMES.find((g) => g.result === null);
  // Reader's time zone after hydration; '' on the server so SSR shows Geneva only.
  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );
  let localTime: string | null = null;
  if (next && tz) {
    const start = gameStartUtc(next);
    const day = start.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz });
    const time = start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz });
    localTime = `${day}, ${time}`;
  }

  return (
    <div className="not-prose flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#1c1d20] border border-white/10 rounded-lg px-4 py-3 my-4 font-mono">
      <span className="text-white/95 font-bold">
        Gukesh {formatScore(score.gukesh)}–{formatScore(score.sindarov)} Sindarov
      </span>
      <span className="text-white/30" aria-hidden>·</span>
      {next ? (
        <span className="text-white/70 text-sm">
          Game {next.n} {next.date}, 15:00 Geneva
          {localTime && <span className="text-white/50"> (your time: {localTime})</span>}
          {' '}· {next.white} White
        </span>
      ) : (
        <span className="text-white/70 text-sm">Classical match complete</span>
      )}
    </div>
  );
}
