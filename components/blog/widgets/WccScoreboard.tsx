'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { WCC, WCC_GAMES, formatScore, gameStartUtc, matchScore, matchWinner, nextGame, titleOdds } from '@/lib/chess/wcc2026';

// Two typefaces only: serif for names/headings, mono for all data.
// Gold is reserved for the hero score and a winning game cell — nothing else.

const GOLD = '#e5c07b';

/** Points a player scored in one game: 1, 0.5, 0, or null if not played. */
function pointsInGame(player: 'Gukesh' | 'Sindarov', result: string | null, white: string): number | null {
  if (!result) return null;
  if (result === '1/2-1/2') return 0.5;
  const winner = result === '1-0' ? white : white === 'Gukesh' ? 'Sindarov' : 'Gukesh';
  return winner === player ? 1 : 0;
}

function pointsLabel(p: number | null): string {
  if (p === null) return '·';
  if (p === 1) return '1';
  if (p === 0) return '0';
  return '½';
}

export default function WccScoreboard() {
  const score = matchScore();
  const odds = titleOdds();
  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );
  const played = WCC_GAMES.filter((g) => g.result !== null);
  const winner = matchWinner();
  const next = nextGame() ?? undefined;
  // Ticking clock for the next-game countdown (client-only; null on server).
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    if (!next) return;
    const update = () => setNowMs(Date.now());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [next]);
  let countdownLabel: string | null = null;
  if (next && nowMs !== null) {
    const diffSec = Math.floor((gameStartUtc(next).getTime() - nowMs) / 1000);
    if (diffSec <= 0) countdownLabel = 'Live now';
    else {
      const h = Math.floor(diffSec / 3600);
      const m = Math.floor((diffSec % 3600) / 60);
      const s = diffSec % 60;
      const pad = (n: number) => String(n).padStart(2, '0');
      countdownLabel = h >= 1 ? `starts in ${h}h ${pad(m)}m` : `starts in ${m}m ${pad(s)}s`;
    }
  }

  // Reader's time zone after hydration; '' on the server (Geneva label shown).
  const decisive = played.filter((g) => g.result !== '1/2-1/2').length;
  const totalPossible = 14;

  const players = [
    { key: 'Gukesh' as const, ...WCC.champion, tag: winner === 'Gukesh' ? 'World champion' : 'Champion' },
    { key: 'Sindarov' as const, ...WCC.challenger, tag: winner === 'Sindarov' ? 'World champion' : 'Challenger' },
  ];

  return (
    <div className="wcc-scoreboard not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-5 md:p-6 my-6 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs uppercase tracking-wide text-white/60">Match scoreboard · after Game {played.length}</p>
        <p className="text-xs text-white/60">{WCC.venue} · first to 7½</p>
      </div>

      {/* Big score */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 md:gap-6 bg-black/30 border border-white/[0.06] rounded-lg px-3 py-3 sm:px-4 sm:py-4 mb-4">
        <div className="text-right min-w-0">
          <p className="text-white/95 font-serif font-semibold text-[13px] sm:text-base md:text-xl leading-snug">{WCC.champion.name}</p>
          <p className="text-white/65 text-[10px] sm:text-xs mt-0.5">{winner === 'Gukesh' ? 'World champion' : 'Champion'} · {WCC.champion.country} · {WCC.champion.elo}</p>
        </div>
        <p className="font-bold text-2xl sm:text-3xl md:text-4xl whitespace-nowrap" style={{ color: GOLD }}>
          {formatScore(score.gukesh)} <span className="text-white/40 text-xl sm:text-2xl md:text-4xl">–</span> {formatScore(score.sindarov)}
        </p>
        <div className="min-w-0">
          <p className="text-white/95 font-serif font-semibold text-[13px] sm:text-base md:text-xl leading-snug">{WCC.challenger.name}</p>
          <p className="text-white/65 text-[10px] sm:text-xs mt-0.5">{winner === 'Sindarov' ? 'World champion' : 'Challenger'} · {WCC.challenger.country} · {WCC.challenger.elo}</p>
        </div>
      </div>

      {/* Tug-of-war: points from each end, marker at the 7½ title line */}
      <div className="mb-4 px-0.5">
        <div className="relative h-3 rounded-full bg-white/[0.07] overflow-visible flex">
          <div className="h-full rounded-l-full" style={{ width: `${(score.gukesh / totalPossible) * 100}%`, background: 'var(--wp-gukesh)' }} />
          <div className="h-full flex-1" />
          <div className="h-full rounded-r-full" style={{ width: `${(score.sindarov / totalPossible) * 100}%`, background: 'var(--wp-sindarov)' }} />
          <div
            className="absolute -top-1 -bottom-1 w-px bg-white/80"
            style={{ left: `${(7.5 / totalPossible) * 100}%` }}
            aria-hidden
          />
        </div>
        <div className="relative flex justify-between text-[11px] text-white/65 mt-1.5">
          <span>Gukesh {formatScore(score.gukesh)}</span>
          <span className="absolute -translate-x-1/2 text-white/65" style={{ left: `${(7.5 / totalPossible) * 100}%` }}>
            7½ wins it
          </span>
          <span>
            {formatScore(score.sindarov)} Sindarov
          </span>
        </div>
      </div>

      {/* Game-by-game grid — scrolls horizontally on narrow screens */}
      <div className="overflow-x-auto bg-black/30 border border-white/[0.06] rounded-lg px-1.5 pt-0.5 pb-1">
        <table className="w-full text-center" style={{ tableLayout: 'fixed', minWidth: 700 }}>
          <colgroup>
            <col style={{ width: 108 }} />
            {WCC_GAMES.map((g) => (
              <col key={g.n} />
            ))}
            <col style={{ width: 52 }} />
          </colgroup>
          <thead>
            <tr className="text-[13px] text-white/60">
              <th className="text-left font-normal pl-2 py-1">Player</th>
              {WCC_GAMES.map((g) => {
                const dot = (
                  <span
                    aria-hidden
                    className={`block w-2 h-2 rounded-full mt-1 ${g.white === 'Gukesh' ? 'bg-white' : 'bg-transparent border border-white/80'}`}
                  />
                );
                return g.result !== null ? (
                  <th key={g.n} className="font-normal py-1 px-0">
                    <a
                      href={`#game-${g.n}`}
                      aria-label={`Game ${g.n}: ${g.result === '1/2-1/2' ? '½–½' : g.result}. Jump to game`}
                      title={`Game ${g.n} · ${g.date} · ${g.white} White`}
                      className="inline-flex flex-col items-center text-inherit underline decoration-dotted underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:text-white"
                    >
                      {g.n}
                      {dot}
                    </a>
                  </th>
                ) : (
                  <th key={g.n} className="font-normal py-1 px-0 text-center align-middle" title={`Game ${g.n} · ${g.date} · ${g.white} White`}>
                    <span className="inline-flex flex-col items-center">
                      {g.n}
                      {dot}
                    </span>
                  </th>
                );
              })}
              <th className="font-normal py-1 text-white/75">Total</th>
            </tr>
          </thead>
          <tbody>
            {players.map((pl) => {
              const total = pl.key === 'Gukesh' ? score.gukesh : score.sindarov;
              return (
                <tr key={pl.key} className="border-t border-white/[0.05]">
                  <td className="text-left pl-2 py-1 whitespace-nowrap overflow-hidden">
                    <span className="text-base sm:text-lg text-white/90 font-serif font-semibold">{pl.short}</span>
                    <span className="block text-[10px] text-white/60">{pl.tag}</span>
                  </td>
                  {WCC_GAMES.map((g) => {
                    const p = pointsInGame(pl.key, g.result, g.white);
                    const isPlayed = g.result !== null;
                    const isNext = !isPlayed && next !== undefined && g.n === next.n;
                    const chipContent = <>{isPlayed ? pointsLabel(p) : ''}</>;
                    return (
                      <td key={g.n} className="py-1.5 px-0 text-center align-middle">
                        {isPlayed ? (
                          <a
                            href={`#game-${g.n}`}
                            aria-label={`Game ${g.n}: ${g.result === '1/2-1/2' ? '½–½' : g.result}. Jump to game`}
                            title={`Game ${g.n}: ${g.white} White, ${g.result}`}
                            className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] text-base leading-none border border-solid border-[#3a3d44] cursor-pointer hover:border-[#e2c27f] focus-visible:outline-none focus-visible:border-[#e2c27f] ${
                              p === 1 ? 'text-black font-bold' : 'bg-white/[0.07] text-white/90 hover:bg-white/[0.14] focus-visible:bg-white/[0.14]'
                            }`}
                            style={p === 1 ? { background: GOLD } : undefined}
                          >
                            {chipContent}
                          </a>
                        ) : (
                          <span
                            title={`Game ${g.n}: ${g.date}, ${g.white} White — not yet played`}
                            className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] text-base leading-none text-white/70 ${isNext ? '' : 'border border-solid border-white/[0.06] bg-white/[0.02]'} ${
                              isNext ? 'border border-dashed opacity-100' : 'opacity-40'
                            }`}
                            style={isNext ? { borderColor: '#e2c27f' } : undefined}
                          >
                            {chipContent}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-1 text-base font-bold text-white/95">{formatScore(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="text-[10px] text-white/60 px-2 pt-0.5">Dot under game number: filled = Gukesh had White, ring = Sindarov had White · gold cell = a win · dashed = next game</p>
      </div>

      {/* Jump to: played games, newest first; next game right-aligned */}
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-3 text-sm">
        <span className="text-white/60">Jump to:</span>
        {[...played].reverse().slice(0, 5).map((g, i, arr) => {
          const winner = g.result === '1-0' ? g.white : g.result === '0-1' ? g.black : null;
          const label = g.result === '1/2-1/2' ? `Game ${g.n} ½–½` : `Game ${g.n} ${(g.result ?? '').replace('-', '–')} ${winner ?? ''}`.trim();
          return (
            <span key={g.n} className="inline-flex items-baseline gap-2">
              {i > 0 && <span className="text-white/35" aria-hidden>·</span>}
              <a
                href={`#game-${g.n}`}
                aria-label={`Game ${g.n}: ${g.result === '1/2-1/2' ? '½–½' : g.result}. Jump to game`}
                className="text-[#9ec49a] underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e2c27f] focus-visible:text-white rounded-sm"
              >
                {label}
              </a>
              {played.length > 5 && i === arr.length - 1 && (
                <>
                  <span className="text-white/35" aria-hidden>·</span>
                  <a
                    href="#schedule"
                    className="text-[#9ec49a] underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e2c27f] focus-visible:text-white rounded-sm"
                  >
                    All games ↓
                  </a>
                </>
              )}
            </span>
          );
        })}
        {next && (
          <span className="ml-auto" style={{ color: 'var(--wp-gukesh)' }}>
            Next: Game {next.n} ·{' '}
            {tz
              ? `${gameStartUtc(next).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz })}, ${gameStartUtc(next).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz })}`
              : `${next.date}, 15:00 Geneva`}
            {' · '}
            {next.white} White
            {countdownLabel && <span className="tabular-nums"> · {countdownLabel}</span>}
          </span>
        )}
      </div>

      <div className="hidden sm:flex flex-wrap items-center gap-1.5 mt-3">
        <span className="text-[11px] text-white/60">
          <a href="#whos-winning" className="underline underline-offset-2 hover:text-white">Who&rsquo;s winning</a>
          {' · '}
          <a href="#match-stats" className="underline underline-offset-2 hover:text-white">Stats</a>
          {' · '}
          <a href="#schedule-and-results" className="underline underline-offset-2 hover:text-white">Schedule</a>
          {' · '}
          <a href="#about-the-match" className="underline underline-offset-2 hover:text-white">About</a>
        </span>
      </div>

      {/* Status line */}
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs text-white/70">
        <span>{played.length} played</span>
        <span>{played.length - decisive} draws</span>
        <span>{decisive} decisive</span>
        {next ? <span>{WCC_GAMES.length - played.length} to play</span> : <span className="text-white/90 font-semibold">Match decided</span>}
      </div>
      <p className="text-xs text-white/75 mt-3">
        {winner
          ? `${winner} wins the match ${formatScore(score.gukesh)}–${formatScore(score.sindarov)} and is the new world champion`
          : `Model: ${odds.sindarov >= odds.gukesh ? `Sindarov ${Math.round(odds.sindarov * 100)}%` : `Gukesh ${Math.round(odds.gukesh * 100)}%`} to win the title`}
      </p>

      <p className="text-sm text-white/70 font-serif leading-relaxed mt-2">
        {played.length === 3 && decisive === 0
          ? 'Three draws, but three very different draws — a Berlin endgame, a 20-move London, and a 60-move fight that nearly produced the first decisive result.'
          : decisive === 0
            ? 'Still level with no decisive game yet — the first win will change the whole match.'
            : 'Every game below has its own board: step through the moves, jump to the key moments, or download the PGN.'}
      </p>
    </div>
  );
}
