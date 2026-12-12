const test = require('node:test');
const assert = require('node:assert');
const L = require('../src/leagues.js');
const G = require('../src/games.js');
const T = require('../src/teams.js');

const now = new Date(2026, 9, 5, 20, 0); // Mon Oct 5 2026, 8 PM local
const at = (h, m = 0, dayOffset = 0) => new Date(2026, 9, 5 + dayOffset, h, m).toISOString();

// ---------------------------------------------------------------- fixtures

const mlbFeed = (games) => ({ dates: [{ games }] });
const mlbGame = (o = {}) => Object.assign({
  gamePk: 1, gameDate: at(19, 10),
  status: { abstractGameState: 'Live', detailedState: 'In Progress' },
  teams: {
    away: { team: { id: 109, abbreviation: 'AZ' }, score: 2 },
    home: { team: { id: 115, abbreviation: 'COL' }, score: 4 },
  },
  linescore: { currentInning: 7, currentInningOrdinal: '7th', inningState: 'Top', outs: 1 },
}, o);

const nhlGame = (o = {}) => Object.assign({
  id: 2026020001, startTimeUTC: at(19, 0), gameState: 'LIVE', gameScheduleState: 'OK',
  awayTeam: { abbrev: 'COL', score: 3 }, homeTeam: { abbrev: 'DAL', score: 1 },
  periodDescriptor: { number: 2, periodType: 'REG', maxRegulationPeriods: 3 },
  clock: { timeRemaining: '12:34', inIntermission: false },
}, o);

const nbaGame = (o = {}) => Object.assign({
  gameId: '0022600001', gameStatus: 2, gameStatusText: 'Q3 5:21', gameTimeUTC: at(19, 30),
  homeTeam: { teamTricode: 'DEN', score: 88 }, awayTeam: { teamTricode: 'LAL', score: 80 },
}, o);

const nflEvent = (o = {}) => Object.assign({
  id: '401', date: at(18, 15),
  competitions: [{
    status: { type: { state: 'in', name: 'STATUS_IN_PROGRESS', shortDetail: '3rd 5:12' } },
    competitors: [
      { homeAway: 'home', score: '17', team: { abbreviation: 'DEN' } },
      { homeAway: 'away', score: '10', team: { abbreviation: 'KC' } },
    ],
  }],
}, o);

// ---------------------------------------------------------------- catalogue

test('catalogue: 30 MLB, 32 NHL, 30 NBA, 32 NFL; keys are unique', () => {
  assert.equal(T.TEAMS.mlb.length, 30);
  assert.equal(T.TEAMS.nhl.length, 32);
  assert.equal(T.TEAMS.nba.length, 30);
  assert.equal(T.TEAMS.nfl.length, 32);
  const keys = T.allTeams().map((t) => t.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(T.TEAMS.mlb.every((r) => r[4] > 100), 'every MLB team has a statsapi id');
  assert.equal(T.team('mlb:COL').name, 'Rockies');
  assert.equal(T.team('nhl:COL').name, 'Avalanche');
  assert.equal(T.isLight('FFB81C'), true);
  assert.equal(T.isLight('33006F'), false);
});

// ---------------------------------------------------------------- parsers

test('MLB: live inning, extra-inning final, postponed', () => {
  assert.equal(L.mlbParse(mlbFeed([mlbGame()]))[0].status, 'Top 7th 1 out');
  const fin = L.mlbParse(mlbFeed([mlbGame({ status: { abstractGameState: 'Final', detailedState: 'Final' }, linescore: { currentInning: 11 } })]))[0];
  assert.equal(fin.status, 'Final/11');
  const ppd = L.mlbParse(mlbFeed([mlbGame({ status: { abstractGameState: 'Final', detailedState: 'Postponed' }, linescore: {} })]))[0];
  assert.equal(ppd.status, 'Postponed');
});

test('NHL: live, intermission, OT final, postponed', () => {
  assert.equal(L.nhlParse({ games: [nhlGame()] })[0].status, '2nd 12:34');
  assert.equal(L.nhlParse({ games: [nhlGame({ clock: { inIntermission: true } })] })[0].status, 'INT after 2nd');
  assert.equal(L.nhlParse({ games: [nhlGame({ gameState: 'OFF', periodDescriptor: { number: 4, periodType: 'OT' } })] })[0].status, 'Final/OT');
  const ppd = L.nhlParse({ games: [nhlGame({ gameState: 'FUT', gameScheduleState: 'PPD' })] })[0];
  assert.deepEqual([ppd.state, ppd.status], ['final', 'Postponed']);
});

test('NBA: scoreboard live/final/postponed, schedule window', () => {
  const live = L.nbaParseScoreboard({ scoreboard: { games: [nbaGame()] } })[0];
  assert.deepEqual([live.state, live.status, live.home.score], ['live', 'Q3 5:21', 88]);
  const pre = L.nbaParseScoreboard({ scoreboard: { games: [nbaGame({ gameStatus: 1, gameStatusText: '7:30 pm ET' })] } })[0];
  assert.deepEqual([pre.state, pre.status], ['pre', '7:30 PM']);
  const ppd = L.nbaParseScoreboard({ scoreboard: { games: [nbaGame({ gameStatus: 1, gameStatusText: 'PPD' })] } })[0];
  assert.deepEqual([ppd.state, ppd.status], ['final', 'Postponed']);
  const sched = { leagueSchedule: { gameDates: [{ games: [
    Object.assign(nbaGame({ gameStatus: 1 }), { gameDateTimeUTC: at(19, 0, 2) }),
    Object.assign(nbaGame({ gameStatus: 1, gameId: 'x' }), { gameDateTimeUTC: at(19, 0, 30) }),
  ] }] } };
  assert.equal(L.nbaParseSchedule(sched, now.getTime(), now.getTime() + 7 * 86400e3).length, 1);
});

test('NFL (ESPN): live, pre has no score, postponed', () => {
  const g = L.nflParse({ events: [nflEvent()] })[0];
  assert.deepEqual([g.state, g.status, g.home.abbrev, g.home.score, g.away.score], ['live', '3rd 5:12', 'DEN', 17, 10]);
  const pre = L.nflParse({ events: [nflEvent({ competitions: [{ status: { type: { state: 'pre' } }, competitors: nflEvent().competitions[0].competitors }] })] })[0];
  assert.equal(pre.home.score, null);
  const ppd = L.nflParse({ events: [nflEvent({ competitions: [{ status: { type: { state: 'pre', name: 'STATUS_POSTPONED' } }, competitors: [] }] })] })[0];
  assert.deepEqual([ppd.state, ppd.status], ['final', 'Postponed']);
});

// ---------------------------------------------------------------- matching and priority

test('MLB matches by team id even when the feed abbreviation differs (AZ vs ARI)', () => {
  const g = L.mlbParse(mlbFeed([mlbGame()]))[0];
  assert.equal(G.sideOf(g, T.team('mlb:ARI')), 'away');
  assert.equal(G.sideOf(g, T.team('mlb:COL')), 'home');
  assert.equal(G.sideOf(g, T.team('nhl:COL')), null, 'other league never matches');
  assert.equal(G.describe(g, T.team('mlb:COL')).score, 'COL 4  AZ 2');
});

test('priority: higher team ranks first when both are live; live beats soon beats final', () => {
  const games = [
    ...L.nhlParse({ games: [nhlGame()] }),                                      // Avs live
    ...L.nflParse({ events: [nflEvent()] }),                                    // Broncos live
    ...L.nbaParseScoreboard({ scoreboard: { games: [nbaGame({ gameStatus: 3, gameStatusText: 'Final' })] } }), // Nuggets final
  ];
  let ranked = G.teamGames(games, ['nfl:DEN', 'nhl:COL', 'nba:DEN', 'mlb:COL'], now).sort((a, b) => a.rank - b.rank);
  assert.deepEqual(ranked.map((e) => e.team.key), ['nfl:DEN', 'nhl:COL', 'nba:DEN', 'mlb:COL']);
  // Same games, Avalanche moved to the top of the list:
  ranked = G.teamGames(games, ['nhl:COL', 'nfl:DEN', 'nba:DEN'], now).sort((a, b) => a.rank - b.rank);
  assert.equal(ranked[0].team.key, 'nhl:COL');
  // A game starting in 10 minutes outranks today's final but not a live game:
  const soon = L.nhlParse({ games: [nhlGame({ id: 9, gameState: 'FUT', startTimeUTC: new Date(now.getTime() + 600e3).toISOString(), awayTeam: { abbrev: 'VGK' }, homeTeam: { abbrev: 'SEA' } })] });
  ranked = G.teamGames(games.concat(soon), ['nba:DEN', 'nhl:SEA', 'nfl:DEN'], now).sort((a, b) => a.rank - b.rank);
  assert.deepEqual(ranked.map((e) => e.team.key), ['nfl:DEN', 'nhl:SEA', 'nba:DEN']);
});

test('two followed teams playing each other: one entry, under the higher priority', () => {
  const games = L.nhlParse({ games: [nhlGame()] }); // COL @ DAL
  const entries = G.teamGames(games, ['nhl:DAL', 'nhl:COL'], now);
  assert.equal(entries[0].game.id, 'nhl-2026020001');
  assert.equal(entries[1].game, null);
  assert.equal(G.gameProperties(entries[0]).matchup.shortText.text, 'COL @ DAL');
});

test('upcoming: only followed teams, soonest first, ties by priority', () => {
  const t = new Date(now.getTime() + 86400e3).toISOString();
  const games = [
    ...L.nhlParse({ games: [nhlGame({ gameState: 'FUT', startTimeUTC: t })] }),
    ...L.nflParse({ events: [nflEvent({ date: t, competitions: [{ status: { type: { state: 'pre' } }, competitors: nflEvent().competitions[0].competitors }] })] }),
    ...L.nhlParse({ games: [nhlGame({ id: 7, gameState: 'FUT', startTimeUTC: t, awayTeam: { abbrev: 'EDM' }, homeTeam: { abbrev: 'CGY' } })] }),
  ];
  const list = G.upcomingFor(games, ['nfl:DEN', 'nhl:COL'], now);
  assert.deepEqual(list.map((e) => e.team.key), ['nfl:DEN', 'nhl:COL']);
});

// ---------------------------------------------------------------- plugin wiring

function fakePlugin() {
  const store = {};
  global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  global.Pebble = { refreshSources() {} };
  delete require.cache[require.resolve('../src/index.js')];
  return require('../src/index.js');
}

function serve(plugin, item) {
  return new Promise((resolve, reject) => {
    plugin.handleSource({ category: 'gameday', item }, { data: resolve, error: (c, m) => reject(new Error(c + ' ' + m)) });
  });
}

test('plugin: only fetches leagues of followed teams, serves ranked games', async () => {
  const plugin = fakePlugin();
  plugin.applySettings({ teams: ['nfl:DEN', 'nhl:COL', 'bogus:XXX'] });
  assert.deepEqual(plugin.settings().teams, ['nfl:DEN', 'nhl:COL'], 'unknown keys are dropped');
  const hosts = [];
  global.fetch = async (url) => {
    hosts.push(new URL(url).host);
    return { ok: true, json: async () => url.includes('espn') ? { events: [nflEvent()] } : { games: [nhlGame()] } };
  };
  const data = await serve(plugin, 'game');
  assert.deepEqual([...new Set(hosts)].sort(), ['api-web.nhle.com', 'site.api.espn.com']);
  assert.deepEqual(data.instances.map((i) => i.instanceId), ['nfl:DEN', 'nhl:COL']);
  assert.equal(data.instances[0].properties.rank.numericValue.value, 0);
  assert.equal(data.instances[0].properties.color.shortText.text, 'FB4F14');
  assert.ok(data.validUntilMs - Date.now() <= 30000, 'fast refresh while live');
});

test('plugin: a failing league drops its teams instead of claiming "no game"', async () => {
  const plugin = fakePlugin();
  plugin.applySettings({ teams: ['nfl:DEN', 'nhl:COL'] });
  global.fetch = async (url) => url.includes('espn') ? { ok: false, status: 503 } : { ok: true, json: async () => ({ games: [] }) };
  const data = await serve(plugin, 'game');
  assert.deepEqual(data.instances.map((i) => i.instanceId), ['nhl:COL']);
  assert.equal(data.instances[0].properties.state.shortText.text, 'none');
});

test('plugin: set_settings action, settings and catalogue sources', async () => {
  const plugin = fakePlugin();
  let ok;
  plugin.handleAction({ action: 'set_settings', args: { teams: ['nba:DEN', 'nba:DEN', 'mlb:COL'], homeFace: 'ABC', leadMinutes: 99 } },
    { ok: (r) => { ok = r; }, error: () => assert.fail('error') });
  assert.equal(ok.text, 'Following 2 teams');
  const s = await serve(plugin, 'settings');
  const p = s.instances[0].properties;
  assert.equal(p.teams.longText.text, 'nba:DEN,mlb:COL');
  assert.equal(p.home_face.shortText.text, 'abc');
  assert.equal(p.lead_minutes.numericValue.value, 30, 'lead is clamped');
  const cat = await serve(plugin, 'team');
  assert.equal(cat.instances.length, 124);
});

test('scores and the buzz setting are exposed', async () => {
  const live = G.teamGames(L.nhlParse({ games: [nhlGame()] }), ['nhl:COL'], now)[0];
  const props = G.gameProperties(live);
  assert.equal(props.us_score.numericValue.value, 3);
  assert.equal(props.them_score.numericValue.value, 1);
  const pre = G.teamGames(L.nhlParse({ games: [nhlGame({ gameState: 'FUT', awayTeam: { abbrev: 'COL' }, homeTeam: { abbrev: 'DAL' } })] }), ['nhl:COL'], now)[0];
  assert.equal(G.gameProperties(pre).us_score, undefined, 'no score before the game');
  const plugin = fakePlugin();
  assert.equal((await serve(plugin, 'settings')).instances[0].properties.score_buzz.boolean.value, true, 'on by default');
  plugin.applySettings({ scoreBuzz: false });
  assert.equal((await serve(plugin, 'settings')).instances[0].properties.score_buzz.boolean.value, false);
});
