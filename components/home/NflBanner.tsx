'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  ET_ZONE,
  formatKickoffShort,
  gameStatusLabel,
  isLive,
  widgetState,
  type NflGame,
} from '@/lib/football/nfl';

interface ScoreboardResponse {
  status?: string;
  weekLabel?: string | null;
  games?: NflGame[];
  fetchedAt?: string;
}

const ESPN_SCOREBOARD = 'https://www.espn.com/nfl/scoreboard';
const TEAM_KEY = 'nfl-favorite-team';

function TeamLine({ game, side }: { game: NflGame; side: 'away' | 'home' }) {
  const team = game[side];
  const won = game.state === 'post' && team.winner;
  const showScore = game.state !== 'pre';
  return (
    <span className={won ? 'font-bold text-white/95' : 'text-white/75'}>
      {team.abbr}
      {team.record && <span className="font-normal text-white/40"> ({team.record})</span>}
      {showScore && <span className="tabular-nums"> {team.score ?? 0}</span>}
    </span>
  );
}

function timeOnly(dateISO: string, tz: string): string {
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: tz || ET_ZONE,
  }).format(d);
}

const teamListeners = new Set<() => void>();

function subscribeTeam(onChange: () => void) {
  teamListeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    teamListeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

let cachedTeam: string | null | undefined;

function getSavedTeam(): string | null {
  if (cachedTeam !== undefined) return cachedTeam;
  try {
    return window.localStorage.getItem(TEAM_KEY);
  } catch {
    return null;
  }
}

function saveTeam(abbr: string | null) {
  cachedTeam = abbr;
  try {
    if (abbr) window.localStorage.setItem(TEAM_KEY, abbr);
    else window.localStorage.removeItem(TEAM_KEY);
  } catch {
    // Private mode / blocked storage: picking still applies for this visit via the notify below.
  }
  teamListeners.forEach((fn) => fn());
}

/**
 * Homepage NFL widget. All state decisions live in the pure
 * widgetState(games, now, team) in lib/football/nfl; this component only
 * fetches, ticks the clock, and renders. Kickoffs render in ET until the
 * reader's zone is known after hydration, then in local time — each once.
 */
export default function NflBanner() {
  const [data, setData] = useState<ScoreboardResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => '',
  );
  const team = useSyncExternalStore(subscribeTeam, getSavedTeam, () => null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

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
          if (timer) clearInterval(timer);
          timer = setInterval(load, isLive(json.games) ? 60_000 : 300_000);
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

  const games = useMemo(() => data?.games ?? [], [data]);
  const state = useMemo(
    () =>
      widgetState(games, now, team, {
        fetchedAt: data?.fetchedAt ?? null,
        timeZone: tz || undefined,
      }),
    [games, now, team, data?.fetchedAt, tz],
  );

  const teams = useMemo(() => {
    const seen = new Map<string, string>();
    for (const g of games) {
      seen.set(g.away.abbr, g.away.shortName || g.away.abbr);
      seen.set(g.home.abbr, g.home.shortName || g.home.abbr);
    }
    return [...seen.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [games]);

  // Offseason (or an unreachable feed with nothing to show): hide the widget.
  if (failed || (data && state.kind === 'offseason')) return null;

  const featured = state.featured;
  const live = state.kind === 'live';
  const zone = tz || ET_ZONE;

  const featuredMeta = featured
    ? [
        featured.state === 'pre'
          ? formatKickoffShort(featured.dateISO, zone)
          : gameStatusLabel(featured),
        featured.tv,
        featured.spread,
      ].filter((v): v is string => Boolean(v))
    : [];

  const pickTeam = (abbr: string) => saveTeam(abbr || null);

  return (
    <section aria-label="NFL scores" className="relative mt-8 animate-fadeIn">
      <div className="overflow-hidden rounded-2xl border border-[#0aee3c]/25 bg-[#101410] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0aee3c]">
            {live && (
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#0aee3c] opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0aee3c]" />
              </span>
            )}
            {live ? 'Live · ' : ''}NFL{data?.weekLabel ? ` · ${data.weekLabel}` : ''}
          </p>

          <div className="text-right">
            {state.kind === 'stale' && state.staleMinutes !== null ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                Updated {state.staleMinutes} min ago
              </p>
            ) : state.countdown && state.nextKickoff ? (
              <>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                  Next kickoff in
                </p>
                <p className="font-mono text-lg leading-tight font-bold tabular-nums text-[#0aee3c] sm:text-[22px]">
                  {state.countdown}
                </p>
              </>
            ) : featured ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                {featured.state === 'post' ? 'Final' : featured.state === 'in' ? 'Live now' : 'This week'}
              </p>
            ) : null}
          </div>
        </div>

        {featured ? (
          <>
            <p className="mt-1.5 font-serif text-xl leading-tight font-bold text-white/95 sm:text-2xl">
              <TeamLine game={featured} side="away" />
              <span className="mx-1 text-white/35"> @ </span>
              <TeamLine game={featured} side="home" />
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[13px] text-white/55 sm:text-sm">
              {featuredMeta.map((part, i) => (
                <span key={part} className="whitespace-nowrap">
                  {i > 0 && <span className="mr-2 text-white/25">·</span>}
                  {part}
                </span>
              ))}
            </p>

            {state.nextKickoff && state.nextKickoff.id !== featured.id && (
              <p className="mt-1 font-mono text-xs text-white/45">
                Next kickoff: {state.nextKickoff.away.abbr} @ {state.nextKickoff.home.abbr} ·{' '}
                {formatKickoffShort(state.nextKickoff.dateISO, zone)}
              </p>
            )}

            {state.groups.map((group) => (
              <div key={group.key} className="mt-3 min-w-0">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                  {group.label}
                </p>
                <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-x-visible sm:pb-0">
                  {group.games.map((g) => (
                    <span
                      key={g.id}
                      className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs whitespace-nowrap text-white/75"
                    >
                      <span className="font-bold text-white/90">{g.away.abbr}</span> @{' '}
                      <span className="font-bold text-white/90">{g.home.abbr}</span>{' '}
                      <span className="text-white/45">{timeOnly(g.dateISO, zone)}</span>
                      {g.tv && <span className="text-white/45"> · {g.tv}</span>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          <p className="mt-1.5 font-serif text-xl leading-tight font-bold text-white/95 sm:text-2xl">
            Loading scores…
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2 font-mono text-xs text-white/55">
            Your team
            <select
              aria-label="Pick your team"
              value={team ?? ''}
              onChange={(e) => pickTeam(e.target.value)}
              className="max-w-[10rem] rounded-lg border border-white/15 bg-[#161a16] px-2 py-1.5 font-mono text-xs text-white/85"
            >
              <option value="">Pick your team</option>
              {teams.map(([abbr, name]) => (
                <option key={abbr} value={abbr}>
                  {abbr} · {name}
                </option>
              ))}
            </select>
          </label>

          {state.kind === 'stale' && state.staleMinutes !== null && (
            <span className="font-mono text-xs text-white/45">
              Updated {state.staleMinutes} min ago
            </span>
          )}

          <a
            href={ESPN_SCOREBOARD}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0aee3c] px-4 py-2.5 font-mono text-sm font-bold text-black transition-all hover:brightness-110 active:scale-[0.98]"
          >
            {state.ctaLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
