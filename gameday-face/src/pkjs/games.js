// Reading the Game Day Sports plugin's `gameday/game` source from PebbleKit JS.

var sources = require('./sources');

/** Flatten one source instance into a plain object. */
function gameOf(instance) {
  var p = instance.properties || {};
  return {
    team: instance.instanceId, // e.g. "nhl:COL"
    name: sources.textOf(p.name),
    league: sources.textOf(p.league),
    priority: sources.numberOf(p.priority),
    rank: p.rank ? sources.numberOf(p.rank) : 999,
    color: sources.textOf(p.color) || '444444',
    textDark: !!(p.text_dark && p.text_dark.boolean && p.text_dark.boolean.value),
    state: sources.textOf(p.state) || 'none', // none | pre | live | final
    live: !!(p.live && p.live.boolean && p.live.boolean.value),
    startsAt: sources.timeOf(p.starts_at),
    matchup: sources.textOf(p.matchup),
    score: sources.textOf(p.score),
    status: sources.textOf(p.status),
    usScore: p.us_score ? sources.numberOf(p.us_score) : null,
    id: sources.textOf(p.game_id),
  };
}

var NO_ANSWER_MS = 30 * 1000;

/**
 * Subscribe to every followed team's game; onGames gets them sorted by display rank.
 * onProblem(text) gets a short, watch-sized explanation when scores can't be loaded.
 */
function watchGames(onGames, log, onProblem) {
  onProblem = onProblem || function () {};
  if (!Pebble.subscribeToSource) {
    log('This Pebble app has no plugin support. Update to mobile app 2.0+ (or enable the preview).');
    onProblem('Update the Pebble phone app (plugins need 2.0+)');
    return null;
  }
  var answered = false;
  setTimeout(function () {
    if (!answered) {
      log('gameday/game: no answer after ' + NO_ANSWER_MS / 1000 + ' s');
      onProblem('No answer from Game Day Sports. Is the plugin installed?');
    }
  }, NO_ANSWER_MS);
  return Pebble.subscribeToSource({
    category: 'gameday',
    item: 'game',
    onData: function (envelope) {
      answered = true;
      var list = (envelope.instances || []).map(gameOf);
      list.sort(function (a, b) { return a.rank - b.rank; });
      onGames(list);
    },
    onError: function (error) {
      answered = true;
      onProblem(problemText(error));
      log('gameday/game error ' + error.code + ': ' + error.message +
        (error.code === 'PLUGIN_UNAVAILABLE' ? ' (is Game Day Sports installed?)' : ''));
    },
  });
}

/** Watch-sized wording for the plugin errors someone can fix. */
function problemText(error) {
  switch (error.code) {
    case 'PLUGIN_UNAVAILABLE':
      return 'Game Day Sports missing or offline. Install it and allow its internet permissions.';
    case 'PERMISSION_DENIED':
      return 'Permission denied. Check Game Day permissions in the Pebble app.';
    default:
      return 'Scores unavailable (' + error.code + ')';
  }
}

module.exports = { watchGames: watchGames, gameOf: gameOf, problemText: problemText };
