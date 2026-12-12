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

/** Subscribe to every followed team's game; onGames gets them sorted by display rank. */
function watchGames(onGames, log) {
  if (!Pebble.subscribeToSource) {
    log('This Pebble app has no plugin support. Update to mobile app 2.0+ (or enable the preview).');
    return null;
  }
  return Pebble.subscribeToSource({
    category: 'gameday',
    item: 'game',
    onData: function (envelope) {
      var list = (envelope.instances || []).map(gameOf);
      list.sort(function (a, b) { return a.rank - b.rank; });
      onGames(list);
    },
    onError: function (error) {
      log('gameday/game error ' + error.code + ': ' + error.message +
        (error.code === 'PLUGIN_UNAVAILABLE' ? ' (is Game Day Sports installed?)' : ''));
    },
  });
}

module.exports = { watchGames: watchGames, gameOf: gameOf };
