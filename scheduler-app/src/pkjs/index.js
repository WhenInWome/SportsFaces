// Game Day Scheduler, phone side.
//
// Every time the watch app runs (opened by hand, or woken by one of its own wakeups) this:
//   1. reads upcoming games for your teams from the Game Day Sports plugin,
//   2. sends the watch a list of wake times so it can (re)book its wakeups,
//   3. if the watch was woken for a game, opens the Game Day face;
//      if it was woken for the weekly refresh, goes back to your usual face.
//
// Settings (teams in priority order, usual face, lead time) live in the plugin, so the Game Day
// face sees the same ones. This app's settings page edits them.

var sources = require('./sources');
var schedule = require('./schedule');
var queue = require('./queue');
var watchState = require('./watch-state');

var GAMEDAY_FACE_UUID = '73e5a4f0-f262-46ba-928f-77f732d1dddd';
var REASON = { USER: 0, GAME: 1, REFRESH: 2 };

var launchReason = null;
var syncing = false;

function log(m) { console.log('[Scheduler] ' + m); }

/** { teams: [keys], homeFace, leadMinutes, scoreBuzz } from the plugin. */
function readSettings() {
  return sources.readOnce('gameday', 'settings').then(function (instances) {
    var p = (instances[0] || {}).properties || {};
    var csv = sources.longTextOf(p.teams);
    return {
      teams: csv ? csv.split(',') : [],
      homeFace: sources.textOf(p.home_face),
      leadMinutes: sources.numberOf(p.lead_minutes),
      scoreBuzz: !p.score_buzz || !p.score_buzz.boolean || p.score_buzz.boolean.value !== false,
    };
  });
}

function upcomingOf(instance) {
  var p = instance.properties || {};
  return {
    id: sources.textOf(p.game_id) || instance.instanceId,
    team: sources.textOf(p.team),
    name: sources.textOf(p.name),
    priority: sources.numberOf(p.priority),
    startsAt: sources.timeOf(p.starts_at),
    matchup: sources.textOf(p.matchup),
  };
}

/** Read the schedule and send it to the watch. Resolves with the plan that was sent. */
function sync() {
  if (syncing) return Promise.resolve(null);
  syncing = true;
  return Promise.all([readSettings(), sources.readOnce('gameday', 'upcoming')]).then(function (results) {
    var planned = schedule.plan(results[1].map(upcomingOf), results[0].leadMinutes, Math.floor(Date.now() / 1000));
    planned.forEach(function (entry, idx) {
      queue.send({ idx: idx, when: entry.wakeAt, label: entry.label });
    });
    // `commit` tells the watch the list is complete: cancel old wakeups and book these.
    queue.send({ commit: planned.length });
    log('sent ' + planned.length + ' wakeups');
    syncing = false;
    return planned;
  }, function (error) {
    syncing = false;
    log('schedule unavailable: ' + error.code + ' ' + error.message);
    queue.send({ error: 'No schedule: ' + (error.code === 'PLUGIN_UNAVAILABLE' ? 'is Game Day Sports installed?' : error.code) });
    return null;
  });
}

function goHome() {
  return readSettings().then(function (s) { return s.homeFace; }, function () { return ''; })
    .then(function (home) {
      return home ? watchState.launchApp(home) : watchState.launchPreviousApp();
    });
}

/** After the watch confirms its wakeups are booked, finish what this launch was for. */
function afterBooked() {
  if (launchReason === REASON.GAME) {
    log('game time, opening Game Day');
    watchState.launchApp(GAMEDAY_FACE_UUID).then(function (r) {
      if (!r.ok) log('launch_app failed: ' + r.code + ' ' + r.message);
    });
  } else if (launchReason === REASON.REFRESH) {
    goHome();
  }
  launchReason = null;
}

Pebble.addEventListener('appmessage', function (e) {
  var p = e.payload || {};
  if (p.hello !== undefined) {
    launchReason = p.hello;
    log('watch says hello (reason ' + launchReason + ')');
    sync();
  }
  if (p.booked !== undefined) {
    log('watch booked ' + p.booked + ' wakeups');
    afterBooked();
  }
});

// ---------------------------------------------------------------- settings page

function watchfaces() {
  return sources.readOnce('watch', 'app').then(function (instances) {
    return instances
      .filter(function (i) { return sources.textOf((i.properties || {}).type) === 'watchface'; })
      .map(function (i) { return { uuid: i.instanceId, name: sources.textOf(i.properties.name) || i.instanceId }; })
      .filter(function (f) { return f.uuid !== GAMEDAY_FACE_UUID; });
  }, function (error) {
    log('could not list watchfaces: ' + error.code);
    return [];
  });
}

function catalogue() {
  return sources.readOnce('gameday', 'team').then(function (instances) {
    return instances.map(function (i) {
      var p = i.properties || {};
      return { key: i.instanceId, name: sources.textOf(p.name), league: sources.textOf(p.league), color: sources.textOf(p.color) };
    });
  });
}

Pebble.addEventListener('configmessage', function (e) {
  var message = e.data || {};
  if (message.type === 'load') {
    Promise.all([readSettings(), catalogue(), watchfaces()]).then(function (r) {
      e.respond({ settings: r[0], teams: r[1], faces: r[2] });
    }, function (error) {
      e.respond({ error: 'Game Day Sports plugin not available (' + error.code + ').' });
    });
  } else if (message.type === 'save') {
    Pebble.invokeAction({
      plugin: sources.SPORTS_PLUGIN,
      action: 'set_settings',
      args: { teams: message.teams || [], homeFace: message.homeFace || '', leadMinutes: Number(message.leadMinutes) || 0,
        scoreBuzz: message.scoreBuzz !== false },
    }).then(function (result) {
      if (!result.ok) {
        e.respond({ ok: false, error: result.code + ': ' + result.message });
        return null;
      }
      return sync().then(function (planned) { e.respond({ ok: true, planned: planned || [] }); });
    });
  }
});

if (typeof module !== 'undefined') module.exports = { readSettings: readSettings, upcomingOf: upcomingOf };
