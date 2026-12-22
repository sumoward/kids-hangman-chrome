# Contributing

Thanks for helping make Kids Hangman better for young readers.

## Ground rules

- Keep it kid-safe: words and hints must suit ages 5–7, with no scary,
  rude or commercial content.
- Keep it offline and private: no network calls, analytics, accounts or new
  permissions without a very good reason discussed in an issue first.
- Keep it dependency-free: plain HTML, CSS and JavaScript, no build step.

## Adding words

Word lists live in `extension/words.js` as `[WORD, hint]` pairs per subject
and level (`easy` = short phonetic words, `harder` = longer words). Words
must be uppercase A–Z only, no spaces or hyphens, and each needs a short,
friendly hint a 5-year-old can follow. The tests check format and duplicates.

## Making a change

1. Fork the repo and create a branch.
2. Make your change.
3. Run the tests: `node --test tests/game.test.js` and
   `node tests/validate-manifest.js`.
4. Load the extension unpacked (`chrome://extensions` → Developer mode →
   Load unpacked → `extension/`) and play a full game: win one, lose one.
5. Open a pull request describing what changed and how you tested it.

## Reporting bugs

Open an issue with your Chrome version, what you clicked, what happened and
what you expected. Screenshots help.
