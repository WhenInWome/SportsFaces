// One provider per league. Each turns that league's feed into common game objects:
//
//   { id, league, startMs, state: 'pre'|'live'|'final', status,
//     home: { abbrev, score }, away: { abbrev, score } }
//
// Sources (official league feeds wherever one exists):
//   MLB  statsapi.mlb.com      MLB's own Stats API
//   NHL  api-web.nhle.com      the NHL's own web API (powers nhl.com)
//   NBA  cdn.nba.com           the NBA's own data CDN (powers nba.com)
//   NFL  site.api.espn.com     the NFL has no public API (api.nfl.com needs an nfl.com
//                              session token), so NFL falls back to ESPN's public feed.

var util = require('./util');

var HOSTS = {
  mlb: 'statsapi.mlb.com',
  nhl: 'api-web.nhle.com',
  nba: 'cdn.nba.com',
  nfl: 'site.api.espn.com',
};

function score(value) {
  if (value === undefined || value === null || value === '') return null;
  var n = typeof value === 'object' ? Number(value.value) : Number(value);
  return isFinite(n) ? n : null;
}

// ---------------------------------------------------------------- MLB

function mlbParse(json) {
  var games = [];
  ((json && json.dates) || []).forEach(function (day) {
    (day.games || []).forEach(function (game) {
      var abstract = game.status && game.status.abstractGameState;
      var detailed = (game.status && game.status.detailedState) || '';
      var state = abstract === 'Live' ? 'live' : abstract === 'Final' ? 'final' : 'pre';
      var start = new Date(game.gameDate);
      var line = game.linescore || {};
      var status;
      if (state === 'live') {
        var half = line.inningState || line.inningHalf || '';
        var inning = line.currentInningOrdinal || (line.currentInning ? util.ordinal(line.currentInning) : '');
        status = (half ? half.slice(0, 3) + ' ' : '') + inning;
        if ((half === 'Top' || half === 'Bottom') && typeof line.outs === 'number') {
          status += ' ' + line.outs + (line.outs === 1 ? ' out' : ' outs');
        }
        if (detailed && detailed !== 'In Progress') status = detailed; // "Delayed: Rain"
      } else if (state === 'final') {
        status = detailed === 'Final' || detailed === 'Game Over' ? 'Final' : detailed; // Postponed, ...
        if (status === 'Final' && line.currentInning && line.currentInning !== 9) status += '/' + line.currentInning;
      } else {
        status = util.clockTime(start);
      }
      function side(s) {
        var t = s.team || {};
        return { abbrev: t.abbreviation || '', mlbId: t.id, score: score(s.score) };
      }
      games.push({
        id: 'mlb-' + game.gamePk,
        league: 'mlb',
        startMs: start.getTime(),
        state: state,
        status: status,
        home: side(game.teams.home),
        away: side(game.teams.away),
      });
    });
  });
  return games;
}

function mlbUrl(from, to, live) {
  return 'https://' + HOSTS.mlb + '/api/v1/schedule?sportId=1&startDate=' + util.localDate(from) +
    '&endDate=' + util.localDate(to) + '&hydrate=team' + (live ? ',linescore' : '');
}

var mlb = {
  live: function (now) {
    return util.getJson(mlbUrl(util.addDays(now, -1), now, true)).then(function (json) {
      return json ? mlbParse(json) : null;
    });
  },
  upcoming: function (now) {
    return util.getJson(mlbUrl(now, util.addDays(now, 7), false)).then(function (json) {
      return json ? mlbParse(json) : null;
    });
  },
};

// ---------------------------------------------------------------- NHL

function nhlPeriod(d) {
  if (!d) return '';
  if (d.periodType === 'SO') return 'SO';
  if (d.periodType === 'OT') {
    var extra = d.number - (d.maxRegulationPeriods || 3);
    return extra > 1 ? extra + 'OT' : 'OT';
  }
  return util.ordinal(d.number);
}

function nhlParse(json) {
  return ((json && json.games) || []).map(function (game) {
    var s = game.gameState;
    var scheduleState = game.gameScheduleState || 'OK';
    var state = s === 'LIVE' || s === 'CRIT' ? 'live'
      : s === 'FINAL' || s === 'OFF' || scheduleState !== 'OK' ? 'final' : 'pre';
    var start = new Date(game.startTimeUTC);
    var clock = game.clock || {};
    var period = nhlPeriod(game.periodDescriptor);
    var status;
    if (state === 'live') status = clock.inIntermission ? 'INT after ' + period : (period + ' ' + (clock.timeRemaining || '')).trim();
    else if (state === 'final') {
      var last = game.periodDescriptor && game.periodDescriptor.periodType;
      status = scheduleState !== 'OK' ? (scheduleState === 'PPD' ? 'Postponed' : scheduleState)
        : last === 'OT' || last === 'SO' ? 'Final/' + period : 'Final';
    } else status = util.clockTime(start);
    return {
      id: 'nhl-' + game.id,
      league: 'nhl',
      startMs: start.getTime(),
      state: state,
      status: status,
      home: { abbrev: (game.homeTeam || {}).abbrev || '', score: score((game.homeTeam || {}).score) },
      away: { abbrev: (game.awayTeam || {}).abbrev || '', score: score((game.awayTeam || {}).score) },
    };
  });
}

var nhl = {
  live: function (now) {
    var base = 'https://' + HOSTS.nhl + '/v1/score/';
    return Promise.all([util.getJson(base + util.localDate(util.addDays(now, -1))), util.getJson(base + util.localDate(now))])
      .then(function (days) {
        if (!days[0] && !days[1]) return null;
        return nhlParse(days[0]).concat(nhlParse(days[1]));
      });
  },
  // One call per followed club: the club week schedule is small, the league-wide one isn't.
  upcoming: function (now, abbrevs) {
    return Promise.all(abbrevs.map(function (abbrev) {
      return util.getJson('https://' + HOSTS.nhl + '/v1/club-schedule/' + abbrev + '/week/now');
    })).then(function (weeks) {
      if (weeks.every(function (w) { return !w; })) return null;
      return weeks.reduce(function (all, w) { return all.concat(nhlParse(w)); }, []);
    });
  },
};

// ---------------------------------------------------------------- NBA

function nbaGame(game) {
  var code = Number(game.gameStatus);
  var text = (game.gameStatusText || '').trim();
  var postponed = /^(PPD|Postponed|Cancel)/i.test(text);
  var state = postponed || code === 3 ? 'final' : code === 2 ? 'live' : 'pre';
  var start = new Date(game.gameTimeUTC || game.gameDateTimeUTC);
  var status = state === 'pre' ? util.clockTime(start) : postponed ? 'Postponed' : text;
  function side(t) { t = t || {}; return { abbrev: t.teamTricode || '', score: score(t.score) }; }
  return {
    id: 'nba-' + game.gameId,
    league: 'nba',
    startMs: start.getTime(),
    state: state,
    status: status,
    home: side(game.homeTeam),
    away: side(game.awayTeam),
  };
}

function nbaParseScoreboard(json) {
  return ((json && json.scoreboard && json.scoreboard.games) || []).map(nbaGame);
}

function nbaParseSchedule(json, fromMs, toMs) {
  var out = [];
  ((json && json.leagueSchedule && json.leagueSchedule.gameDates) || []).forEach(function (day) {
    (day.games || []).forEach(function (game) {
      var t = new Date(game.gameDateTimeUTC).getTime();
      if (t >= fromMs && t <= toMs) out.push(nbaGame(game));
    });
  });
  return out;
}

var nba = {
  live: function () {
    return util.getJson('https://' + HOSTS.nba + '/static/json/liveData/scoreboard/todaysScoreboard_00.json')
      .then(function (json) { return json ? nbaParseScoreboard(json) : null; });
  },
  // The season schedule is one big file, so only the next week's games are kept.
  upcoming: function (now) {
    return util.getJson('https://' + HOSTS.nba + '/static/json/staticData/scheduleLeagueV2_1.json')
      .then(function (json) {
        return json ? nbaParseSchedule(json, now.getTime() - 6 * 3600e3, util.addDays(now, 7).getTime()) : null;
      });
  },
};

// ---------------------------------------------------------------- NFL (ESPN fallback)

function nflParse(json) {
  return ((json && json.events) || []).map(function (event) {
    var comp = (event.competitions || [])[0] || {};
    var type = ((comp.status || event.status || {}).type) || {};
    var postponed = /POSTPONED|CANCELED|CANCELLED/.test(type.name || '');
    var state = postponed || type.state === 'post' ? 'final' : type.state === 'in' ? 'live' : 'pre';
    var start = new Date(event.date);
    var status = state === 'pre' ? util.clockTime(start) : postponed ? 'Postponed' : (type.shortDetail || type.detail || '');
    var home = {}, away = {};
    (comp.competitors || []).forEach(function (c) {
      var side = { abbrev: (c.team || {}).abbreviation || '', score: state === 'pre' ? null : score(c.score) };
      if (c.homeAway === 'home') home = side; else away = side;
    });
    return { id: 'nfl-' + event.id, league: 'nfl', startMs: start.getTime(), state: state, status: status, home: home, away: away };
  });
}

function nflUrl(from, to) {
  return 'https://' + HOSTS.nfl + '/apis/site/v2/sports/football/nfl/scoreboard?limit=100&dates=' +
    util.compactDate(from) + '-' + util.compactDate(to);
}

var nfl = {
  live: function (now) {
    return util.getJson(nflUrl(util.addDays(now, -1), now)).then(function (json) { return json ? nflParse(json) : null; });
  },
  upcoming: function (now) {
    return util.getJson(nflUrl(now, util.addDays(now, 7))).then(function (json) { return json ? nflParse(json) : null; });
  },
};

module.exports = {
  HOSTS: HOSTS,
  providers: { mlb: mlb, nhl: nhl, nba: nba, nfl: nfl },
  mlbParse: mlbParse,
  nhlParse: nhlParse,
  nbaParseScoreboard: nbaParseScoreboard,
  nbaParseSchedule: nbaParseSchedule,
  nflParse: nflParse,
};
