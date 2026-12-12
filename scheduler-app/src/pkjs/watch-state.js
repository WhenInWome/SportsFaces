// Built-in Watch State plugin: opens apps/watchfaces on the watch.
var WATCH_STATE_PLUGIN = '00000000-0000-0000-0001-000000000007';

function launchApp(uuid) {
  return Pebble.invokeAction({ plugin: WATCH_STATE_PLUGIN, action: 'launch_app', args: { uuid: uuid } });
}

function launchPreviousApp() {
  return Pebble.invokeAction({ plugin: WATCH_STATE_PLUGIN, action: 'launch_previous_app', args: {} });
}

module.exports = { launchApp: launchApp, launchPreviousApp: launchPreviousApp };
