const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("../extension/game.js");
const { subjects, allPickerSubjects, subjectById, wordsFor } = require("../extension/words.js");

test("word lists: six subjects + All Mix, valid words and hints, no duplicates per list", () => {
  assert.equal(subjects.length, 6);
  assert.equal(allPickerSubjects().length, 7);
  let total = 0;
  for (const s of subjects) {
    for (const level of ["easy", "harder"]) {
      const words = wordsFor(s.id, level);
      assert.ok(words.length >= 14, s.id + " " + level);
      const seen = new Set();
      for (const [word, hint] of words) {
        total += 1;
        assert.match(word, /^[A-Z]+$/, word);
        assert.ok(hint.length > 3, word + " hint");
        assert.ok(!seen.has(word), "duplicate " + word);
        seen.add(word);
      }
    }
  }
  assert.equal(total, 170);
  assert.equal(subjectById("mix").id, "mix");
  assert.equal(wordsFor("mix", "easy").length + wordsFor("mix", "harder").length, 170);
  const mixed = wordsFor("mix", "easy").concat(wordsFor("mix", "harder"));
  assert.equal(new Set(mixed.map(([word]) => word)).size, 166);
});

test("win path: correct guesses reveal and win, points awarded", () => {
  const g = G.newGame(["CAT", "It says miaow"]);
  assert.deepEqual(G.display(g), ["_", "_", "_"]);
  assert.equal(G.guess(g, "c").correct, true);
  G.guess(g, "A");
  assert.equal(g.status, "playing");
  G.guess(g, "T");
  assert.equal(g.status, "won");
  assert.deepEqual(G.display(g), ["C", "A", "T"]);
  assert.ok(G.pointsFor(g) > 0);
});

test("lose path: eight wrong guesses finish the picture and reveal the word", () => {
  const g = G.newGame(["CAT", "hint"]);
  for (const letter of "BDEFGHIJ") G.guess(g, letter);
  assert.equal(g.wrong, 8);
  assert.equal(g.status, "lost");
  assert.deepEqual(G.display(g), ["C", "A", "T"]);
  assert.equal(G.pointsFor(g), 0);
});

test("repeat and invalid guesses are ignored", () => {
  const g = G.newGame(["DOG", "hint"]);
  G.guess(g, "X");
  assert.equal(G.guess(g, "X").accepted, false);
  assert.equal(G.guess(g, "1").accepted, false);
  assert.equal(G.guess(g, "").accepted, false);
  assert.equal(g.wrong, 1);
});

test("show-a-letter help reveals without a wrong guess, twice only", () => {
  const g = G.newGame(["FROG", "hint"]);
  const first = G.showLetter(g, () => 0);
  assert.ok("FROG".includes(first));
  assert.equal(g.wrong, 0);
  assert.equal(g.helpsLeft, 1);
  G.showLetter(g, () => 0);
  assert.equal(G.showLetter(g, () => 0), null);
});

test("pickWord avoids repeating the last word", () => {
  const words = [["CAT", "h"], ["DOG", "h"]];
  for (let i = 0; i < 20; i++) assert.equal(G.pickWord(words, "CAT")[0], "DOG");
});

test("one guess reveals every occurrence of a repeated letter", () => {
  const g = G.newGame(["EGG", "hint"]);
  assert.deepEqual(G.guess(g, "G"), { accepted: true, correct: true });
  assert.deepEqual(G.display(g), ["_", "G", "G"]);
  assert.equal(g.status, "playing");
  G.guess(g, "E");
  assert.equal(g.status, "won");
});

test("a free letter can finish the round and cannot be used again after winning", () => {
  const g = G.newGame(["EGG", "hint"]);
  G.guess(g, "E");
  assert.equal(G.showLetter(g, () => 0), "G");
  assert.equal(g.status, "won");
  assert.equal(g.helpsLeft, 1);
  assert.equal(G.showLetter(g), null);
});

test("winning awards exact points, including five bonus points for not reading the hint", () => {
  for (const [hintUsed, score] of [[false, 45], [true, 40]]) {
    const g = G.newGame(["CAT", "hint"]);
    g.hintUsed = hintUsed;
    for (const letter of "XYCAT") G.guess(g, letter);
    assert.equal(G.pointsFor(g), score);
  }
});

test("word selection handles empty and single-entry pools", () => {
  const cat = ["CAT", "hint"];
  assert.equal(G.pickWord([], "CAT", () => 0), null);
  assert.equal(G.pickWord([cat], "CAT", () => 0), cat);
});
