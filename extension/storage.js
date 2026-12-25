(function () {
  "use strict";
  var key = "kids-hangman";
  var chromeApi = window.chrome;
  var area = chromeApi && chromeApi.storage && chromeApi.storage.local;
  var statKeys = ["score", "solved", "streak", "bestStreak"];
  var legacyKeys = { score: "points", bestStreak: "best" };
  var keys = statKeys.concat(["points", "best", "subject", "level", "sound", "layout"]);

  function parse(raw) {
    try {
      var value = JSON.parse(raw || "{}");
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch (e) { return {}; }
  }

  function validStat(value) {
    return Number.isFinite(value) && Number.isInteger(value) && value >= 0;
  }

  function stats(saved) {
    return Object.fromEntries(statKeys.map(function (k) {
      var legacy = legacyKeys[k];
      var value = Object.hasOwn(saved, k) ? saved[k] : legacy && saved[legacy];
      return [k, validStat(value) ? value : 0];
    }));
  }

  function read() {
    return new Promise(function (resolve) {
      try {
        if (area) {
          area.get(keys, function (saved) {
            resolve(chromeApi.runtime.lastError || !saved ? null : saved);
          });
        } else {
          resolve(parse(localStorage.getItem(key)));
        }
      } catch (e) { resolve(null); }
    });
  }

  function write(data) {
    return new Promise(function (resolve) {
      try {
        if (area) {
          area.set(data, function () { resolve(!chromeApi.runtime.lastError); });
        } else {
          var current = parse(localStorage.getItem(key));
          localStorage.setItem(key, JSON.stringify(Object.assign(current, data)));
          resolve(true);
        }
      } catch (e) { resolve(false); }
    });
  }

  function serialize(work) {
    return Promise.resolve().then(function () {
      return navigator.locks ? navigator.locks.request(key, work) : work();
    });
  }

  function watch(refresh) {
    if (area) {
      chromeApi.storage.onChanged.addListener(function (changes, namespace) {
        if (namespace === "local" && keys.some(function (k) { return Object.hasOwn(changes, k); })) refresh();
      });
    } else {
      window.addEventListener("storage", function (event) {
        if (event.key === key || event.key === null) refresh();
      });
    }
  }

  window.HangmanStorage = {
    read: read,
    stats: stats,
    save: function (data) { return serialize(function () { return write(data); }).catch(function () { return false; }); },
    watch: watch,
    updateStats: function (change) {
      return serialize(async function () {
        var saved = await read();
        if (!saved) return { stats: null, saved: false };
        var previous = stats(saved);
        var next = change(Object.assign({}, previous));
        return await write(next) ? { stats: next, saved: true } : { stats: previous, saved: false };
      }).catch(function () { return { stats: null, saved: false }; });
    }
  };
})();
