// Picks each followed team's game and ranks them with the user's priority order.

var teams = require('./teams');
var util = require('./util');

/** Does this game involve the team? MLB matches on team id (its feed's abbreviations differ, e.g. AZ). */
function sideOf(game, team) {
  function is(side) {
    if (!side) return false;
    if (team.league === 'mlb') return side.mlbId === team.mlbId;
    return side.abbrev === team.abbrev;
  }
  if (game.league !== team.league) return null;
  if (is(game.home)) return 'home';
  if (is(game.away)) return 'away';
  return null;
}

/**
 * The team's most relevant game: in progress, else today's not-yet-started, else today's final.
 * Last night's final stops counting at midnight; a game still live past midnight still counts.
 */
function pickForTeam(games, team, now) {
  var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  var order = { live: 0, pre: 1, final: 2 };
  var candidates = games.filter(function (g) {
    return sideOf(g, team) && (g.state === 'live' || g.startMs >= todayStart);
  });
  candidates.sort(function (a, b) {
    if (order[a.state] !== order[b.state]) return order[a.state] - order[b.state];
    return a.state === 'final' ? b.startMs - a.startMs : a.startMs - b.startMs;
  });
  return candidates[0] || null;
}

function describe(game, team) {
  var side = sideOf(game, team);
  var us = game[side];
  var them = game[side === 'home' ? 'away' : 'home'];
  var opp = them.abbrev || '???';
  var matchup = side === 'home' ? opp + ' @ ' + team.abbrev : team.abbrev + ' @ ' + opp;
  var scoreLine = us.score === null || us.score === undefined || game.state === 'pre'
    ? matchup : team.abbrev + ' ' + us.score + '  ' + opp + ' ' + them.score;
  return {
    matchup: matchup, score: scoreLine, opponent: opp, home: side === 'home',
    usScore: us.score, themScore: them.score,
  };
}

var SOON_MS = 30 * 60 * 1000;

/**
 * Display rank (lower = show first). Priority is the team's position in the user's list.
 *   0xx  live games
 *   1xx  games starting within 30 minutes (or late to start)
 *   2xx  today's finals
 *   3xx  later today
 *   9xx  no game
 * So a higher-priority game that goes live takes over from a lower-priority one already on screen,
 * and when two games start together the higher-priority team is shown first.
 */
function rankOf(game, priority, nowMs) {
  if (!game) return 900 + priority;
  if (game.state === 'live') return priority;
  if (game.state === 'pre' && game.startMs - nowMs <= SOON_MS) return 100 + priority;
  if (game.state === 'final') return 200 + priority;
  return 300 + priority;
}

/**
 * When two followed teams play each other, show that game once, under the higher-priority team.
 * Returns one entry per followed team (in priority order), with `game` null where it has none.
 */
function teamGames(games, followed, now) {
  var claimed = {};
  return followed.map(function (key, priority) {
    var team = teams.team(key);
    if (!team) return null;
    var game = pickForTeam(games, team, now);
    if (game && claimed[game.id]) game = null;
    if (game) claimed[game.id] = true;
    return { team: team, priority: priority, game: game, rank: rankOf(game, priority, now.getTime()) };
  }).filter(Boolean);
}

/** Upcoming games for followed teams, soonest first, each attributed to its highest-priority team. */
function upcomingFor(games, followed, now) {
  var seen = {};
  var out = [];
  followed.forEach(function (key, priority) {
    var team = teams.team(key);
    if (!team) return;
    games.forEach(function (g) {
      if (seen[g.id] || !sideOf(g, team) || g.state === 'final') return;
      if (g.startMs < now.getTime() - 6 * 3600e3) return;
      seen[g.id] = true;
      out.push({ game: g, team: team, priority: priority });
    });
  });
  return out.sort(function (a, b) {
    return a.game.startMs - b.game.startMs || a.priority - b.priority;
  });
}

function text(value) {
  return { shortText: { text: String(value) } };
}

function gameProperties(entry) {
  var team = entry.team;
  var props = {
    name: text(team.name),
    team: text(team.key),
    league: text(team.league),
    priority: { numericValue: { value: entry.priority } },
    rank: { numericValue: { value: entry.rank } },
    color: text(team.color),
    text_dark: { boolean: { value: teams.isLight(team.color) } },
  };
  var game = entry.game;
  if (!game) {
    props.state = text('none');
    props.live = { boolean: { value: false } };
    props.matchup = text('');
    props.score = text('');
    props.status = text('No game today');
    props.game_id = text('');
    return props;
  }
  var d = describe(game, team);
  props.state = text(game.state);
  props.live = { boolean: { value: game.state === 'live' } };
  props.starts_at = { timestamp: { value: Math.floor(game.startMs / 1000) } };
  props.matchup = text(d.matchup);
  props.score = text(d.score);
  props.status = text(game.status);
  props.game_id = text(game.id);
  // Numeric scores let apps spot a goal/run/basket/touchdown by your team.
  if (typeof d.usScore === 'number' && game.state !== 'pre') {
    props.us_score = { numericValue: { value: d.usScore } };
    props.them_score = { numericValue: { value: d.themScore || 0 } };
  }
  return props;
}

function upcomingProperties(entry) {
  var d = describe(entry.game, entry.team);
  return {
    name: text(entry.team.name),
    team: text(entry.team.key),
    league: text(entry.team.league),
    priority: { numericValue: { value: entry.priority } },
    starts_at: { timestamp: { value: Math.floor(entry.game.startMs / 1000) } },
    matchup: text(d.matchup),
    game_id: text(entry.game.id),
  };
}

module.exports = {
  sideOf: sideOf,
  pickForTeam: pickForTeam,
  describe: describe,
  rankOf: rankOf,
  teamGames: teamGames,
  upcomingFor: upcomingFor,
  gameProperties: gameProperties,
  upcomingProperties: upcomingProperties,
  localDate: util.localDate,
};
