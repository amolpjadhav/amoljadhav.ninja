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
    <p className="not-prose font-mono text-sm md:text-base text-white/85 bg-[#1c1d20] border border-white/10 rounded-lg px-4 py-3 mb-6">
      {segments.map((s, i) => (
        <span key={i}>
          {i > 0 && <span className="text-white/35"> · </span>}
          {i === 0 ? <strong className="text-white/95">{s}</strong> : s}
        </span>
      ))}
    </p>
  );
}
