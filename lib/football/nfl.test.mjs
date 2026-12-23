// NFL scoreboard parsing. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseScoreboard, orderedGames, gameStatusLabel, shortGameStatusLabel, isLive, winnerAbbr, widgetState, formatKickoffShort, formatCountdown, dayLabel } from './nfl.ts';

function mkGame(id, awayAbbr, homeAbbr, dateISO, state, extra = {}) {
  return {
    id, dateISO, name: `${awayAbbr} at ${homeAbbr}`, shortName: `${awayAbbr} @ ${homeAbbr}`,
    state, detail: extra.detail ?? '', shortDetail: extra.shortDetail ?? '', period: extra.period ?? null, clock: extra.clock ?? null,
    tv: extra.tv ?? null, spread: extra.spread ?? null,
    away: { abbr: awayAbbr, name: awayAbbr, shortName: awayAbbr, score: extra.awayScore ?? null, record: extra.awayRecord ?? null, winner: !!extra.awayWinner },
    home: { abbr: homeAbbr, name: homeAbbr, shortName: homeAbbr, score: extra.homeScore ?? null, record: extra.homeRecord ?? null, winner: !!extra.homeWinner },
  };
}

const FEED = {
  week: { number: 16 },
  season: { year: 2026, slug: 'regular-season' },
  events: [
    {
      id: '1',
      date: '2026-12-20T18:00Z',
      name: 'Kansas City Chiefs at Buffalo Bills',
      shortName: 'KC @ BUF',
      competitions: [{
        broadcasts: [{ market: 'national', names: ['CBS'] }],
        odds: [{ details: 'BUF -3' }],
        status: { period: 3, displayClock: '4:12', type: { state: 'in', detail: '3rd Quarter', shortDetail: 'Q3 4:12' } },
        competitors: [
          { homeAway: 'home', score: '24', winner: false, records: [{ name: 'overall', summary: '10-4' }], team: { abbreviation: 'BUF', displayName: 'Buffalo Bills', shortDisplayName: 'Bills' } },
          { homeAway: 'away', score: '21', winner: false, records: [{ name: 'overall', summary: '9-5' }], team: { abbreviation: 'KC', displayName: 'Kansas City Chiefs', shortDisplayName: 'Chiefs' } },
        ],
      }],
    },
    {
      id: '2',
      date: '2026-12-21T01:20Z',
      name: 'Dallas Cowboys at Philadelphia Eagles',
      shortName: 'DAL @ PHI',
      competitions: [{
        status: { type: { state: 'pre', detail: 'Sun, Dec 21 at 8:20 PM EST', shortDetail: '12/21 - 8:20 PM EST' } },
        competitors: [
          { homeAway: 'home', score: '0', team: { abbreviation: 'PHI', displayName: 'Philadelphia Eagles', shortDisplayName: 'Eagles' } },
          { homeAway: 'away', score: '0', team: { abbreviation: 'DAL', displayName: 'Dallas Cowboys', shortDisplayName: 'Cowboys' } },
        ],
      }],
    },
    {
      id: '3',
      date: '2026-12-20T01:00Z',
      name: 'Green Bay Packers at Chicago Bears',
      shortName: 'GB @ CHI',
      competitions: [{
        status: { type: { state: 'post', detail: 'Final', shortDetail: 'Final' } },
        competitors: [
          { homeAway: 'home', score: '17', winner: false, team: { abbreviation: 'CHI', displayName: 'Chicago Bears', shortDisplayName: 'Bears' } },
          { homeAway: 'away', score: '27', winner: true, team: { abbreviation: 'GB', displayName: 'Green Bay Packers', shortDisplayName: 'Packers' } },
        ],
      }],
    },
  ],
};

describe('parseScoreboard', () => {
  it('parses week, teams, scores and records', () => {
    const sb = parseScoreboard(FEED);
    assert.equal(sb.weekLabel, 'Week 16');
    assert.equal(sb.games.length, 3);
    assert.equal(sb.games[0].home.abbr, 'BUF');
    assert.equal(sb.games[0].home.score, 24);
    assert.equal(sb.games[0].away.score, 21);
    assert.equal(sb.games[0].home.record, '10-4');
    assert.equal(sb.games[0].state, 'in');
    assert.equal(sb.games[0].tv, 'CBS');
    assert.equal(sb.games[0].spread, 'BUF -3');
    assert.equal(sb.games[1].tv, null);
    assert.equal(sb.games[1].spread, null);
  });

  it('tolerates empty and malformed payloads', () => {
    assert.deepEqual(parseScoreboard(null).games, []);
    assert.deepEqual(parseScoreboard({}).games, []);
    assert.deepEqual(parseScoreboard({ events: [{ id: 'x' }] }).games, []);
  });
});

describe('orderedGames and labels', () => {
  it('puts live first, then upcoming, then finals', () => {
    const sb = parseScoreboard(FEED);
    assert.deepEqual(orderedGames(sb.games).map((g) => g.id), ['1', '2', '3']);
    assert.equal(isLive(sb.games), true);
    assert.equal(isLive(sb.games.filter((g) => g.state !== 'in')), false);
  });

  it('labels live, final and upcoming games', () => {
    const sb = parseScoreboard(FEED);
    assert.equal(gameStatusLabel(sb.games[0]), 'Q3 · 4:12');
    assert.equal(gameStatusLabel(sb.games[2]), 'Final');
    assert.match(gameStatusLabel(sb.games[1]), /Dec 21/);
    assert.equal(winnerAbbr(sb.games[2]), 'GB');
    assert.equal(winnerAbbr(sb.games[0]), null);
  });

  it('short label prefers the compact detail so ticker lines stay short', () => {
    const sb = parseScoreboard(FEED);
    // Full pre-game detail is 'Sun, Dec 21 at 8:20 PM EST'; the ticker must
    // use ESPN's compact '12/21 - 8:20 PM EST' instead of spilling.
    assert.equal(shortGameStatusLabel(sb.games[1]), '12/21 - 8:20 PM EST');
    assert.ok(shortGameStatusLabel(sb.games[1]).length < gameStatusLabel(sb.games[1]).length);
    assert.equal(shortGameStatusLabel(sb.games[0]), 'Q3 · 4:12');
    assert.equal(shortGameStatusLabel(sb.games[2]), 'Final');
  });
});

describe('formatting', () => {
  it('kickoff is shown once, short, ET fallback labelled ET and local after hydration', () => {
    assert.equal(formatKickoffShort('2026-12-25T01:15:00Z'), 'Thu 8:15 PM ET');
    assert.equal(formatKickoffShort('2026-12-25T01:15:00Z', 'America/Los_Angeles'), 'Thu 5:15 PM');
    assert.equal(formatKickoffShort('2026-12-25T01:15:00Z', 'America/New_York'), 'Thu 8:15 PM ET');
  });
  it('countdown compacts to days/hours then minutes in the final hour', () => {
    assert.equal(formatCountdown(34 * 3600e3 + 5 * 60e3), '1d 10h');
    assert.equal(formatCountdown(90 * 60e3), '1h 30m');
    assert.equal(formatCountdown(45 * 60e3), '45m');
    assert.equal(formatCountdown(-60e3), null);
  });
  it('labels Dec 25 as Christmas Day', () => {
    assert.equal(dayLabel('2026-12-25T18:00:00Z', 'America/New_York'), 'Christmas Day');
    assert.match(dayLabel('2026-12-25T01:15:00Z', 'America/New_York'), /Dec 24/);
  });
});

describe('widgetState', () => {
  const now = new Date('2026-12-23T12:00:00Z');
  const upcoming = () => [
    mkGame('a', 'HOU', 'PHI', '2026-12-25T01:15:00Z', 'pre', { awayRecord: '5-9', homeRecord: '4-10', tv: 'Prime Video', spread: 'HOU -7' }),
    mkGame('b', 'GB', 'CHI', '2026-12-25T18:00:00Z', 'pre', { awayRecord: '8-6', homeRecord: '11-3' }),
    mkGame('c', 'BUF', 'DEN', '2026-12-25T21:30:00Z', 'pre', { awayRecord: '12-2', homeRecord: '11-3' }),
    mkGame('d', 'LAR', 'SEA', '2026-12-26T01:15:00Z', 'pre', { awayRecord: '9-5', homeRecord: '9-5' }),
    mkGame('e', 'CIN', 'IND', '2026-12-26T21:30:00Z', 'pre', { awayRecord: '6-8', homeRecord: '6-8' }),
  ];

  it('upcoming: best matchup featured, next kickoff separate, Full schedule, chips capped at 4 without featured', () => {
    const s = widgetState(upcoming(), now, null);
    assert.equal(s.kind, 'upcoming');
    assert.equal(s.featured.id, 'c');
    assert.equal(s.nextKickoff.id, 'a');
    assert.equal(s.ctaLabel, 'Full schedule →');
    assert.ok(s.countdown);
    assert.ok(s.chips.length <= 4);
    assert.ok(!s.chips.some((g) => g.id === 'c'));
    assert.ok(s.groups.length >= 1);
  });

  it('pinned team beats best matchup and live', () => {
    const games = [...upcoming(), mkGame('live', 'KC', 'BUF', '2026-12-23T11:00:00Z', 'in', { period: 3, clock: '4:12', awayScore: 21, homeScore: 24 })];
    assert.equal(widgetState(games, now, 'PHI').featured.id, 'a');
    assert.equal(widgetState(games, now, null).featured.id, 'live');
    assert.equal(widgetState(games, now, null).kind, 'live');
    assert.equal(widgetState(games, now, null).ctaLabel, 'All scores →');
  });

  it('final: featured for 12h after the game, then offseason when nothing remains', () => {
    const fin = [mkGame('f', 'GB', 'CHI', '2026-12-23T07:00:00Z', 'post', { awayScore: 27, homeScore: 17, awayWinner: true, shortDetail: 'Final' })];
    const s = widgetState(fin, now, null);
    assert.equal(s.kind, 'final');
    assert.equal(s.featured.id, 'f');
    // A fresh final outranks the next best upcoming matchup for those 12h.
    assert.equal(widgetState([...fin, ...upcoming()], now, null).featured.id, 'f');
    assert.equal(widgetState([...fin, ...upcoming()], now, null).kind, 'final');
    assert.equal(s.ctaLabel, 'All scores →');
    assert.equal(widgetState(fin, new Date('2026-12-25T12:00:00Z'), null).kind, 'offseason');
    assert.equal(widgetState([], now, null).kind, 'offseason');
  });

  it('stale: live data over 10 min old stops being live', () => {
    const games = [mkGame('live', 'KC', 'BUF', '2026-12-23T11:00:00Z', 'in', { period: 3, clock: '4:12', awayScore: 21, homeScore: 24 })];
    const s = widgetState(games, now, null, { fetchedAt: '2026-12-23T11:44:00Z' });
    assert.equal(s.kind, 'stale');
    assert.equal(s.staleMinutes, 16);
    const fresh = widgetState(games, now, null, { fetchedAt: '2026-12-23T11:55:00Z' });
    assert.equal(fresh.kind, 'live');
  });
});
