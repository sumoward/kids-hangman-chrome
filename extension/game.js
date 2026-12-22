// Pure hangman game logic — no DOM, no Chrome APIs. Unit-tested in tests/.
(function (root) {
  "use strict";
  var MAX_WRONG = 8;

  function pickWord(words, avoid, rng) {
    rng = rng || Math.random;
    if (!words.length) return null;
    var pool = words.filter(function (w) { return w[0] !== avoid; });
    if (!pool.length) pool = words;
    return pool[Math.floor(rng() * pool.length)];
  }

  function newGame(entry) {
    return {
      word: entry[0],
      hint: entry[1],
      guessed: {},          // letter -> true
      wrong: 0,
      maxWrong: MAX_WRONG,
      status: "playing",    // playing | won | lost
      hintUsed: false,
      helpsLeft: 2
    };
  }

  function guess(game, letter) {
    letter = String(letter || "").toUpperCase();
    if (game.status !== "playing" || !/^[A-Z]$/.test(letter) || game.guessed[letter]) {
      return { accepted: false, correct: false };
    }
    game.guessed[letter] = true;
    var correct = game.word.indexOf(letter) !== -1;
    if (!correct) game.wrong += 1;
    if (game.word.split("").every(function (c) { return game.guessed[c]; })) {
      game.status = "won";
    } else if (game.wrong >= game.maxWrong) {
      game.status = "lost";
    }
    return { accepted: true, correct: correct };
  }

  // Reveal one unguessed letter for free; costs a "help", not a wrong guess.
  function showLetter(game, rng) {
    rng = rng || Math.random;
    if (game.status !== "playing" || game.helpsLeft <= 0) return null;
    var hidden = game.word.split("").filter(function (c) { return !game.guessed[c]; });
    if (!hidden.length) return null;
    var letter = hidden[Math.floor(rng() * hidden.length)];
    game.helpsLeft -= 1;
    guess(game, letter);
    return letter;
  }

  function display(game) {
    return game.word.split("").map(function (c) {
      return game.guessed[c] || game.status === "lost" ? c : "_";
    });
  }

  function pointsFor(game) {
    if (game.status !== "won") return 0;
    return 10 + (game.maxWrong - game.wrong) * 5 + (game.hintUsed ? 0 : 5);
  }

  var api = { MAX_WRONG: MAX_WRONG, pickWord: pickWord, newGame: newGame,
              guess: guess, showLetter: showLetter, display: display, pointsFor: pointsFor };
  if (typeof module !== "undefined") module.exports = api;
  root.HangmanGame = api;
})(typeof window !== "undefined" ? window : globalThis);
