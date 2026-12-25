# Kids Hangman — Chrome Extension

[![License: MIT](https://img.shields.io/badge/License-MIT-1f7a4c.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-2b6777.svg)](extension/manifest.json)
[![CI](https://github.com/sumoward/kids-hangman-chrome/actions/workflows/ci.yml/badge.svg)](https://github.com/sumoward/kids-hangman-chrome/actions/workflows/ci.yml)

A friendly hangman game for young kids, as a Chrome extension (Manifest V3).
Built for Senior Infants to 1st Class (about age 5–7): big tappable letters,
short phonetic words at the easy level, and a cheerful picture that builds
piece by piece with each wrong guess — gallows, then a smiling character with
a teal jumper, waving arms and claret trousers. Win and the stars come out.

Fully offline. No tracking, no network calls, no account. The only permission
is `storage`, used to remember scores and preferences in your own browser.

![Illustration of the Kids Hangman layout, with a picture on the left and word blanks and letter buttons on the right](docs/preview.png)

## Features

- **Six subjects + All Mix**: 🦁 Animals, 🦕 Dinosaurs, 🚀 Space, 🍎 Food, ⚽ Sports,
  🎨 Colours & Shapes, plus 🌈 All Mix — 170 clues (166 unique words).
- **Two levels**: 🌱 Easy (short words for Senior Infants) and 🚀 Harder
  (longer words for 1st Class and up).
- **Picture builds out**: 8 wrong guesses draw the scene piece by piece
  (base, post, beam, rope, head, body, arms, legs), with visual **♥ / ♡ hearts**
  and twinkling celebration stars on a win.
- **Big A–Z or QWERTY keyboard** for tapping/clicking, plus physical keyboard
  typing (safely ignoring `Ctrl`/`Cmd`/`Alt` shortcuts).
- **Gentle offline sounds & Read-aloud hints**: synthesized Web Audio tones
  with a **🔊/🔇 Sound** toggle plus **🗣️ Read aloud** when Chrome has an
  offline English voice. Otherwise, **Read aloud unavailable offline** is
  disabled and the text hint still works.
- **Score, streak and best streak** (⭐ / 🔥 / 🏆), shown in the toolbar popup
  and saved between sessions. Saved scores, sound and keyboard layout stay
  in sync across open game tabs; the popup shows the shared score.
- **Hint button**, two free **Show a letter** helps per word, and
  **New word / Play again**; words don't repeat back to back.
- Financial Times look — salmon paper, ink, claret/teal, serif display —
  kept kid-friendly.
- Clicking the toolbar icon opens a small popup; **▶ Play** opens the game
  in a full tab, sized for small hands on a big screen.

## Install (developer mode, until the Web Store listing is live)

1. Download or clone this repository.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `extension/` folder in this repo.
5. Pin **Kids Hangman** to the toolbar, click it, then **▶ Play**.

No build step: the extension is plain HTML, CSS and JavaScript.

## Play

- Pick a subject and a level, then tap letters or type them.
- **💡 Hint** shows a clue. **🔤 Show a letter** reveals one letter free
  (twice per word). **🔀 New word** deals a fresh word.
- After a win or loss, **▶ Play again** (or Enter/Space) deals the next word.
  Focus moves to **Play again** at the end of the round.

## Privacy

No data leaves the browser. There are no network requests, no analytics and
no third-party code. Scores and preferences (sound, keyboard layout, and
last subject and level) live in `chrome.storage.local` on the device. Select
**Reset score** twice to clear the scores without changing preferences, or
remove the extension to clear everything.

## Development

```bash
npm test  # game logic, word lists, browser-facing behavior and manifest validation
```

Word lists live in [`extension/words.js`](extension/words.js) as
`[WORD, hint]` pairs per subject and level. Words must be uppercase A–Z only
(no spaces or hyphens). Game rules are in
[`extension/game.js`](extension/game.js) (pure logic, unit-tested); the page
itself is `extension/game.html` + `extension/app.js`.

## Also available as

- An Omarchy shell plugin: `omarchy-kids-hangman`
  (`io.github.sumoward.kids-hangman`).
- A Muse space: **Build-a-Monster Hangman**.

## Links

- Repository: https://github.com/sumoward/kids-hangman-chrome
- [Player guide and privacy information](docs/wiki/Home.md)

## Licence

MIT — see [LICENSE](LICENSE).
