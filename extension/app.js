(function () {
  "use strict";
  var G = window.HangmanGame;
  var state = {
    subject: "animals",
    level: "easy",
    game: null,
    lastWord: null,
    points: 0,
    streak: 0,
    best: 0,
    sound: true,
    layout: "az",
    resetArmed: false
  };
  var $ = function (id) { return document.getElementById(id); };

  // Gentle synthesized Web Audio tones (100% offline, zero external files).
  var audioCtx = null;
  function playTone(freq, duration, type, delay) {
    if (!state.sound) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var start = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (e) {}
  }

  function playCorrectSfx() { playTone(587.3, 0.14, "triangle", 0); playTone(784.0, 0.18, "triangle", 0.08); }
  function playWrongSfx() { playTone(220, 0.18, "sine", 0); }
  function playWinSfx() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      playTone(f, 0.22, "triangle", i * 0.09);
    });
  }

  function speakText(text) {
    if (!window.speechSynthesis || !text) return;
    try {
      window.speechSynthesis.cancel();
      var utt = new SpeechSynthesisUtterance(text);
      utt.rate = 0.92;
      window.speechSynthesis.speak(utt);
    } catch (e) {}
  }

  // Score & preferences storage: chrome.storage.local in extension, localStorage elsewhere.
  var store = {
    load: function (done) {
      var keys = ["points", "streak", "best", "subject", "level", "sound", "layout"];
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(keys, done);
      } else {
        try { done(JSON.parse(localStorage.getItem("kids-hangman") || "{}")); }
        catch (e) { done({}); }
      }
    },
    save: function () {
      var data = {
        points: state.points, streak: state.streak, best: state.best,
        subject: state.subject, level: state.level,
        sound: state.sound, layout: state.layout
      };
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set(data);
      } else {
        try { localStorage.setItem("kids-hangman", JSON.stringify(data)); } catch (e) {}
      }
    }
  };

  function buildPickers() {
    var box = $("subjects");
    allPickerSubjects().forEach(function (s) {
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
    kb.innerHTML = "";
    kb.className = state.layout === "qwerty" ? "qwerty" : "";
    var rows = state.layout === "qwerty"
      ? ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
      : ["ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

    rows.forEach(function (rowStr) {
      var container = state.layout === "qwerty" ? document.createElement("div") : kb;
      if (state.layout === "qwerty") {
        container.className = "kb-row";
        kb.appendChild(container);
      }
      rowStr.split("").forEach(function (letter) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = letter; b.dataset.letter = letter;
        b.setAttribute("aria-label", "Guess letter " + letter);
        b.addEventListener("click", function () { onGuess(letter); });
        container.appendChild(b);
      });
    });
  }

  function bindGlobalKeys() {
    document.addEventListener("keydown", function (e) {
      // Never intercept browser shortcuts like Ctrl+R, Ctrl+C, Cmd+T, Alt+...
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        onGuess(e.key.toUpperCase());
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && state.game && state.game.status !== "playing") {
        if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
        e.preventDefault();
        newWord();
      }
    });
  }

  function newWord() {
    var entry = G.pickWord(wordsFor(state.subject, state.level), state.lastWord);
    state.lastWord = entry[0];
    state.game = G.newGame(entry);
    state.resetArmed = false;
    $("reset-btn").textContent = "Reset score";
    $("hint-box").classList.add("hidden");
    render("Pick a letter!");
    store.save();
  }

  function onGuess(letter) {
    if (!state.game) return;
    var result = G.guess(state.game, letter);
    if (!result.accepted) return;
    if (state.game.status === "won") {
      playWinSfx();
    } else if (result.correct) {
      playCorrectSfx();
    } else {
      playWrongSfx();
    }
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
    $("sound-btn").textContent = state.sound ? "🔊 Sound" : "🔇 Muted";
    $("sound-btn").setAttribute("aria-pressed", String(state.sound));
    $("layout-btn").textContent = state.layout === "qwerty" ? "QWERTY" : "A–Z";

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
    $("mouth-happy").classList.toggle("hidden", game.status === "lost");
    $("mouth-sad").classList.toggle("hidden", game.status !== "lost");
    $("stars").classList.toggle("hidden", game.status !== "won");

    var left = Math.max(0, game.maxWrong - game.wrong);
    $("hearts-line").textContent = "♥".repeat(left) + "♡".repeat(game.maxWrong - left);
    $("wrong-line").textContent = game.status === "playing"
      ? "Wrong guesses: " + game.wrong + " of " + game.maxWrong
      : game.status === "won" ? "The picture never got finished — well done!"
      : "The picture is finished. Next word?";

    Array.prototype.forEach.call(document.querySelectorAll("#keyboard button"), function (b) {
      var letter = b.dataset.letter, used = !!game.guessed[letter];
      b.disabled = used || game.status !== "playing";
      b.className = used ? (game.word.indexOf(letter) !== -1 ? "correct" : "wrong") : "";
    });
    $("new-btn").textContent = game.status === "playing" ? "🔀 New word" : "▶ Play again";
    $("hint-btn").disabled = game.status !== "playing" || game.hintUsed;
    $("help-btn").disabled = game.status !== "playing" || game.helpsLeft <= 0;
  }

  $("hint-btn").addEventListener("click", function () {
    if (!state.game || state.game.status !== "playing") return;
    state.game.hintUsed = true;
    $("hint").textContent = "💡 " + state.game.hint;
    $("hint-box").classList.remove("hidden");
    $("hint-btn").disabled = true;
  });
  $("speak-btn").addEventListener("click", function () {
    if (state.game) speakText(state.game.hint);
  });
  if (!window.speechSynthesis) {
    $("speak-btn").classList.add("hidden");
  }
  $("help-btn").addEventListener("click", function () {
    var letter = state.game && G.showLetter(state.game);
    if (letter) {
      if (state.game.status === "won") playWinSfx();
      else playCorrectSfx();
      finishTurn("Here's a letter for you: " + letter);
    }
  });
  $("new-btn").addEventListener("click", newWord);
  $("sound-btn").addEventListener("click", function () {
    state.sound = !state.sound;
    store.save();
    render($("message").textContent);
    if (state.sound) playCorrectSfx();
  });
  $("layout-btn").addEventListener("click", function () {
    state.layout = state.layout === "az" ? "qwerty" : "az";
    buildKeyboard();
    store.save();
    render($("message").textContent);
  });
  $("reset-btn").addEventListener("click", function () {
    if (!state.resetArmed) {
      state.resetArmed = true;
      $("reset-btn").textContent = "Click again to confirm reset";
      return;
    }
    state.points = 0; state.streak = 0; state.best = 0; state.resetArmed = false;
    $("reset-btn").textContent = "Reset score";
    store.save();
    render("Score reset — ready for a fresh start!");
  });

  buildPickers();
  bindGlobalKeys();
  store.load(function (saved) {
    ["points", "streak", "best"].forEach(function (k) {
      if (typeof saved[k] === "number") state[k] = saved[k];
    });
    if (saved.subject) state.subject = saved.subject;
    if (saved.level) state.level = saved.level;
    if (typeof saved.sound === "boolean") state.sound = saved.sound;
    if (saved.layout === "qwerty" || saved.layout === "az") state.layout = saved.layout;
    buildKeyboard();
    newWord();
  });
})();
