# Adding words

Word lists live in `extension/words.js` as `[WORD, hint]` pairs per subject
and level:

- `easy` — short, phonetic words for Senior Infants (about age 5–6).
- `harder` — longer words for 1st Class and up (about age 6–8).
- **🌈 All Mix** automatically combines every subject's `easy` or `harder` list.

Rules:

- Words are uppercase A–Z only: no spaces, hyphens or apostrophes.
- Every word needs a short, friendly hint a young child can follow.
- No duplicates within a subject/level list.
- Keep everything suitable for ages 5–7.

Run `npm test` — it validates word format, hints, duplicates, manifest
permissions, and PNG icon integrity. See `CONTRIBUTING.md` in the repository
for the pull-request flow.
