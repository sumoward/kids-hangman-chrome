# Changelog

All notable changes to Kids Hangman (Chrome extension) are recorded here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Open game tabs share saved scores, sound and keyboard layout. The toolbar
  popup updates its score display when the saved totals change.
- Read aloud uses only local English voices and is disabled when none is
  available. Text hints remain available.
- Screen readers can identify selected subjects and levels, revealed letters
  and blanks, hints, and popup scores. Keyboard focus moves to another
  available control when a focused guess or hint control is used up, and to
  **Play again** at the end of a round.

### Fixed

- Overlapping score updates from multiple tabs no longer overwrite one
  another. Invalid saved totals fall back to zero, and the game reports
  a failed score save or reset without displaying unsaved totals.
- The game and popup wait for the initial storage read before accepting input,
  and typing in editable controls no longer triggers letter guesses.

## [1.1.0] — 2026-12-22

### Fixed

- Generated missing crisp PNG extension icons (`extension/icons/icon16.png`,
  `icon32.png`, `icon48.png`, `icon128.png`) and `docs/preview.png`, so Chrome
  can load the unpacked extension cleanly and `validate-manifest.js` passes.
- Fixed keyboard handler intercepting browser shortcuts (`Ctrl+R`, `Ctrl+C`,
  `Cmd+T`, `Alt+...`) as letter guesses, and prevented `Space` from firing twice
  when a button has focus.
- Added missing `.github/workflows/ci.yml` referenced by the README CI badge.

### Added

- Expanded word lists to **170 clues (166 unique words)** across all six subjects
  plus a new **🌈 All Mix** mode (synced with `omarchy-kids-hangman`).
- Offline synthesized **Web Audio sound effects** (soft chime, boop, win
  fanfare) with a persisted **🔊/🔇 Sound** toggle.
- Offline **🗣️ Read** button (`speechSynthesis`) for reading hints aloud to
  early readers.
- **A–Z / QWERTY** keyboard layout toggle persisted in storage.
- Visual **♥ / ♡ hearts**, encouraging face expression swap on loss, twinkling
  stars + confetti on win (`prefers-reduced-motion` respected), and a 2-click
  **Reset score** button.
- Toolbar popup now displays saved ⭐ points, 🔥 streak, and 🏆 best streak.

## [1.0.0] — 2026-12-22

### Added

- Manifest V3 Chrome extension: toolbar popup, six subjects (124 words), two
  levels, SVG picture building over 8 wrong guesses, big A–Z keyboard, hints,
  two free letter reveals, and `chrome.storage.local` persistence.
