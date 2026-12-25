(function () {
  "use strict";
  var G = window.HangmanGame;
  var store = window.HangmanStorage;
  var state = {
    subject: "animals",
    level: "easy",
    game: null,
    lastWord: null,
    stats: store.stats({}),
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

  var speech = window.speechSynthesis;
  var localVoice = null;

  function refreshVoice() {
    var voices = [];
    try {
      if (speech) voices = speech.getVoices().filter(function (voice) {
        return voice.localService === true && /^en(?:-|$)/i.test(voice.lang);
      });
    } catch (e) {}
    localVoice = voices.find(function (voice) {
      return voice.lang.toLowerCase() === navigator.language.toLowerCase();
    }) || voices[0] || null;
    var button = $("speak-btn");
    button.disabled = !localVoice;
    button.textContent = localVoice ? "🗣️ Read aloud" : "Read aloud unavailable offline";
  }

  function speakText(text) {
    if (!localVoice || !text) return;
    try {
      speech.cancel();
      var utt = new SpeechSynthesisUtterance(text);
      utt.voice = localVoice;
      utt.lang = localVoice.lang;
      utt.rate = 0.92;
      speech.speak(utt);
    } catch (e) {}
  }

  function buildPickers() {
    var box = $("subjects");
    allPickerSubjects().forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.dataset.subject = s.id;
      b.textContent = s.icon + " " + s.label;
      b.addEventListener("click", function () {
        state.subject = s.id;
        store.save({ subject: s.id });
        newWord();
      });
      box.appendChild(b);
    });
    Array.prototype.forEach.call($("levels").children, function (b) {
      b.addEventListener("click", function () {
        state.level = b.dataset.level;
        store.save({ level: state.level });
        newWord();
      });
    });
  }

  function buildKeyboard() {
    var kb = $("keyboard");
    var focused = kb.contains(document.activeElement) && document.activeElement.dataset.letter;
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
        if (letter === focused) b.focus();
      });
    });
  }

  function bindGlobalKeys() {
    document.addEventListener("keydown", function (e) {
      var target = document.activeElement;
      if (!state.game || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
          (target && (/^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable))) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        onGuess(e.key.toUpperCase());
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && state.game.status !== "playing") {
        if (target && target.tagName === "BUTTON") return;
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
    $("hint-announcement").textContent = "";
    render("Pick a letter!");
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
      message = "⭐ You did it! The word was " + game.word;
      updateStats(function (stats) {
        stats.score += pts;
        stats.solved += 1;
        stats.streak += 1;
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
        return stats;
      }, message, message + " (+" + pts + " points)");
    } else if (game.status === "lost") {
      message = "Good try! The word was " + game.word + ". Play again?";
      updateStats(function (stats) { stats.streak = 0; return stats; }, message, message);
    }
    render(message, game.status !== "playing");
  }

  function renderStats() {
    $("points").textContent = state.stats.score;
    $("streak").textContent = state.stats.streak;
    $("best").textContent = state.stats.bestStreak;
  }

  async function updateStats(change, message, successMessage, failureMessage) {
    var game = state.game;
    var result = await store.updateStats(change);
    if (result.stats) state.stats = result.stats;
    renderStats();
    var feedback = $("message");
    if (state.game === game && feedback.textContent === message) {
      var next = result.saved ? successMessage : failureMessage || message + " Score couldn't be saved.";
      if (next !== message) feedback.textContent = next;
    }
  }

  function render(message, roundEnded) {
    var game = state.game;
    var focused = document.activeElement;
    Array.prototype.forEach.call($("subjects").children, function (b) {
      var selected = b.dataset.subject === state.subject;
      b.classList.toggle("selected", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
    Array.prototype.forEach.call($("levels").children, function (b) {
      var selected = b.dataset.level === state.level;
      b.classList.toggle("selected", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
    renderStats();
    $("helps").textContent = game.helpsLeft;
    $("sound-btn").textContent = state.sound ? "🔊 Sound" : "🔇 Muted";
    $("sound-btn").setAttribute("aria-pressed", String(state.sound));
    $("layout-btn").textContent = state.layout === "qwerty" ? "QWERTY" : "A–Z";

    var msg = $("message");
    if (msg.textContent !== message) msg.textContent = message;
    msg.className = game.status === "won" ? "win" : game.status === "lost" ? "lose" : "";

    var wordBox = $("word");
    wordBox.innerHTML = "";
    var letters = G.display(game);
    wordBox.setAttribute("aria-label", "Word: " + letters.map(function (c) {
      return c === "_" ? "blank" : c;
    }).join(", "));
    letters.forEach(function (c, i) {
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
    var wrongMessage = game.status === "playing"
      ? "Wrong guesses: " + game.wrong + " of " + game.maxWrong
      : game.status === "won" ? "The picture never got finished — well done!"
      : "The picture is finished. Next word?";
    if ($("wrong-line").textContent !== wrongMessage) $("wrong-line").textContent = wrongMessage;

    var buttons = Array.from(document.querySelectorAll("#keyboard button"));
    buttons.forEach(function (b) {
      var letter = b.dataset.letter, used = !!game.guessed[letter];
      b.disabled = used || game.status !== "playing";
      b.className = used ? (game.word.indexOf(letter) !== -1 ? "correct" : "wrong") : "";
    });
    $("new-btn").textContent = game.status === "playing" ? "🔀 New word" : "▶ Play again";
    $("hint-btn").disabled = game.status !== "playing" || game.hintUsed;
    $("help-btn").disabled = game.status !== "playing" || game.helpsLeft <= 0;
    if (roundEnded) {
      $("new-btn").focus();
    } else if (focused && focused.disabled && (buttons.includes(focused) || focused === $("help-btn"))) {
      var offset = buttons.indexOf(focused) + 1;
      var next = buttons.slice(offset).concat(buttons.slice(0, offset)).find(function (b) { return !b.disabled; });
      (next || $("new-btn")).focus();
    }
  }

  function onClick(id, action) {
    $(id).addEventListener("click", function () {
      if (state.game) action();
    });
  }

  onClick("hint-btn", function () {
    if (state.game.status !== "playing" || state.game.hintUsed) return;
    state.game.hintUsed = true;
    $("hint").textContent = "💡 " + state.game.hint;
    $("hint-box").classList.remove("hidden");
    $("hint-announcement").textContent = "Hint: " + state.game.hint;
    if (document.activeElement === $("hint-btn")) {
      (localVoice ? $("speak-btn") : $("help-btn").disabled ? $("new-btn") : $("help-btn")).focus();
    }
    $("hint-btn").disabled = true;
  });
  onClick("speak-btn", function () {
    if (state.game.hintUsed) speakText(state.game.hint);
  });
  if (speech) speech.addEventListener("voiceschanged", refreshVoice);
  refreshVoice();
  onClick("help-btn", function () {
    var letter = G.showLetter(state.game);
    if (letter) {
      if (state.game.status === "won") playWinSfx();
      else playCorrectSfx();
      finishTurn("Here's a letter for you: " + letter);
    }
  });
  onClick("new-btn", newWord);
  onClick("sound-btn", function () {
    state.sound = !state.sound;
    store.save({ sound: state.sound });
    render($("message").textContent);
    if (state.sound) playCorrectSfx();
  });
  onClick("layout-btn", function () {
    state.layout = state.layout === "az" ? "qwerty" : "az";
    buildKeyboard();
    store.save({ layout: state.layout });
    render($("message").textContent);
  });
  onClick("reset-btn", function () {
    if (!state.resetArmed) {
      state.resetArmed = true;
      $("reset-btn").textContent = "Click again to confirm reset";
      return;
    }
    state.resetArmed = false;
    $("reset-btn").textContent = "Reset score";
    var message = "Resetting score…";
    updateStats(function () { return store.stats({}); }, message, "Score reset — ready for a fresh start!",
                "Couldn't reset the saved score. Try again.");
    render(message);
  });

  var loadVersion = 0;
  async function syncStorage() {
    var version = ++loadVersion;
    var saved = await store.read();
    if (version !== loadVersion || (!saved && state.game)) return;
    saved = saved || {};
    state.stats = store.stats(saved);
    state.sound = typeof saved.sound === "boolean" ? saved.sound : true;
    var layout = saved.layout === "qwerty" ? "qwerty" : "az";
    var layoutChanged = state.layout !== layout;
    state.layout = layout;
    if (!state.game) {
      state.subject = subjectById(saved.subject).id;
      state.level = saved.level === "harder" ? "harder" : "easy";
      buildPickers();
      buildKeyboard();
      newWord();
      document.body.inert = false;
    } else {
      if (layoutChanged) buildKeyboard();
      render($("message").textContent);
    }
  }

  bindGlobalKeys();
  store.watch(syncStorage);
  syncStorage();
})();
