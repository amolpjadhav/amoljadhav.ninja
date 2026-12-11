'use client';

import { useSyncExternalStore } from 'react';
import { WCC_GAMES, formatScore, gameStartUtc, matchWinner, resultLabel, runningScoreAfter } from '@/lib/chess/wcc2026';

/** Schedule and results with start times converted to the reader's time zone. */
export default function WccSchedule() {
  // Reader's time zone after hydration; '' on the server (Geneva fallback labels).
  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );
  const winner = matchWinner();
  const localTimes: Record<number, string> | null = tz
    ? Object.fromEntries(WCC_GAMES.map((g) => [g.n, gameStartUtc(g).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz })]))
    : null;

  return (
    <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-4 md:p-5 my-6 font-mono overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth: 520 }}>
        <thead>
          <tr className="text-left text-[11px] text-white/60 border-b border-white/10">
            <th className="py-2 pr-2 font-normal">Game</th>
            <th className="py-2 pr-2 font-normal">Date</th>
            <th className="py-2 pr-2 font-normal">White</th>
            <th className="py-2 pr-2 font-normal">Result</th>
            <th className="py-2 pr-2 font-normal">Score</th>
            <th className="py-2 font-normal">Start (your time)</th>
          </tr>
        </thead>
        <tbody>
          {WCC_GAMES.map((g) => {
            const running = g.result ? runningScoreAfter(g.n) : null;
            return (
              <tr key={g.n} className={`border-b border-white/[0.05] last:border-0 ${g.result ? 'text-white/85' : 'text-white/50'}`}>
                <td className="py-1.5 pr-2">{g.n}</td>
                <td className="py-1.5 pr-2 whitespace-nowrap">{g.date}</td>
                <td className="py-1.5 pr-2">{g.white}</td>
                <td className="py-1.5 pr-2 whitespace-nowrap">
                  {g.result ? `${g.result} · ${Math.ceil(g.moves.length / 2)} moves` : winner ? 'Not played — match decided' : 'To be played'}
                  {g.result && <span className="text-white/45"> · {resultLabel(g)}</span>}
                </td>
                <td className="py-1.5 pr-2 whitespace-nowrap">
                  {running ? `${formatScore(running.gukesh)}–${formatScore(running.sindarov)}` : '—'}
                </td>
                <td className="py-1.5 whitespace-nowrap" title="15:00 Geneva (14:00 UTC)">
                  {localTimes ? localTimes[g.n] : '15:00 Geneva'}
                </td>
              </tr>
            );
          })}
          <tr className="text-white/50">
            <td className="py-1.5 pr-2">TB</td>
            <td className="py-1.5 pr-2 whitespace-nowrap">Sat 12 Dec</td>
            <td className="py-1.5 pr-2">—</td>
            <td className="py-1.5 pr-2">{winner ? 'Not needed — title decided' : 'Tiebreaks if 7–7'}</td>
            <td className="py-1.5 pr-2">—</td>
            <td className="py-1.5">{localTimes ? localTimes[1] : '15:00 Geneva'}</td>
          </tr>
        </tbody>
      </table>
      <p className="text-[11px] text-white/55 mt-2">Every game starts 15:00 Geneva time; your local start time is shown above. Rest days: 27 Nov, 1, 5 and 9 December.</p>
    </div>
  );
}
