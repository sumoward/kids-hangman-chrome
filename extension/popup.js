if (window.chrome && chrome.storage && chrome.storage.local) {
  chrome.storage.local.get(["points", "streak", "best"], function (saved) {
    if (typeof saved.points === "number") document.getElementById("p-points").textContent = saved.points;
    if (typeof saved.streak === "number") document.getElementById("p-streak").textContent = saved.streak;
    if (typeof saved.best === "number") document.getElementById("p-best").textContent = saved.best;
  });
}

document.getElementById("play").addEventListener("click", function () {
  var url = chrome.runtime.getURL("game.html");
  chrome.tabs.create({ url: url });
  window.close();
});
