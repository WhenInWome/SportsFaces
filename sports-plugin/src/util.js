function pad(n) {
  return n < 10 ? '0' + n : String(n);
}

/** YYYY-MM-DD in the phone's local time zone. */
function localDate(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

/** YYYYMMDD in the phone's local time zone. */
function compactDate(date) {
  return localDate(date).replace(/-/g, '');
}

function addDays(date, days) {
  var copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function ordinal(n) {
  var suffix = ['th', 'st', 'nd', 'rd'];
  var v = n % 100;
  return n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
}

/** "7:10 PM" in the phone's local time. */
function clockTime(date) {
  var h = date.getHours();
  return (h % 12 || 12) + ':' + pad(date.getMinutes()) + (h >= 12 ? ' PM' : ' AM');
}

function getJson(url) {
  return Promise.resolve()
    .then(function () { return fetch(url); })
    .then(function (response) {
      if (!response.ok) {
        console.error('[GameDaySports] HTTP ' + response.status + ' from ' + url);
        return null;
      }
      return response.json();
    })
    .catch(function (e) {
      console.error('[GameDaySports] request to ' + url + ' failed: ' + e);
      return null;
    });
}

module.exports = {
  localDate: localDate,
  compactDate: compactDate,
  addDays: addDays,
  ordinal: ordinal,
  clockTime: clockTime,
  getJson: getJson,
};
