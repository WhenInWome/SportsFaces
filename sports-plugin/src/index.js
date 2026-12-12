// Game Day Sports plugin: live games and schedules for any MLB, NHL, NBA and NFL teams,
// ranked by the user's own priority order.
//
// Sources (category `gameday`):
//   gameday/game      one instance per followed team, in priority order, with a display `rank`
//   gameday/upcoming  followed teams' games in roughly the next 7 days, soonest first
//   gameday/settings  followed teams (priority order), the face to return to, lead minutes
//   gameday/team      the full team catalogue, for settings pages
// Action:
//   set_settings { teams: ["nhl:COL", ...], homeFace: "<uuid>", leadMinutes: 2, scoreBuzz: true }

var teams = require('./teams');
var leagues = require('./leagues');
var games = require('./games');

var SETTINGS_KEY = 'gameday.settings.v1';
var DEFAULT_SETTINGS = { teams: ['mlb:COL', 'nhl:COL'], homeFace: '', leadMinutes: 2, scoreBuzz: true };
var LIVE_REFRESH_MS = 30 * 1000;
var IDLE_REFRESH_MS = 5 * 60 * 1000;
var ALL_SOURCES = ['gameday/game', 'gameday/upcoming', 'gameday/settings'];

// ---------------------------------------------------------------- settings

function settings() {
  var saved;
  try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)); } catch (e) { saved = null; }
  var out = {};
  Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
    out[k] = saved && saved[k] !== undefined ? saved[k] : DEFAULT_SETTINGS[k];
  });
  out.teams = (out.teams || []).filter(function (key) { return !!teams.team(key); });
  return out;
}

function applySettings(args) {
  var next = settings();
  if (Array.isArray(args.teams)) {
    var seen = {};
    next.teams = args.teams.map(String).filter(function (key) {
      if (seen[key] || !teams.team(key)) return false;
      seen[key] = true;
      return true;
    });
  }
  if (typeof args.homeFace === 'string') next.homeFace = args.homeFace.toLowerCase();
  if (typeof args.leadMinutes === 'number' && isFinite(args.leadMinutes)) {
    next.leadMinutes = Math.max(0, Math.min(30, Math.round(args.leadMinutes)));
  }
  if (typeof args.scoreBuzz === 'boolean') next.scoreBuzz = args.scoreBuzz;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

/** The leagues the followed teams play in, with the NHL club abbreviations the schedule needs. */
function leaguesFor(followed) {
  var out = {};
  followed.forEach(function (key) {
    var team = teams.team(key);
    if (!team) return;
    (out[team.league] = out[team.league] || []).push(team.abbrev);
  });
  return out;
}

/** Fetch every needed league; a league whose feed fails reports null rather than "no games". */
function fetchAll(kind, now, followed) {
  var needed = leaguesFor(followed);
  var names = Object.keys(needed);
  return Promise.all(names.map(function (league) {
    return leagues.providers[league][kind](now, needed[league]);
  })).then(function (results) {
    var byLeague = {};
    names.forEach(function (league, i) { byLeague[league] = results[i]; });
    return byLeague;
  });
}

function flatten(byLeague) {
  return Object.keys(byLeague).reduce(function (all, league) {
    return all.concat(byLeague[league] || []);
  }, []);
}

// ---------------------------------------------------------------- sources

function serveGames(respond) {
  var now = new Date();
  var followed = settings().teams;
  return fetchAll('live', now, followed).then(function (byLeague) {
    var failed = Object.keys(byLeague).filter(function (l) { return !byLeague[l]; });
    if (followed.length && failed.length === Object.keys(byLeague).length) {
      respond.error('PLUGIN_UNAVAILABLE', 'Couldn\'t reach the score services.');
      return;
    }
    var entries = games.teamGames(flatten(byLeague), followed, now)
      // A team whose league feed failed drops out rather than reporting "no game" by mistake.
      .filter(function (e) { return byLeague[e.team.league]; });
    var anyLive = entries.some(function (e) { return e.game && e.game.state === 'live'; });
    respond.data({
      validUntilMs: Date.now() + (anyLive ? LIVE_REFRESH_MS : IDLE_REFRESH_MS),
      instances: entries.map(function (e) {
        return { instanceId: e.team.key, properties: games.gameProperties(e) };
      }),
    });
  });
}

function serveUpcoming(respond) {
  var now = new Date();
  var followed = settings().teams;
  return fetchAll('upcoming', now, followed).then(function (byLeague) {
    var list = games.upcomingFor(flatten(byLeague), followed, now);
    respond.data({
      validUntilMs: Date.now() + 60 * 60 * 1000,
      instances: list.map(function (e) {
        return { instanceId: e.game.id, properties: games.upcomingProperties(e) };
      }),
    });
  });
}

function serveSettings(respond) {
  var s = settings();
  respond.data({
    instances: [{
      instanceId: 'settings',
      properties: {
        teams: { longText: { text: s.teams.join(',') } },
        home_face: { shortText: { text: s.homeFace } },
        lead_minutes: { numericValue: { value: s.leadMinutes } },
        score_buzz: { boolean: { value: !!s.scoreBuzz } },
      },
    }],
  });
}

function serveCatalogue(respond) {
  respond.data({
    instances: teams.allTeams().map(function (t) {
      return {
        instanceId: t.key,
        properties: {
          name: { shortText: { text: t.city + ' ' + t.name } },
          league: { shortText: { text: t.league } },
          abbrev: { shortText: { text: t.abbrev } },
          color: { shortText: { text: t.color } },
        },
      };
    }),
  });
}

function handleSource(request, respond) {
  switch (request.item) {
    case 'upcoming': return serveUpcoming(respond);
    case 'settings': return serveSettings(respond);
    case 'team': return serveCatalogue(respond);
    default: return serveGames(respond);
  }
}

function handleAction(request, respond) {
  if (request.action !== 'set_settings') {
    respond.error('INVALID_REQUEST', 'Unsupported action: ' + request.action);
    return;
  }
  var next = applySettings(request.args || {});
  Pebble.refreshSources(ALL_SOURCES);
  respond.ok({ text: 'Following ' + next.teams.length + ' teams', refreshed: ALL_SOURCES });
}

if (typeof Pebble !== 'undefined' && Pebble.registerSourceHandler) {
  Pebble.registerSourceHandler(handleSource);
  Pebble.registerActionHandler(handleAction);
}

module.exports = {
  settings: settings,
  applySettings: applySettings,
  handleSource: handleSource,
  handleAction: handleAction,
  leaguesFor: leaguesFor,
};
