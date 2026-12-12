// Serialises AppMessages: the watch rejects a new one while the previous is still in flight.
var queue = [];
var busy = false;

function pump() {
  if (busy || !queue.length) return;
  busy = true;
  var item = queue.shift();
  Pebble.sendAppMessage(item.msg, function () {
    busy = false;
    pump();
  }, function () {
    busy = false;
    if (item.tries++ < 3) queue.unshift(item);
    setTimeout(pump, 300);
  });
}

function send(msg) {
  queue.push({ msg: msg, tries: 0 });
  pump();
}

module.exports = { send: send };
