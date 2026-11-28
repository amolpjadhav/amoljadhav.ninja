'use client';

import { WCC, WCC_GAMES, formatScore, matchScore, titleOdds } from '@/lib/chess/wcc2026';

// Two typefaces only: serif for names/headings, mono for all data.
// Gold is reserved for the hero score and a winning game cell — nothing else.

const GOLD = '#e5c07b';
const BAR_GUKESH = '#e8e6df';
const BAR_SINDAROV = '#7d8590';

/** Points a player scored in one game: 1, 0.5, 0, or null if not played. */
function pointsInGame(player: 'Gukesh' | 'Sindarov', result: string | null, white: string): number | null {
  if (!result) return null;
  if (result === '1/2-1/2') return 0.5;
  const winner = result === '1-0' ? white : white === 'Gukesh' ? 'Sindarov' : 'Gukesh';
  return winner === player ? 1 : 0;
}

const CHIP_LABELS: Record<number, string> = { 1: 'Berlin', 2: 'London', 3: 'Rio fight' };

function chipLabel(opening: string, n: number): string {
  if (CHIP_LABELS[n]) return CHIP_LABELS[n];
  const tail = opening.split('—')[1]?.split(',')[0]?.trim();
  return tail || opening;
}

function chipResult(result: string): string {
  return result === '1/2-1/2' ? '½–½' : result;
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
  const played = WCC_GAMES.filter((g) => g.result !== null);
  const next = WCC_GAMES.find((g) => g.result === null);
  const decisive = played.filter((g) => g.result !== '1/2-1/2').length;
  const totalPossible = 14;

  const players = [
    { key: 'Gukesh' as const, ...WCC.champion, tag: 'Champion' },
    { key: 'Sindarov' as const, ...WCC.challenger, tag: 'Challenger' },
  ];

  return (
    <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-5 md:p-6 my-6 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs uppercase tracking-wide text-white/60">Match scoreboard · after Game {played.length}</p>
        <p className="text-xs text-white/60">{WCC.venue} · first to 7½</p>
      </div>

      {/* Big score */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-6 bg-black/30 border border-white/[0.06] rounded-lg px-4 py-4 mb-4">
        <div className="text-right">
          <p className="text-white/95 font-serif font-semibold text-base md:text-xl leading-tight">{WCC.champion.name}</p>
          <p className="text-white/65 text-xs mt-0.5">Champion · {WCC.champion.country} · {WCC.champion.elo}</p>
        </div>
        <p className="font-bold text-3xl md:text-4xl whitespace-nowrap" style={{ color: GOLD }}>
          {formatScore(score.gukesh)} <span className="text-white/40 text-2xl md:text-4xl">–</span> {formatScore(score.sindarov)}
        </p>
        <div>
          <p className="text-white/95 font-serif font-semibold text-base md:text-xl leading-tight">{WCC.challenger.name}</p>
          <p className="text-white/65 text-xs mt-0.5">Challenger · {WCC.challenger.country} · {WCC.challenger.elo}</p>
        </div>
      </div>

      {/* Tug-of-war: points from each end, marker at the 7½ title line */}
      <div className="mb-4 px-0.5">
        <div className="relative h-3 rounded-full bg-white/[0.07] overflow-visible flex">
          <div className="h-full rounded-l-full" style={{ width: `${(score.gukesh / totalPossible) * 100}%`, background: BAR_GUKESH }} />
          <div className="h-full flex-1" />
          <div className="h-full rounded-r-full" style={{ width: `${(score.sindarov / totalPossible) * 100}%`, background: BAR_SINDAROV }} />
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

      {/* Mobile: one chip per game (shown under 640px instead of the table) */}
      <div className="flex flex-wrap gap-1.5 sm:hidden mb-1">
        {WCC_GAMES.map((g) => {
          const isPlayed = g.result !== null;
          return (
            <span
              key={g.n}
              title={`Game ${g.n} · ${g.date} · ${g.white} White${g.result ? ` · ${g.result}` : ' · not yet played'}`}
              className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded border ${
                isPlayed ? 'border-white/15 bg-white/[0.06] text-white/90' : 'border-white/[0.07] text-white/50 opacity-60'
              }`}
            >
              G{g.n} {g.result ?? g.date.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) /, '')}
              <span className="inline-flex items-center gap-1 text-white/70">
                <span className="w-2 h-2 rounded-full bg-white border border-black/50 inline-block" aria-hidden />
                {g.white === 'Gukesh' ? 'G' : 'S'}
              </span>
            </span>
          );
        })}
        <span className="w-full text-[10px] text-white/60 mt-1">Filled dot + initial: who had White. Gold in the full table marks a win.</span>
      </div>

      {/* Game-by-game grid (640px and up) */}
      <div className="hidden sm:block bg-black/30 border border-white/[0.06] rounded-lg px-1.5 pt-0.5 pb-1">
        <table className="w-full text-center" style={{ tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: 108 }} />
            {WCC_GAMES.map((g) => (
              <col key={g.n} />
            ))}
            <col style={{ width: 52 }} />
          </colgroup>
          <thead>
            <tr className="text-[10px] text-white/60">
              <th className="text-left font-normal pl-2 py-1">Player</th>
              {WCC_GAMES.map((g) => (
                <th key={g.n} className="font-normal py-1 px-0" title={`Game ${g.n} · ${g.date} · ${g.white} White`}>
                  {g.n}
                </th>
              ))}
              <th className="font-normal py-1 text-white/75">Total</th>
            </tr>
          </thead>
          <tbody>
            {players.map((pl) => {
              const total = pl.key === 'Gukesh' ? score.gukesh : score.sindarov;
              return (
                <tr key={pl.key} className="border-t border-white/[0.05]">
                  <td className="text-left pl-2 py-1 whitespace-nowrap overflow-hidden">
                    <span className="text-[13px] text-white/90 font-serif font-medium">{pl.short}</span>
                    <span className="block text-[10px] text-white/60">{pl.tag}</span>
                  </td>
                  {WCC_GAMES.map((g) => {
                    const p = pointsInGame(pl.key, g.result, g.white);
                    const hadWhite = g.white === pl.key;
                    return (
                      <td key={g.n} className="py-1 px-0">
                        <a href={g.result ? `#game-${g.n}` : '#schedule-and-results'} className="inline-block rounded hover:ring-1 hover:ring-white/40" aria-label={g.result ? `Jump to Game ${g.n}` : `Game ${g.n} schedule`}>
                        <span
                          title={g.result ? `Game ${g.n}: ${g.white} White, ${g.result}` : `Game ${g.n}: ${g.date}, ${g.white} White — not yet played`}
                          className={`inline-flex flex-col items-center justify-center w-5 h-6 rounded text-[10px] ${
                            p === null
                              ? 'text-white/70 bg-white/[0.02] opacity-40'
                              : p === 1
                                ? 'text-black font-bold'
                                : 'bg-white/[0.07] text-white/90'
                          }`}
                          style={p === 1 ? { background: GOLD } : undefined}
                        >
                          {pointsLabel(p)}
                          <span className={`w-1.5 h-1.5 rounded-full mt-px ${hadWhite ? 'bg-white border border-black/40' : 'bg-transparent border border-white/70'}`} />
                        </span>
                        </a>
                      </td>
                    );
                  })}
                  <td className="py-1 text-sm font-bold text-white/95">{formatScore(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="text-[10px] text-white/60 px-2 pt-0.5">Filled dot = had White · ring = had Black · gold cell = a win.</p>
      </div>

      {/* Index: newest game first, each chip jumps to that game's board */}
      <div className="hidden sm:flex flex-wrap items-center gap-1.5 mt-3">
        {[...played].reverse().map((g) => (
          <a
            key={g.n}
            href={`#game-${g.n}`}
            className="text-[11px] px-2 py-1 rounded border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/[0.14] hover:text-white transition-colors"
          >
            G{g.n} {chipResult(g.result as string)} · {chipLabel(g.opening, g.n)}
          </a>
        ))}
        <span className="text-[11px] text-white/60 ml-1">
          <a href="#schedule-and-results" className="underline underline-offset-2 hover:text-white">Schedule</a>
          {' · '}
          <a href="#about-the-match" className="underline underline-offset-2 hover:text-white">About the match</a>
        </span>
      </div>

      <p className="text-xs text-white/65 mt-3">
        Model: {odds.sindarov >= odds.gukesh ? `Sindarov ${Math.round(odds.sindarov * 100)}%` : `Gukesh ${Math.round(odds.gukesh * 100)}%`} to win the title · Gukesh {Math.round(odds.gukesh * 100)}% · Sindarov {Math.round(odds.sindarov * 100)}% (model estimate — full chart in Who&rsquo;s winning below)
      </p>

      {/* Status line */}
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs text-white/70">
        <span>{played.length} played</span>
        <span>{played.length - decisive} draws</span>
        <span>{decisive} decisive</span>
        <span>{WCC_GAMES.length - played.length} to play</span>
        {next ? (
          <span className="text-white/90 font-semibold">
            Next: Game {next.n} · {next.date} · {next.white} White · 15:00 Geneva
          </span>
        ) : (
          <span className="text-white/90 font-semibold">Classical match complete</span>
        )}
      </div>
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
