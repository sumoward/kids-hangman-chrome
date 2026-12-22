(function () {
  "use strict";
  var G = window.HangmanGame;
  var state = { subject: "animals", level: "easy", game: null, lastWord: null,
                points: 0, streak: 0, best: 0 };
  var $ = function (id) { return document.getElementById(id); };

  // Score storage: chrome.storage.local in the extension, localStorage elsewhere.
  var store = {
    load: function (done) {
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(["points", "streak", "best", "subject", "level"], done);
      } else {
        try { done(JSON.parse(localStorage.getItem("kids-hangman") || "{}")); }
        catch (e) { done({}); }
      }
    },
    save: function () {
      var data = { points: state.points, streak: state.streak, best: state.best,
                   subject: state.subject, level: state.level };
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set(data);
      } else {
        try { localStorage.setItem("kids-hangman", JSON.stringify(data)); } catch (e) {}
      }
    }
  };

  function buildPickers() {
    var box = $("subjects");
    subjects.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.dataset.subject = s.id;
      b.textContent = s.icon + " " + s.label;
      b.addEventListener("click", function () { state.subject = s.id; newWord(); });
      box.appendChild(b);
    });
    Array.prototype.forEach.call($("levels").children, function (b) {
      b.addEventListener("click", function () { state.level = b.dataset.level; newWord(); });
    });
  }

  function buildKeyboard() {
    var kb = $("keyboard");
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (letter) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = letter; b.dataset.letter = letter;
      b.setAttribute("aria-label", "Guess letter " + letter);
      b.addEventListener("click", function () { onGuess(letter); });
      kb.appendChild(b);
    });
    document.addEventListener("keydown", function (e) {
      if (/^[a-zA-Z]$/.test(e.key)) onGuess(e.key.toUpperCase());
      if ((e.key === "Enter" || e.key === " ") && state.game && state.game.status !== "playing") {
        e.preventDefault(); newWord();
      }
    });
  }

  function newWord() {
    var entry = G.pickWord(wordsFor(state.subject, state.level), state.lastWord);
    state.lastWord = entry[0];
    state.game = G.newGame(entry);
    $("hint").classList.add("hidden");
    render("Pick a letter!");
    store.save();
  }

  function onGuess(letter) {
    if (!state.game) return;
    var result = G.guess(state.game, letter);
    if (!result.accepted) return;
    finishTurn(result.correct ? "Yes! " + letter + " is in the word 🎉"
                               : "No " + letter + " — the picture grows!");
  }

  function finishTurn(message) {
    var game = state.game;
    if (game.status === "won") {
      var pts = G.pointsFor(game);
      state.points += pts; state.streak += 1;
      state.best = Math.max(state.best, state.streak);
      message = "⭐ You did it! The word was " + game.word + " (+" + pts + " points)";
      store.save();
    } else if (game.status === "lost") {
      state.streak = 0; store.save();
      message = "Good try! The word was " + game.word + ". Play again?";
    }
    render(message);
  }

  function render(message) {
    var game = state.game;
    Array.prototype.forEach.call($("subjects").children, function (b) {
      b.classList.toggle("selected", b.dataset.subject === state.subject);
    });
    Array.prototype.forEach.call($("levels").children, function (b) {
      b.classList.toggle("selected", b.dataset.level === state.level);
    });
    $("points").textContent = state.points;
    $("streak").textContent = state.streak;
    $("best").textContent = state.best;
    $("helps").textContent = game.helpsLeft;

    var msg = $("message");
    msg.textContent = message;
    msg.className = game.status === "won" ? "win" : game.status === "lost" ? "lose" : "";

    var wordBox = $("word");
    wordBox.innerHTML = "";
    G.display(game).forEach(function (c, i) {
      var span = document.createElement("span");
      span.textContent = c === "_" ? "" : c;
      if (game.status === "lost" && !game.guessed[game.word[i]]) span.className = "revealed-lost";
      wordBox.appendChild(span);
    });

    Array.prototype.forEach.call(document.querySelectorAll("#scene .piece"), function (p) {
      p.classList.toggle("shown", Number(p.dataset.piece) <= game.wrong);
    });
    $("stars").classList.toggle("hidden", game.status !== "won");
    $("wrong-line").textContent = game.status === "playing"
      ? "Wrong guesses: " + game.wrong + " of " + game.maxWrong
      : game.status === "won" ? "The picture never got finished — well done!"
      : "The picture is finished. Next word?";

    Array.prototype.forEach.call($("keyboard").children, function (b) {
      var letter = b.dataset.letter, used = !!game.guessed[letter];
      b.disabled = used || game.status !== "playing";
      b.className = used ? (game.word.indexOf(letter) !== -1 ? "correct" : "wrong") : "";
    });
    $("new-btn").textContent = game.status === "playing" ? "🔀 New word" : "▶ Play again";
    $("hint-btn").disabled = game.status !== "playing";
    $("help-btn").disabled = game.status !== "playing" || game.helpsLeft <= 0;
  }

  $("hint-btn").addEventListener("click", function () {
    if (!state.game || state.game.status !== "playing") return;
    state.game.hintUsed = true;
    var hint = $("hint");
    hint.textContent = "💡 " + state.game.hint;
    hint.classList.remove("hidden");
  });
  $("help-btn").addEventListener("click", function () {
    var letter = state.game && G.showLetter(state.game);
    if (letter) finishTurn("Here's a letter for you: " + letter);
  });
  $("new-btn").addEventListener("click", newWord);

  buildPickers();
  buildKeyboard();
  store.load(function (saved) {
    ["points", "streak", "best"].forEach(function (k) {
      if (typeof saved[k] === "number") state[k] = saved[k];
    });
    if (saved.subject) state.subject = saved.subject;
    if (saved.level) state.level = saved.level;
    newWord();
  });
})();
