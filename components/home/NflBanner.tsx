'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { gameStatusLabel, isLive, orderedGames, type NflGame } from '@/lib/football/nfl';

interface ScoreboardResponse {
  status?: string;
  weekLabel?: string | null;
  games?: NflGame[];
}

const ESPN_SCOREBOARD = 'https://www.espn.com/nfl/scoreboard';

function TeamLine({ game, side }: { game: NflGame; side: 'away' | 'home' }) {
  const team = game[side];
  const won = game.state === 'post' && team.winner;
  const showScore = game.state !== 'pre';
  return (
    <span className={won ? 'text-white/95 font-bold' : 'text-white/75'}>
      {team.abbr}
      {team.record && <span className="text-white/40 font-normal"> ({team.record})</span>}
      {showScore && <span className="tabular-nums"> {team.score ?? 0}</span>}
    </span>
  );
}

/**
 * Homepage banner replacing the finished World Chess Championship banner:
 * the current NFL week's scores from /api/football/nfl. Live games lead,
 * then upcoming kickoffs, then finals. Polls every minute while a game is
 * live, every five minutes otherwise. The chess article stays as archive.
 */
export default function NflBanner() {
  const [data, setData] = useState<ScoreboardResponse | null>(null);
  const [failed, setFailed] = useState(false);

  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    const load = async () => {
      try {
        const res = await fetch('/api/football/nfl');
        const json = (await res.json()) as ScoreboardResponse;
        if (cancelled) return;
        if (json.status === 'ok' && json.games) {
          setData(json);
          setFailed(false);
          const live = isLive(json.games);
          if (timer) clearInterval(timer);
          timer = setInterval(load, live ? 60_000 : 300_000);
        } else {
          setFailed(true);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    };
    load();
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, []);

  const games = data?.games ? orderedGames(data.games) : [];
  const featured = games[0] ?? null;
  const rest = games.slice(1, 7);
  const liveCount = games.filter((g) => g.state === 'in').length;
  const nextUp = games.find((g) => g.state === 'pre') ?? null;

  const featuredKickoff =
    featured && featured.state === 'pre' && tz
      ? new Date(featured.dateISO).toLocaleString(undefined, {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          hour: 'numeric',
          minute: '2-digit',
          timeZone: tz,
        })
      : null;

  return (
    <section aria-label="NFL scores" className="relative mt-8 animate-fadeIn">
      <a
        href={ESPN_SCOREBOARD}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-2xl border border-[#0aee3c]/25 bg-[#101410] px-5 py-4 sm:px-6 hover:border-[#0aee3c]/60 transition-colors"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0aee3c]">
              {liveCount > 0 && (
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0aee3c] opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0aee3c]" />
                </span>
              )}
              {liveCount > 0 ? 'Live · ' : ''}NFL{data?.weekLabel ? ` · ${data.weekLabel}` : ''}
            </p>

            {featured ? (
              <>
                <p className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-white/95 leading-tight">
                  <TeamLine game={featured} side="away" />
                  <span className="text-white/35 mx-1"> @ </span>
                  <TeamLine game={featured} side="home" />
                  <span className="block sm:inline font-mono text-[13px] sm:text-sm font-normal text-white/55 sm:ml-3">
                    {gameStatusLabel(featured)}
                    {featuredKickoff ? ` · ${featuredKickoff} your time` : ''}
                  </span>
                </p>
                {rest.length > 0 && (
                  <p className="mt-1 font-mono text-xs sm:text-[13px] text-white/60 leading-relaxed">
                    {rest.map((g) => (
                      <span key={g.id} className="whitespace-nowrap">
                        {g.away.abbr} {g.state === 'pre' ? '' : (g.away.score ?? 0)} @ {g.home.abbr}{' '}
                        {g.state === 'pre' ? '' : (g.home.score ?? 0)} · {gameStatusLabel(g)}
                        <span className="text-white/25"> {'  '} </span>
                      </span>
                    ))}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-white/95 leading-tight">
                {failed ? 'Scores unavailable' : 'Loading scores…'}
              </p>
            )}
            {failed && (
              <p className="mt-1 font-mono text-xs text-white/60">
                Live feed unreachable — follow the scoreboard on ESPN.
              </p>
            )}
            {!featured && !failed && (
              <p className="mt-1 font-mono text-xs text-white/60">Fetching this week&apos;s games.</p>
            )}
          </div>

          <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:items-end">
            {featured && (
              <div className="sm:text-right">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                  {liveCount > 0
                    ? `${liveCount} game${liveCount === 1 ? '' : 's'} live`
                    : nextUp
                      ? 'Next kickoff'
                      : 'This week'}
                </p>
                <p className="font-mono text-[22px] leading-tight font-bold tabular-nums text-[#0aee3c]">
                  {liveCount > 0 ? gameStatusLabel(featured) : nextUp ? gameStatusLabel(nextUp) : 'Finals in'}
                </p>
              </div>
            )}
            <span className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#0aee3c] px-4 py-2.5 font-mono text-sm font-bold text-black group-hover:brightness-110 group-active:scale-[0.98] transition-all">
              All scores <span aria-hidden>→</span>
            </span>
          </div>
        </div>
      </a>
    </section>
  );
}
