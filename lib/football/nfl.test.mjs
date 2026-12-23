// NFL scoreboard parsing. Run: npm test (node --test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseScoreboard, orderedGames, gameStatusLabel, isLive, winnerAbbr } from './nfl.ts';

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
});
