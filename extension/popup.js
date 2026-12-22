document.getElementById("play").addEventListener("click", function () {
  var url = chrome.runtime.getURL("game.html");
  chrome.tabs.create({ url: url });
  window.close();
});
