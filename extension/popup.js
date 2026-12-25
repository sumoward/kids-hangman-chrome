(function () {
  "use strict";
  var store = window.HangmanStorage;
  var play = document.getElementById("play");
  var loadVersion = 0;

  async function refresh() {
    var version = ++loadVersion;
    var saved = await store.read();
    if (version !== loadVersion) return;
    if (saved) {
      var stats = store.stats(saved);
      document.getElementById("p-points").textContent = stats.score;
      document.getElementById("p-streak").textContent = stats.streak;
      document.getElementById("p-best").textContent = stats.bestStreak;
    }
    play.disabled = false;
  }

  play.addEventListener("click", function () {
    if (play.disabled) return;
    var url = chrome.runtime.getURL("game.html");
    chrome.tabs.create({ url: url });
    window.close();
  });

  store.watch(refresh);
  refresh();
})();
