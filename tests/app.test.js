const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const tick = () => new Promise(setImmediate);

function storage(initial = {}, mode = "chrome") {
  const data = { ...initial };
  const clients = [];
  const writes = [];
  const reads = [];
  let raw = JSON.stringify(data);
  let tail = Promise.resolve();
  const control = { data, writes, reads };
  control.attach = (emit) => {
    const runtime = { getURL: (file) => "chrome-extension://test/" + file };
    const client = { emit };
    clients.push(client);
    return {
      locks: {
        request(name, task) {
          const result = tail.then(task);
          tail = result.catch(() => {});
          return result;
        }
      },
      ...(mode === "chrome" ? {
        chrome: {
          runtime,
          tabs: { create: (info) => { client.opened = info.url; } },
          storage: {
            onChanged: { addListener: (listener) => { client.changed = listener; } },
            local: {
              get(keys, cb) {
                if (control.throwRead) throw new Error("read failed");
                const respond = () => {
                  if (control.failRead) runtime.lastError = { message: "read failed" };
                  cb(control.failRead ? undefined : { ...data });
                  delete runtime.lastError;
                };
                if (control.deferRead) reads.push(respond);
                else queueMicrotask(respond);
              },
              set(values, cb) {
                if (control.throwWrite) throw new Error("write failed");
                if (control.failWrite) {
                  runtime.lastError = { message: "write failed" };
                  cb();
                  delete runtime.lastError;
                  return;
                }
                const changes = {};
                for (const [key, value] of Object.entries(values)) {
                  if (data[key] !== value) changes[key] = { oldValue: data[key], newValue: value };
                }
                writes.push({ ...values });
                Object.assign(data, values);
                cb();
                if (Object.keys(changes).length) {
                  for (const tab of clients) queueMicrotask(() => tab.changed(changes, "local"));
                }
              }
            }
          }
        }
      } : {
        localStorage: {
          getItem() {
            if (control.throwRead) throw new Error("read failed");
            return control.corrupt ? "not JSON" : raw;
          },
          setItem(key, value) {
            if (control.throwWrite) throw new Error("write failed");
            const oldValue = raw;
            control.corrupt = false;
            raw = value;
            Object.assign(data, JSON.parse(raw));
            for (const tab of clients) if (tab !== client) tab.emit("storage", { key, oldValue, newValue: value });
          }
        }
      }),
      client
    };
  };
  return control;
}

function open(shared, { page = "game", voices = [], language = "en-IE" } = {}) {
  const src = path.join(__dirname, "..", "extension");
  const html = fs.readFileSync(path.join(src, page + ".html"), "utf8");
  const docListeners = {};
  const windowListeners = {};
  const speechListeners = {};
  const spoken = [];
  const document = {
    activeElement: undefined,
    addEventListener: (event, cb) => { docListeners[event] = cb; },
    createElement: (tag) => node(tag),
    getElementById: (id) => ids[id],
    querySelectorAll: (selector) => selector === "#keyboard button" ? letters() : []
  };
  function node(tag = "div", textContent = "", disabled = false) {
    const events = {};
    const attributes = {};
    const el = {
      tagName: tag.toUpperCase(), textContent, disabled, dataset: {}, children: [],
      set innerHTML(value) { assert.equal(value, ""); this.children.length = 0; },
      classList: { add() {}, remove() {}, toggle() {} },
      contains(child) { return this.children.some((el) => el === child || el.contains(child)); },
      appendChild(child) { this.children.push(child); },
      setAttribute(key, value) { attributes[key] = value; },
      getAttribute(key) { return attributes[key]; },
      addEventListener(event, cb) { events[event] = cb; },
      click() { events.click?.(); },
      focus() { document.activeElement = this; }
    };
    return el;
  }
  const ids = {};
  for (const [, tag, id, ending, label] of html.matchAll(/<(\w+)\s+[^>]*?id="([^"]+)"([^>]*)>([^<]*)/g)) {
    ids[id] = node(tag, label, /\bdisabled\b/.test(ending));
  }
  document.body = node("body");
  document.body.inert = /<body inert>/.test(html);
  document.activeElement = document.body;
  if (ids.levels) {
    for (const [, level] of html.matchAll(/data-level="([^"]+)"/g)) {
      const button = node("button");
      button.dataset.level = level;
      ids.levels.appendChild(button);
    }
  }
  const letters = () => ids.keyboard.children.flatMap((child) => child.tagName === "BUTTON" ? [child] : child.children);
  const { locks, client, ...apis } = shared.attach((name, event) => windowListeners[name]?.(event));
  const context = vm.createContext({
    ...apis,
    document,
    navigator: { language, locks },
    addEventListener(name, cb) { windowListeners[name] = cb; },
    close() {},
    speechSynthesis: {
      getVoices: () => voices,
      addEventListener: (event, cb) => { speechListeners[event] = cb; },
      speak: (utterance) => spoken.push(utterance),
      cancel() {}
    },
    SpeechSynthesisUtterance: function (text) { this.text = text; }
  });
  context.window = context;
  vm.runInContext("Math.random = () => 0;", context);
  for (const [, script] of html.matchAll(/<script src="([^"]+)"/g)) {
    vm.runInContext(fs.readFileSync(path.join(src, script), "utf8"), context, { filename: script });
  }
  return {
    ids, document, html, spoken, client,
    voiceChange(next) { voices = next; speechListeners.voiceschanged(); },
    letter: (letter) => letters().find((el) => el.dataset.letter === letter),
    key(key, modifiers) { docListeners.keydown({ key, preventDefault() {}, ...modifiers }); },
    reset() { ids["reset-btn"].click(); ids["reset-btn"].click(); }
  };
}

test("reset requires a second click before clearing the score", async () => {
  const shared = storage({ score: 50, solved: 1, streak: 1, bestStreak: 1 });
  const tab = open(shared);
  await tick();
  const reset = tab.ids["reset-btn"];

  reset.click();
  await tick();
  assert.equal(reset.textContent, "Click again to confirm reset");
  assert.equal(tab.ids.points.textContent, 50);
  assert.deepEqual(shared.writes, []);

  reset.click();
  await tick();
  assert.equal(reset.textContent, "Reset score");
  assert.equal(tab.ids.points.textContent, 0);
  assert.deepEqual(shared.data, { score: 0, solved: 0, streak: 0, bestStreak: 0 });
});

test("a reset and preference change sync across Chrome tabs and the popup without restoring old stats", async () => {
  const shared = storage({ points: 55, streak: 1, best: 2 });
  const a = open(shared);
  const b = open(shared);
  const popup = open(shared, { page: "popup" });
  await tick();
  assert.equal(b.ids.points.textContent, 55);
  assert.equal(popup.ids["p-best"].textContent, 2);
  a.reset();
  b.ids["sound-btn"].click();
  await tick();
  assert.deepEqual(shared.writes, [{ score: 0, solved: 0, streak: 0, bestStreak: 0 }, { sound: false }]);
  assert.equal(b.ids.points.textContent, 0);
  assert.equal(a.ids["sound-btn"].getAttribute("aria-pressed"), "false");
  assert.equal(popup.ids["p-points"].textContent, 0);
  b.ids["layout-btn"].click();
  await tick();
  assert.equal(a.ids.keyboard.className, "qwerty");
});

test("two tabs winning before either updates storage retain both wins", async () => {
  const shared = storage();
  const a = open(shared);
  const b = open(shared);
  await tick();
  for (const tab of [a, b]) for (const letter of "CAT") tab.key(letter);
  await tick();
  assert.deepEqual(shared.data, { score: 110, solved: 2, streak: 2, bestStreak: 2 });
  assert.equal(a.ids.points.textContent, 110);
  assert.equal(b.ids.points.textContent, 110);
});

test("standalone tabs merge preference writes and sync through storage events", async () => {
  const shared = storage({ score: 55, solved: 1, streak: 1, bestStreak: 1 }, "local");
  const a = open(shared);
  const b = open(shared);
  await tick();
  a.reset();
  b.ids["sound-btn"].click();
  await tick();
  assert.equal(shared.data.score, 0);
  assert.equal(b.ids.points.textContent, 0);
  assert.equal(a.ids["sound-btn"].getAttribute("aria-pressed"), "false");
});

test("game and popup ignore early interaction until asynchronous storage load completes", async () => {
  const shared = storage({ points: 55, sound: false, layout: "qwerty" });
  shared.deferRead = true;
  const tab = open(shared);
  const popup = open(shared, { page: "popup" });
  assert.equal(tab.document.body.inert, true);
  for (const id of ["layout-btn", "sound-btn", "reset-btn", "new-btn", "hint-btn", "help-btn"]) tab.ids[id].click();
  tab.key("X");
  popup.ids.play.click();
  assert.equal(popup.client.opened, undefined);
  assert.deepEqual(shared.writes, []);
  for (const respond of shared.reads) respond();
  await tick();
  assert.equal(tab.document.body.inert, false);
  assert.equal(tab.ids.points.textContent, 55);
  assert.equal(tab.ids.keyboard.className, "qwerty");
  assert.equal(tab.ids["sound-btn"].getAttribute("aria-pressed"), "false");
  popup.ids.play.click();
  assert.equal(popup.client.opened, "chrome-extension://test/game.html");
});

test("corrupt stats, Chrome lastError, and read/write exceptions leave the game playable", async () => {
  const corrupt = storage({ score: Infinity, solved: NaN, streak: -1, bestStreak: 1.5, layout: "bad" });
  const game = open(corrupt);
  const popup = open(corrupt, { page: "popup" });
  await tick();
  for (const id of ["points", "streak", "best"]) {
    assert.equal(game.ids[id].textContent, 0);
    assert.equal(popup.ids["p-" + id].textContent, 0);
  }
  assert.equal(game.ids["layout-btn"].textContent, "A–Z");

  for (const [mode, errors, expectedScore] of [
    ["chrome", { failRead: true }, 0],
    ["chrome", { throwRead: true }, 0],
    ["chrome", { failWrite: true }, 50],
    ["chrome", { throwWrite: true }, 50],
    ["local", { corrupt: true, throwWrite: true }, 0]
  ]) {
    const shared = Object.assign(storage({ score: 50 }, mode), errors);
    const game = open(shared);
    const popup = mode === "chrome" && open(shared, { page: "popup" });
    await tick();
    if (popup) assert.equal(popup.ids.play.disabled, false);
    assert.equal(game.document.body.inert, false);
    game.ids["sound-btn"].click();
    for (const letter of "CAT") game.key(letter);
    await tick();
    assert.equal(game.ids.points.textContent, expectedScore);
    assert.match(game.ids.message.textContent, /couldn't be saved/);
    assert.equal(game.ids["sound-btn"].getAttribute("aria-pressed"), "false");
    assert.equal(shared.data.score, 50);
  }
});

test("a failed win leaves the displayed score unchanged and the next win saves normally", async () => {
  const shared = storage({ score: 50 });
  const tab = open(shared);
  await tick();
  shared.failWrite = true;
  for (const letter of "CAT") tab.key(letter);
  await tick();
  assert.equal(tab.ids.points.textContent, 50);
  assert.doesNotMatch(tab.ids.message.textContent, /\+55 points/);
  assert.match(tab.ids.message.textContent, /couldn't be saved/);
  assert.equal(shared.data.score, 50);

  shared.failWrite = false;
  tab.ids["new-btn"].click();
  for (const letter of "DOG") tab.key(letter);
  await tick();
  assert.deepEqual(shared.data, { score: 105, solved: 1, streak: 1, bestStreak: 1 });
  assert.equal(tab.ids.points.textContent, 105);
  assert.match(tab.ids.message.textContent, /\+55 points/);
});

test("a failed win is not replayed after another tab resets the score", async () => {
  const shared = storage({ score: 50, solved: 1, streak: 1, bestStreak: 1 });
  const tab = open(shared);
  const peer = open(shared);
  await tick();
  shared.failWrite = true;
  for (const letter of "CAT") tab.key(letter);
  await tick();
  shared.failWrite = false;
  peer.reset();
  await tick();
  assert.equal(tab.ids.points.textContent, 0);

  tab.ids["new-btn"].click();
  for (const letter of "DOG") tab.key(letter);
  await tick();
  assert.deepEqual(shared.data, { score: 55, solved: 1, streak: 1, bestStreak: 1 });
  assert.equal(peer.ids.points.textContent, 55);
});

test("a failed reset is not replayed after another tab wins", async () => {
  const shared = storage({ score: 50, solved: 1, streak: 1, bestStreak: 1 });
  const tab = open(shared);
  const peer = open(shared);
  await tick();
  shared.failWrite = true;
  tab.reset();
  await tick();
  assert.equal(tab.ids.points.textContent, 50);
  assert.match(tab.ids.message.textContent, /couldn't reset/i);
  shared.failWrite = false;
  for (const letter of "CAT") peer.key(letter);
  await tick();
  assert.equal(tab.ids.points.textContent, 105);

  for (const letter of "CAT") tab.key(letter);
  await tick();
  assert.deepEqual(shared.data, { score: 160, solved: 3, streak: 3, bestStreak: 3 });
});

test("a standalone win repairs malformed JSON and survives reload without a preference change", async () => {
  const shared = storage({}, "local");
  shared.corrupt = true;
  const tab = open(shared);
  await tick();
  assert.equal(tab.ids.points.textContent, 0);
  for (const letter of "CAT") tab.key(letter);
  await tick();
  assert.deepEqual(shared.data, { score: 55, solved: 1, streak: 1, bestStreak: 1 });
  const reloaded = open(shared);
  await tick();
  assert.equal(reloaded.ids.points.textContent, 55);
});

test("read-aloud waits for a verified local English voice and prefers the browser language", async () => {
  const remote = { lang: "en-IE", localService: false };
  const localFrench = { lang: "fr-FR", localService: true };
  const localUS = { lang: "en-US", localService: true };
  const localIrish = { lang: "en-IE", localService: true };
  const tab = open(storage({ sound: false }), { voices: [remote, localFrench] });
  await tick();
  tab.ids["hint-btn"].click();
  const read = tab.ids["speak-btn"];
  assert.equal(read.disabled, true);
  assert.match(read.textContent, /unavailable offline/i);
  read.click();
  assert.deepEqual(tab.spoken, []);
  tab.voiceChange([remote, localFrench, localUS]);
  read.click();
  assert.equal(tab.spoken[0].voice, localUS);
  tab.voiceChange([localUS, remote, localIrish]);
  assert.equal(read.disabled, false);
  read.click();
  assert.equal(tab.spoken[1].voice, localIrish);
  assert.equal(tab.spoken[1].lang, "en-IE");
  assert.equal(tab.spoken[1].text, "It says miaow");
  tab.voiceChange([remote]);
  read.click();
  assert.equal(tab.spoken.length, 2);
});

test("game exposes picker state, letter positions and hints, and hands off focus", async () => {
  const tab = open(storage());
  await tick();
  const { ids, document } = tab;
  assert.equal(ids.subjects.children[0].getAttribute("aria-pressed"), "true");
  assert.equal(ids.subjects.children[1].getAttribute("aria-pressed"), "false");
  assert.equal(ids.levels.children[0].getAttribute("aria-pressed"), "true");
  assert.equal(ids.levels.children[1].getAttribute("aria-pressed"), "false");
  assert.equal(ids.word.getAttribute("aria-label"), "Word: blank, blank, blank");
  tab.letter("A").focus();
  tab.letter("A").click();
  assert.equal(document.activeElement, tab.letter("B"));
  assert.equal(ids.word.getAttribute("aria-label"), "Word: blank, A, blank");
  ids["hint-btn"].click();
  assert.equal(ids["hint-announcement"].textContent, "Hint: It says miaow");
  assert.match(tab.html, /id="hint-announcement"[^>]*role="status"/);
  ids["help-btn"].focus();
  ids["help-btn"].click();
  ids["help-btn"].click();
  assert.equal(document.activeElement, ids["new-btn"]);
  ids["new-btn"].click();
  assert.equal(ids["hint-announcement"].textContent, "");
  ids["help-btn"].focus();
  ids["help-btn"].click();
  ids["help-btn"].click();
  assert.equal(ids["help-btn"].disabled, true);
  assert.equal(document.activeElement, tab.letter("A"));
  ids.levels.children[1].click();
  assert.equal(ids.levels.children[0].getAttribute("aria-pressed"), "false");
  assert.equal(ids.levels.children[1].getAttribute("aria-pressed"), "true");
});

test("popup stats have text labels rather than relying on emoji", () => {
  const popup = open(storage(), { page: "popup" });
  assert.match(popup.html, /Points <b id="p-points"/);
  assert.match(popup.html, /Streak <b id="p-streak"/);
  assert.match(popup.html, /Best streak <b id="p-best"/);
});

test("physical shortcuts ignore modifiers and editable controls; a loss moves focus to Play again", async () => {
  const tab = open(storage());
  await tick();
  for (const modifier of ["ctrlKey", "metaKey", "altKey"]) tab.key("X", { [modifier]: true });
  for (const tag of ["input", "select", "textarea"]) {
    tab.document.createElement(tag).focus();
    tab.key("X");
  }
  assert.equal(tab.ids["wrong-line"].textContent, "Wrong guesses: 0 of 8");
  tab.document.body.focus();
  for (const letter of "BDEFGHIJ") tab.key(letter);
  assert.equal(tab.document.activeElement, tab.ids["new-btn"]);
  assert.match(tab.ids["new-btn"].textContent, /Play again/);
});
