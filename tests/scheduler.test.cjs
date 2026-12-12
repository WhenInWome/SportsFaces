const test = require('node:test');
const assert = require('node:assert');
const { fakeRuntime, fresh, tick, upcomingInst, t } = require('./runtime.cjs');
const schedule = require('../scheduler-app/src/pkjs/schedule.js');

const NOW = 1_800_000_000;
const g = (id, name, team, priority, offsetMin, matchup) =>
  ({ id, name, team, priority, startsAt: NOW + offsetMin * 60, matchup: matchup || 'DAL @ COL' });

test('plan: simultaneous starts share one wakeup labelled with the higher-priority team', () => {
  const planned = schedule.plan([
    g('nba-1', 'Nuggets', 'nba:DEN', 2, 120, 'LAL @ DEN'),
    g('nhl-1', 'Avalanche', 'nhl:COL', 0, 125, 'COL @ DAL'),
    g('nfl-1', 'Broncos', 'nfl:DEN', 1, 24 * 60, 'KC @ DEN'),
  ], 2, NOW);
  assert.equal(planned.length, 2);
  assert.equal(planned[0].wakeAt, NOW + 120 * 60 - 120, 'wake for the earliest start in the cluster');
  assert.match(planned[0].label, /Avalanche @ DAL \+1$/);
  assert.deepEqual(planned[0].games, ['nba-1', 'nhl-1']);
  assert.match(planned[1].label, /Broncos vs KC$/);
});

test('plan: caps at 7 wakeups, skips anything under a minute away', () => {
  const games = [g('past', 'X', 'nba:DEN', 0, 0.5)];
  for (let i = 0; i < 12; i++) games.push(g('n' + i, 'Nuggets', 'nba:DEN', 0, 60 + i * 60 * 24));
  const planned = schedule.plan(games, 0, NOW);
  assert.equal(planned.length, 7);
  assert.equal(planned[0].games[0], 'n0');
});

test('scheduler: game wakeup books, then opens Game Day', async () => {
  const rt = fakeRuntime();
  const now = Math.floor(Date.now() / 1000);
  rt.upcoming = [upcomingInst('nhl:COL', 'Avalanche', 0, now + 7200, 'DAL @ COL', 'nhl-1')];
  fresh('scheduler-app/src/pkjs/index.js');
  rt.listeners.appmessage({ payload: { hello: 1 } });
  await tick();
  assert.equal(rt.sent[0].when, now + 7200 - 120, 'lead time comes from the plugin settings');
  assert.match(rt.sent[0].label, /Avalanche vs DAL$/);
  assert.deepEqual(rt.sent[1], { commit: 1 });
  assert.equal(rt.invoked.length, 0, 'waits for the watch to confirm');
  rt.listeners.appmessage({ payload: { booked: 1 } });
  assert.deepEqual([rt.invoked[0].action, rt.invoked[0].args.uuid], ['launch_app', '73e5a4f0-f262-46ba-928f-77f732d1dddd']);
});

test('scheduler: opened by hand only books; refresh wakeup returns to the usual face', async () => {
  const rt = fakeRuntime();
  rt.settings.homeFace = 'face-1';
  fresh('scheduler-app/src/pkjs/index.js');
  rt.listeners.appmessage({ payload: { hello: 0 } });
  await tick();
  rt.listeners.appmessage({ payload: { booked: 0 } });
  assert.equal(rt.invoked.length, 0);
  rt.listeners.appmessage({ payload: { hello: 2 } });
  await tick();
  rt.listeners.appmessage({ payload: { booked: 0 } });
  await tick();
  assert.deepEqual([rt.invoked[0].action, rt.invoked[0].args.uuid], ['launch_app', 'face-1']);
});

test('settings page: loads teams/faces, saves ordered teams to the plugin, re-books', async () => {
  const rt = fakeRuntime();
  rt.catalogue = [{ instanceId: 'nfl:DEN', properties: { name: t('Denver Broncos'), league: t('nfl'), color: t('FB4F14') } }];
  rt.faces = [
    { instanceId: 'face-1', properties: { name: t('Big Time'), type: t('watchface') } },
    { instanceId: 'app-1', properties: { name: t('Timer'), type: t('watchapp') } },
    { instanceId: '73e5a4f0-f262-46ba-928f-77f732d1dddd', properties: { name: t('Game Day'), type: t('watchface') } },
  ];
  fresh('scheduler-app/src/pkjs/index.js');
  let reply;
  rt.listeners.configmessage({ data: { type: 'load' }, respond: (r) => { reply = r; } });
  await tick();
  assert.deepEqual(reply.settings.teams, ['mlb:COL', 'nhl:COL']);
  assert.deepEqual(reply.faces, [{ uuid: 'face-1', name: 'Big Time' }]);
  assert.equal(reply.teams[0].key, 'nfl:DEN');

  rt.listeners.configmessage({ data: { type: 'save', teams: ['nfl:DEN', 'nhl:COL'], homeFace: 'face-1', leadMinutes: 5 },
    respond: (r) => { reply = r; } });
  await tick();
  const set = rt.invoked.find((i) => i.action === 'set_settings');
  assert.equal(set.plugin, '685729a8-2505-469e-9515-f688c6960029');
  assert.deepEqual(set.args, { teams: ['nfl:DEN', 'nhl:COL'], homeFace: 'face-1', leadMinutes: 5, scoreBuzz: true });
  assert.equal(reply.ok, true);
  assert.ok(rt.sent.some((m) => 'commit' in m), 're-booked after saving');
});

test('settings page: reports a failed save', async () => {
  const rt = fakeRuntime();
  rt.actionResult = { ok: false, code: 'PERMISSION_DENIED', message: 'not allowed' };
  fresh('scheduler-app/src/pkjs/index.js');
  let reply;
  rt.listeners.configmessage({ data: { type: 'save', teams: [], scoreBuzz: false }, respond: (r) => { reply = r; } });
  assert.equal(rt.invoked[0].args.scoreBuzz, false);
  await tick();
  assert.equal(reply.ok, false);
  assert.match(reply.error, /PERMISSION_DENIED/);
});
