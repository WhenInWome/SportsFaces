// A fake PebbleKit JS runtime: plugin sources, actions, AppMessages and localStorage.
const path = require('node:path');

const t = (v) => ({ shortText: { text: v } });

function fakeRuntime() {
  const store = {};
  global.localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
  };
  const rt = {
    sub: null, subs: {}, invoked: [], sent: [], listeners: {},
    settings: { teams: ['mlb:COL', 'nhl:COL'], homeFace: '', leadMinutes: 2, scoreBuzz: true },
    upcoming: [], faces: [], catalogue: [],
    actionResult: { ok: true, text: 'ok' },
  };
  const oneShot = {
    'gameday/settings': () => [{ instanceId: 'settings', properties: {
      teams: { longText: { text: rt.settings.teams.join(',') } },
      home_face: t(rt.settings.homeFace),
      lead_minutes: { numericValue: { value: rt.settings.leadMinutes } },
      score_buzz: { boolean: { value: rt.settings.scoreBuzz } },
    } }],
    'gameday/upcoming': () => rt.upcoming,
    'gameday/team': () => rt.catalogue,
    'watch/app': () => rt.faces,
  };
  global.Pebble = {
    subscribeToSource: (opts) => {
      const key = opts.category + '/' + opts.item;
      rt.subs[key] = opts;
      if (key === 'gameday/game') rt.sub = opts;
      if (oneShot[key]) setImmediate(() => opts.onData({ instances: oneShot[key]() }));
      return { unsubscribe() {} };
    },
    invokeAction: (req) => {
      rt.invoked.push(req);
      if (req.action === 'set_settings' && rt.actionResult.ok) Object.assign(rt.settings, req.args);
      return Promise.resolve(rt.actionResult);
    },
    sendAppMessage: (msg, ok) => { rt.sent.push(msg); ok && ok(); },
    addEventListener: (name, fn) => { rt.listeners[name] = fn; },
  };
  return rt;
}

function fresh(mod) {
  const root = path.join(__dirname, '..') + path.sep;
  const testsDir = __dirname + path.sep;
  Object.keys(require.cache).forEach((k) => { if (k.startsWith(root) && !k.startsWith(testsDir)) delete require.cache[k]; });
  return require(path.join(__dirname, '..', mod));
}

async function tick() {
  for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r));
}

/** A gameday/game instance as the plugin serves it. */
function gameInst(team, state, id, o = {}) {
  return {
    instanceId: team,
    properties: Object.assign({
      name: t(o.name || team), team: t(team), league: t(team.split(':')[0]),
      priority: { numericValue: { value: o.priority || 0 } },
      rank: { numericValue: { value: o.rank !== undefined ? o.rank : ({ live: 0, pre: 300, final: 200, none: 900 }[state] + (o.priority || 0)) } },
      color: t(o.color || '6F263D'), text_dark: { boolean: { value: !!o.dark } },
      state: t(state), live: { boolean: { value: state === 'live' } },
      game_id: t(id), score: t(o.score || 'COL 1  DAL 0'), status: t(o.status || '1st 10:00'),
      matchup: t('COL @ DAL'),
    }, o.us !== undefined ? { us_score: { numericValue: { value: o.us } } } : {}, o.props || {}),
  };
}

function upcomingInst(team, name, priority, startsAt, matchup, id) {
  return { instanceId: id, properties: {
    name: t(name), team: t(team), league: t(team.split(':')[0]),
    priority: { numericValue: { value: priority } }, starts_at: { timestamp: { value: startsAt } },
    matchup: t(matchup), game_id: t(id),
  } };
}

module.exports = { fakeRuntime, fresh, tick, gameInst, upcomingInst, t };
