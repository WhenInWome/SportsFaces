// Game Day face, phone side.
//
// Shows your teams' games on the watch, highest-ranked first: live games in your priority order,
// then games about to start, then today's finals. A higher-priority game that goes live takes the
// top card from a lower-priority one. When the game this face was waiting on is
// over, it hands the watch back to your usual face (picked in Game Day Scheduler's settings):
//   - a game it saw live goes final -> wait FINAL_LINGER_MS so you can see the final score;
//   - a game it saw scheduled is postponed/cancelled (final without ever going live) -> right away.
// If you open this face by hand with nothing on, it stays put.

var games = require('./games');
var queue = require('./queue');
var watchState = require('./watch-state');
var sources = require('./sources');

var FINAL_LINGER_MS = 10 * 60 * 1000;
var POSTPONED_LINGER_MS = 60 * 1000;
var MAX_SLOTS = 2;

var sawLive = {}; // game ids seen live during this session
var sawPre = {}; // game ids seen scheduled (not started) during this session
var returnTimer = null;
var lastScore = {}; // game id -> your team's score at the last update
var scoreBuzz = true; // from settings; read when the face starts

function log(message) {
  console.log('[GameDay] ' + message);
}

/** The two highest-ranked games (the plugin's rank already applies your priority order). */
function toShow(list) {
  return list.filter(function (game) { return game.state !== 'none'; }).slice(0, MAX_SLOTS);
}

function render(list) {
  var shown = toShow(list);
  shown.forEach(function (game, slot) {
    queue.send({
      slot: slot,
      label: game.name.toUpperCase(),
      score: game.score,
      status: game.status,
      live: game.live ? 1 : 0,
      color: parseInt(game.color, 16) || 0,
      dark: game.textDark ? 1 : 0,
    });
  });
  // Count goes last so the watch redraws once everything has arrived.
  queue.send({ count: shown.length });
}

/** Your usual face from the plugin's settings, or '' to fall back to "previous app". */
function homeFace() {
  return sources.readOnce('gameday', 'settings', 10000).then(function (instances) {
    var settings = instances[0];
    return settings ? sources.textOf(settings.properties.home_face) : '';
  }, function () { return ''; });
}

function goHome() {
  homeFace().then(function (uuid) {
    var launch = uuid ? watchState.launchApp(uuid) : watchState.launchPreviousApp();
    return launch.then(function (result) {
      log((uuid ? 'launch_app ' + uuid : 'launch_previous_app') +
        (result.ok ? ' ok' : ' failed: ' + result.code + ' ' + result.message));
    });
  });
}

function scheduleReturn(delayMs, why) {
  if (returnTimer) return;
  log(why + ', returning to your usual face in ' + Math.round(delayMs / 60000) + ' min');
  returnTimer = setTimeout(function () { returnTimer = null; goHome(); }, delayMs);
}

function maybeReturn(list) {
  list.forEach(function (game) {
    if (game.live) sawLive[game.id] = true;
    if (game.state === 'pre') sawPre[game.id] = true;
  });
  var anyLive = list.some(function (game) { return game.live; });
  // Another of your games starting within the half hour: stay for it rather than bouncing away.
  var anySoon = list.some(function (game) { return game.rank >= 100 && game.rank < 200; });

  if (anyLive || anySoon) {
    if (returnTimer) { clearTimeout(returnTimer); returnTimer = null; log('another game is on or about to start, staying'); }
    return;
  }
  var finishedOne = list.some(function (game) { return game.state === 'final' && sawLive[game.id]; });
  if (finishedOne) {
    scheduleReturn(FINAL_LINGER_MS, 'game over');
    return;
  }
  var calledOff = list.some(function (game) {
    return game.state === 'final' && sawPre[game.id] && !sawLive[game.id];
  });
  if (calledOff) scheduleReturn(POSTPONED_LINGER_MS, 'game called off');
}

/**
 * Three quick pulses when a followed team's score goes up during a live game. The first update
 * for a game only records the score, so opening the face mid-game doesn't buzz; score
 * corrections downward are ignored.
 */
function checkScores(list) {
  var scored = false;
  list.forEach(function (game) {
    if (!game.id || game.usScore === null) return;
    var before = lastScore[game.id];
    lastScore[game.id] = game.usScore;
    // Final counts too, so a walk-off or overtime winner still buzzes.
    var inPlay = game.live || game.state === 'final';
    if (inPlay && typeof before === 'number' && game.usScore > before) {
      log(game.name + ' scored (' + before + ' -> ' + game.usScore + ')');
      scored = true;
    }
  });
  if (scored && scoreBuzz) queue.send({ scored: 1 });
}

Pebble.addEventListener('ready', function () {
  sources.readOnce('gameday', 'settings', 10000).then(function (instances) {
    var p = (instances[0] || {}).properties || {};
    if (p.score_buzz && p.score_buzz.boolean) scoreBuzz = p.score_buzz.boolean.value !== false;
  }, function () {});
  games.watchGames(function (list) {
    queue.send({ problem: '' });
    render(list);
    checkScores(list);
    maybeReturn(list);
  }, log, function (text) {
    queue.send({ problem: text });
  });
});
