// NFL scoreboard parsing for the homepage banner.
// Pure and framework-free so node --test can exercise it; the API route
// (app/api/football/nfl/route.ts) fetches the ESPN scoreboard JSON and
// this module turns it into the shape the banner renders.
//
// ESPN feed (no key): https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard

export type NflGameState = 'pre' | 'in' | 'post';

export interface NflTeam {
  abbr: string;
  name: string;
  shortName: string;
  score: number | null;
  record: string | null;
  winner: boolean;
}

export interface NflGame {
  id: string;
  dateISO: string;
  name: string;
  shortName: string;
  state: NflGameState;
  /** e.g. 'Final', 'Q3 04:12', 'Sun, Dec 21 at 1:00 PM EST' */
  detail: string;
  shortDetail: string;
  period: number | null;
  clock: string | null;
  /** First listed broadcast, e.g. 'Prime Video', 'Netflix', 'Fox'; null when the feed has none. */
  tv: string | null;
  /** Spread line as the feed phrases it, e.g. 'HOU -7'; null when no odds are listed. */
  spread: string | null;
  home: NflTeam;
  away: NflTeam;
}

export interface NflScoreboard {
  weekLabel: string | null;
  seasonLabel: string | null;
  games: NflGame[];
}

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return typeof v === 'object' && v !== null ? (v as UnknownRecord) : null;
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

function parseScore(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function parseTeam(raw: unknown): NflTeam | null {
  const c = asRecord(raw);
  if (!c) return null;
  const team = asRecord(c.team);
  if (!team) return null;
  const records = Array.isArray(c.records) ? c.records : [];
  const overall = records
    .map(asRecord)
    .find((r) => r && (r.name === 'overall' || r.type === 'total'));
  return {
    abbr: asString(team.abbreviation),
    name: asString(team.displayName) || asString(team.name),
    shortName: asString(team.shortDisplayName) || asString(team.abbreviation),
    score: parseScore(c.score),
    record: overall ? asString(overall.summary) || null : null,
    winner: c.winner === true,
  };
}

function parseGame(raw: unknown): NflGame | null {
  const ev = asRecord(raw);
  if (!ev) return null;
  const competitions = Array.isArray(ev.competitions) ? ev.competitions : [];
  const comp = asRecord(competitions[0]);
  if (!comp) return null;
  const competitors = Array.isArray(comp.competitors) ? comp.competitors : [];
  let home: NflTeam | null = null;
  let away: NflTeam | null = null;
  for (const entry of competitors) {
    const rec = asRecord(entry);
    const team = parseTeam(entry);
    if (!rec || !team) continue;
    if (rec.homeAway === 'home') home = team;
    else if (rec.homeAway === 'away') away = team;
  }
  if (!home || !away) return null;

  const broadcasts = Array.isArray(comp.broadcasts) ? comp.broadcasts : [];
  const tvNames = broadcasts.flatMap((b) => {
    const names = asRecord(b)?.names;
    return Array.isArray(names) ? names.filter((n): n is string => typeof n === 'string') : [];
  });
  const odds = Array.isArray(comp.odds) ? comp.odds : [];
  const spreadDetail = odds.map(asRecord).find((o) => o && asString(o.details))?.details;

  const status = asRecord(comp.status) ?? asRecord(ev.status);
  const statusType = status ? asRecord(status.type) : null;
  const rawState = statusType ? asString(statusType.state) : '';
  const state: NflGameState = rawState === 'in' ? 'in' : rawState === 'post' ? 'post' : 'pre';
  const periodRaw = status?.period;
  return {
    id: asString(ev.id),
    dateISO: asString(ev.date),
    name: asString(ev.name),
    shortName: asString(ev.shortName),
    state,
    detail: statusType ? asString(statusType.detail) : '',
    shortDetail: statusType ? asString(statusType.shortDetail) : '',
    period: typeof periodRaw === 'number' ? periodRaw : null,
    clock: status && typeof status.displayClock === 'string' ? status.displayClock : null,
    tv: tvNames[0] ?? null,
    spread: typeof spreadDetail === 'string' && spreadDetail ? spreadDetail : null,
    home,
    away,
  };
}

/** Parse an ESPN NFL scoreboard payload. Tolerates absence: empty games list. */
export function parseScoreboard(json: unknown): NflScoreboard {
  const root = asRecord(json);
  if (!root) return { weekLabel: null, seasonLabel: null, games: [] };
  const events = Array.isArray(root.events) ? root.events : [];
  const games = events.map(parseGame).filter((g): g is NflGame => g !== null);

  const week = asRecord(root.week);
  const season = asRecord(root.season);
  const weekLabel =
    week && typeof week.number === 'number'
      ? `Week ${week.number}`
      : week
        ? asString(week.text) || null
        : null;
  const seasonLabel = season
    ? asString(season.slug).replace(/-/g, ' ') || (typeof season.year === 'number' ? String(season.year) : null)
    : null;
  return { weekLabel, seasonLabel, games };
}

/**
 * Banner ordering: live games first (closest finish first is unknowable,
 * so keep feed order), then upcoming by kickoff, then finals most recent last
 * kickoff first. Feed order is preserved within each group.
 */
export function orderedGames(games: NflGame[]): NflGame[] {
  const live = games.filter((g) => g.state === 'in');
  const pre = games
    .filter((g) => g.state === 'pre')
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const post = games
    .filter((g) => g.state === 'post')
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  return [...live, ...pre, ...post];
}

/** Short status for a game line: 'Q3 · 4:12', 'Final', 'Final/OT', or kickoff detail. */
export function gameStatusLabel(g: NflGame): string {
  if (g.state === 'in') {
    if (g.period !== null && g.clock) return `Q${g.period} · ${g.clock}`;
    return g.shortDetail || g.detail || 'Live';
  }
  if (g.state === 'post') return g.shortDetail || g.detail || 'Final';
  return g.detail || g.shortDetail || 'Upcoming';
}

/** Compact status for ticker/rail lines: ESPN's shortDetail ('12/21 - 8:20 PM EST', 'Final') over the full detail, which is too long to sit inline. */
export function shortGameStatusLabel(g: NflGame): string {
  if (g.state === 'in') return gameStatusLabel(g);
  return g.shortDetail || gameStatusLabel(g);
}

export function isLive(games: NflGame[]): boolean {
  return games.some((g) => g.state === 'in');
}

export const ET_ZONE = 'America/New_York';
const FINAL_HOLD_MS = 12 * 3600_000;
const GAME_LENGTH_MS = 3 * 3600_000;
const STALE_MS = 10 * 60_000;

function toMs(v: Date | number | string): number {
  return v instanceof Date ? v.getTime() : typeof v === 'number' ? v : new Date(v).getTime();
}

/** 'Thu 5:15 PM' in the given zone; ET (the fallback before hydration) is labelled 'ET', never 'EST'. */
export function formatKickoffShort(dateISO: string, timeZone: string = ET_ZONE): string {
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return '';
  const base = new Intl.DateTimeFormat('en-US', {
    weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone,
  }).format(d);
  return timeZone === ET_ZONE ? `${base} ET` : base;
}

/** '1d 10h' beyond a day, '1h 30m' within a day, '45m' in the final hour; null once passed. */
export function formatCountdown(diffMs: number): string | null {
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export function countdownLabel(dateISO: string, now: Date | number | string): string | null {
  return formatCountdown(new Date(dateISO).getTime() - toMs(now));
}

/** Calendar-day label in the given zone; Dec 25 is 'Christmas Day'. */
export function dayLabel(dateISO: string, timeZone: string = ET_ZONE): string {
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', timeZone,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  if (get('month') === 'Dec' && get('day') === '25') return 'Christmas Day';
  return `${get('weekday')}, ${get('month')} ${get('day')}`;
}

export interface GameDayGroup {
  key: string;
  label: string;
  games: NflGame[];
}

export function groupGamesByDay(games: NflGame[], timeZone: string = ET_ZONE): GameDayGroup[] {
  const groups: GameDayGroup[] = [];
  for (const g of games) {
    const label = dayLabel(g.dateISO, timeZone);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.games.push(g);
    else groups.push({ key: `${label}-${g.id}`, label, games: [g] });
  }
  return groups;
}

function winPct(record: string | null): number {
  if (!record) return 0;
  const [w, l, t] = record.split('-').map((n) => Number.parseInt(n, 10));
  if (!Number.isFinite(w) || !Number.isFinite(l)) return 0;
  const total = w + l + (Number.isFinite(t) ? t : 0);
  return total > 0 ? w / total : 0;
}

export function combinedWinPct(g: NflGame): number {
  return winPct(g.away.record) + winPct(g.home.record);
}

export type WidgetKind = 'upcoming' | 'live' | 'final' | 'stale' | 'offseason';

export interface WidgetState {
  kind: WidgetKind;
  featured: NflGame | null;
  nextKickoff: NflGame | null;
  countdown: string | null;
  chips: NflGame[];
  groups: GameDayGroup[];
  ctaLabel: 'Full schedule →' | 'All scores →';
  liveCount: number;
  staleMinutes: number | null;
}

export interface WidgetOptions {
  fetchedAt?: Date | number | string | null;
  timeZone?: string;
}

/**
 * Pure widget state. Featured: the reader's team if set, else a live game,
 * else a final still within 12h of the final whistle (kickoff + ~3h), else
 * the best upcoming matchup by combined win %. Nothing to show is
 * 'offseason' and the widget hides. Live data older than 10 min is 'stale'.
 */
export function widgetState(
  games: NflGame[],
  now: Date | number | string,
  team?: string | null,
  options: WidgetOptions = {},
): WidgetState {
  const nowMs = toMs(now);
  const tz = options.timeZone || ET_ZONE;
  const byDate = [...games].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const live = byDate.filter((g) => g.state === 'in');
  const pre = byDate.filter((g) => g.state === 'pre');
  const recentFinals = byDate
    .filter((g) => g.state === 'post' && nowMs - new Date(g.dateISO).getTime() < GAME_LENGTH_MS + FINAL_HOLD_MS)
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  const pinnedAbbr = team?.trim().toUpperCase() || null;
  const usable = (g: NflGame) => g.state !== 'post' || recentFinals.some((f) => f.id === g.id);
  const pinned = pinnedAbbr
    ? byDate.find((g) => usable(g) && (g.away.abbr.toUpperCase() === pinnedAbbr || g.home.abbr.toUpperCase() === pinnedAbbr)) ?? null
    : null;
  const bestUpcoming = [...pre].sort(
    (a, b) => combinedWinPct(b) - combinedWinPct(a) || a.dateISO.localeCompare(b.dateISO),
  )[0] ?? null;
  const featured = pinned ?? live[0] ?? recentFinals[0] ?? bestUpcoming ?? null;

  const nextKickoff = pre[0] ?? null;
  const fetchedMs = options.fetchedAt != null ? toMs(options.fetchedAt) : null;
  const staleMinutes =
    live.length > 0 && fetchedMs !== null && nowMs - fetchedMs > STALE_MS
      ? Math.floor((nowMs - fetchedMs) / 60_000)
      : null;

  const kind: WidgetKind = !featured
    ? 'offseason'
    : staleMinutes !== null
      ? 'stale'
      : featured.state === 'in'
        ? 'live'
        : featured.state === 'post'
          ? 'final'
          : 'upcoming';

  const chips = pre.filter((g) => g.id !== featured?.id).slice(0, 4);
  return {
    kind,
    featured,
    nextKickoff,
    countdown: nextKickoff ? countdownLabel(nextKickoff.dateISO, nowMs) : null,
    chips,
    groups: groupGamesByDay(chips, tz),
    ctaLabel: live.length > 0 || recentFinals.length > 0 ? 'All scores →' : 'Full schedule →',
    liveCount: live.length,
    staleMinutes,
  };
}

/** Winner's abbreviation once final, else null (ties included). */
export function winnerAbbr(g: NflGame): string | null {
  if (g.state !== 'post') return null;
  if (g.home.winner) return g.home.abbr;
  if (g.away.winner) return g.away.abbr;
  return null;
}
