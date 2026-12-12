// Small helpers for reading plugin sources from PebbleKit JS.

var SPORTS_PLUGIN = '685729a8-2505-469e-9515-f688c6960029';

function textOf(payloads) {
  return payloads && payloads.shortText ? payloads.shortText.text : '';
}

function numberOf(payloads) {
  return payloads && payloads.numericValue ? payloads.numericValue.value : 0;
}

function longTextOf(payloads) {
  if (payloads && payloads.longText) return payloads.longText.text;
  return textOf(payloads);
}

function timeOf(payloads) {
  return payloads && payloads.timestamp ? payloads.timestamp.value : 0;
}

/** Resolve with the first envelope's instances, then unsubscribe. Rejects on error or timeout. */
function readOnce(category, item, timeoutMs) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var subscription = null;
    function finish(fn, value) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { if (subscription) subscription.unsubscribe(); } catch (e) {}
      fn(value);
    }
    var timer = setTimeout(function () {
      finish(reject, { code: 'TIMEOUT', message: category + '/' + item + ' did not answer' });
    }, timeoutMs || 20000);
    if (!Pebble.subscribeToSource) {
      finish(reject, { code: 'NO_PLUGINS', message: 'Pebble app has no plugin support (needs 2.0+)' });
      return;
    }
    subscription = Pebble.subscribeToSource({
      category: category,
      item: item,
      onData: function (envelope) { finish(resolve, envelope.instances || []); },
      onError: function (error) { finish(reject, error); },
    });
  });
}

module.exports = {
  SPORTS_PLUGIN: SPORTS_PLUGIN,
  textOf: textOf,
  longTextOf: longTextOf,
  numberOf: numberOf,
  timeOf: timeOf,
  readOnce: readOnce,
};
