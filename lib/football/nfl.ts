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

export function isLive(games: NflGame[]): boolean {
  return games.some((g) => g.state === 'in');
}

/** Winner's abbreviation once final, else null (ties included). */
export function winnerAbbr(g: NflGame): string | null {
  if (g.state !== 'post') return null;
  if (g.home.winner) return g.home.abbr;
  if (g.away.winner) return g.away.abbr;
  return null;
}
