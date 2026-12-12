// Pure scheduling logic, kept separate so it can be unit-tested.
//
// Games that start close together share one wakeup ("a cluster"). That saves wakeup slots and
// sidesteps Pebble's rule that no two wakeups may be within a minute of each other. The Game Day
// face then shows the cluster's games in priority order, so the highest-priority team wins.

var MAX_WAKEUPS = 8;
var GAME_SLOTS = MAX_WAKEUPS - 1; // one slot is kept for the weekly refresh
var CLUSTER_SEC = 15 * 60;
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad(n) { return n < 10 ? '0' + n : String(n); }

function clockTime(date) {
  var h = date.getHours();
  return (h % 12 || 12) + ':' + pad(date.getMinutes()) + (h >= 12 ? 'p' : 'a');
}

/** "LAD @ COL" -> "vs LAD" (home), "COL @ DAL" -> "@ DAL" (away), from the team's point of view. */
function opponent(matchup, abbrev) {
  var parts = (matchup || '').split(' @ ');
  if (parts.length !== 2) return matchup || '';
  return parts[0] === abbrev ? '@ ' + parts[1] : 'vs ' + parts[0];
}

function abbrevOf(teamKey) {
  return (teamKey || '').split(':')[1] || '';
}

/** "Sat 7:00p Avalanche vs DAL" */
function label(game) {
  var when = new Date(game.startsAt * 1000);
  return DAYS[when.getDay()] + ' ' + clockTime(when) + ' ' + game.name + ' ' +
    opponent(game.matchup, abbrevOf(game.team));
}

/**
 * Turn upcoming games into wakeups: group starts within CLUSTER_SEC of each other, wake at the
 * cluster's first start minus the lead time, label it with its highest-priority game, keep at
 * most GAME_SLOTS clusters, soonest first. Wake times under a minute away are skipped (the watch
 * refuses anything within 30 s).
 */
function plan(games, leadMinutes, nowSec) {
  var lead = (leadMinutes || 0) * 60;
  var sorted = games
    .filter(function (g) { return g.startsAt && g.startsAt - lead > nowSec + 60; })
    .sort(function (a, b) { return a.startsAt - b.startsAt || a.priority - b.priority; });

  var clusters = [];
  sorted.forEach(function (g) {
    var last = clusters[clusters.length - 1];
    if (last && g.startsAt - last.firstStart <= CLUSTER_SEC) last.games.push(g);
    else clusters.push({ firstStart: g.startsAt, games: [g] });
  });

  return clusters.slice(0, GAME_SLOTS).map(function (c) {
    var top = c.games.slice().sort(function (a, b) { return a.priority - b.priority; })[0];
    var more = c.games.length - 1;
    return {
      wakeAt: c.firstStart - lead,
      label: label(top) + (more ? ' +' + more : ''),
      games: c.games.map(function (g) { return g.id; }),
    };
  });
}

module.exports = { plan: plan, label: label, opponent: opponent, GAME_SLOTS: GAME_SLOTS, CLUSTER_SEC: CLUSTER_SEC };
