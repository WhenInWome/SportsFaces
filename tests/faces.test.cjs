const test = require('node:test');
const assert = require('node:assert');
const { fakeRuntime, fresh, tick, gameInst } = require('./runtime.cjs');

async function drain(t) {
  t.mock.timers.reset();
  await tick();
}

test('Game Day: top card is the highest-ranked game, in its team color', () => {
  const rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [
    gameInst('nba:DEN', 'live', 'nba-1', { name: 'Nuggets', priority: 2, color: '0E2240' }),
    gameInst('nfl:DEN', 'live', 'nfl-1', { name: 'Broncos', priority: 0, color: 'FB4F14' }),
    gameInst('mlb:COL', 'none', '', { priority: 1 }),
  ] });
  const slots = rt.sent.filter((m) => 'slot' in m);
  assert.equal(slots[0].label, 'BRONCOS');
  assert.equal(slots[0].color, 0xFB4F14);
  assert.equal(slots[1].label, 'NUGGETS');
  assert.deepEqual(rt.sent[rt.sent.length - 1], { count: 2 });
});

test('Game Day: returns to the chosen face 10 min after the final', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const rt = fakeRuntime();
  rt.settings.homeFace = 'face-1';
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1')] });
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'final', 'nhl-1')] });
  t.mock.timers.tick(9 * 60 * 1000);
  assert.equal(rt.invoked.length, 0);
  t.mock.timers.tick(61 * 1000);
  await drain(t);
  assert.deepEqual([rt.invoked[0].action, rt.invoked[0].args.uuid], ['launch_app', 'face-1']);
});

test('Game Day: no usual face set -> previous app', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1')] });
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'final', 'nhl-1')] });
  t.mock.timers.tick(10 * 60 * 1000);
  await drain(t);
  assert.equal(rt.invoked[0].action, 'launch_previous_app');
});

test('Game Day: stays while another followed game is live or about to start', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1')] });
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'final', 'nhl-1'), gameInst('nba:DEN', 'pre', 'nba-1', { rank: 101 })] });
  t.mock.timers.tick(60 * 60 * 1000);
  assert.equal(rt.invoked.length, 0, 'Nuggets tip off soon, so stay');
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'final', 'nhl-1'), gameInst('nba:DEN', 'live', 'nba-1')] });
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'final', 'nhl-1'), gameInst('nba:DEN', 'final', 'nba-1')] });
  t.mock.timers.tick(10 * 60 * 1000);
  await drain(t);
  assert.equal(rt.invoked.length, 1);
});

test('Game Day: postponed game returns after a minute; manual open with nothing on stays', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [gameInst('mlb:COL', 'pre', 'mlb-7', { rank: 100 })] });
  rt.sub.onData({ instances: [gameInst('mlb:COL', 'final', 'mlb-7', { status: 'Postponed' })] });
  t.mock.timers.tick(61 * 1000);
  await drain(t);
  assert.equal(rt.invoked.length, 1);

  t.mock.timers.enable({ apis: ['setTimeout'] });
  rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [gameInst('mlb:COL', 'final', 'mlb-6')] });
  t.mock.timers.tick(60 * 60 * 1000);
  assert.equal(rt.invoked.length, 0);
});

test('Game Day: three quick pulses when a followed team scores', async () => {
  const rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  await tick();
  const buzzes = () => rt.sent.filter((m) => m.scored).length;
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 2 })] });
  assert.equal(buzzes(), 0, 'opening mid-game only records the score');
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 2 })] });
  assert.equal(buzzes(), 0, 'no change, no buzz');
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 3 })] });
  assert.equal(buzzes(), 1, 'goal');
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 2 })] });
  assert.equal(buzzes(), 1, 'goal overturned: no buzz');
  rt.sub.onData({ instances: [
    gameInst('nhl:COL', 'final', 'nhl-1', { us: 3 }),
    gameInst('nba:DEN', 'live', 'nba-1', { us: 50 }),
  ] });
  assert.equal(buzzes(), 2, 'overtime winner still buzzes; first sight of the Nuggets game does not');
  rt.sub.onData({ instances: [gameInst('nba:DEN', 'live', 'nba-1', { us: 52 }), gameInst('mlb:COL', 'live', 'mlb-1', { us: 1 })] });
  rt.sub.onData({ instances: [gameInst('nba:DEN', 'live', 'nba-1', { us: 55 }), gameInst('mlb:COL', 'live', 'mlb-1', { us: 2 })] });
  assert.equal(buzzes(), 4, 'two teams scoring in one update buzz once');
});

test('Game Day: no pulses when the option is off', async () => {
  const rt = fakeRuntime();
  rt.settings.scoreBuzz = false;
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  await tick();
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 0 })] });
  rt.sub.onData({ instances: [gameInst('nhl:COL', 'live', 'nhl-1', { us: 1 })] });
  assert.equal(rt.sent.filter((m) => m.scored).length, 0);
});

test('Game Day: explains on the watch why scores are not loading', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onError({ code: 'PLUGIN_UNAVAILABLE', message: 'not installed' });
  assert.match(rt.sent.find((m) => m.problem).problem, /Game Day Sports missing/);

  rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  t.mock.timers.tick(30 * 1000);
  assert.match(rt.sent.find((m) => m.problem).problem, /No answer from Game Day Sports/);

  rt = fakeRuntime();
  fresh('gameday-face/src/pkjs/index.js');
  rt.listeners.ready();
  rt.sub.onData({ instances: [] });
  t.mock.timers.tick(30 * 1000);
  assert.ok(!rt.sent.some((m) => m.problem), 'data arrived: no problem shown');
  assert.deepEqual(rt.sent[rt.sent.length - 1], { count: 0 });
});
