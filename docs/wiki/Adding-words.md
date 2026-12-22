# Adding words

Word lists live in `extension/words.js` as `[WORD, hint]` pairs per subject
and level:

- `easy` — short, phonetic words for Senior Infants (about age 5–6).
- `harder` — longer words for 1st Class and up (about age 6–8).

Rules:

- Words are uppercase A–Z only: no spaces, hyphens or apostrophes.
- Every word needs a short, friendly hint a young child can follow.
- No duplicates within a subject/level list.
- Keep everything suitable for ages 5–7.

Run `node --test tests/game.test.js` — the tests check format, hints and
duplicates. See CONTRIBUTING.md in the repository for the pull-request flow.
