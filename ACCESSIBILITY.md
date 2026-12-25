# Accessibility

We aim to make **kids-hangman-chrome** — its documentation and, where relevant, its code and user interface — accessible to as many people as possible.

Where relevant, that includes considering:

- keyboard-only navigation and visible focus (guess by typing letters or use Tab to reach controls; focus moves to **Play again** when a round ends);
- screen-reader compatibility, including meaningful labels and text alternatives (subject and level controls expose their selected state, the word label identifies letters and blanks, and live regions announce game messages, wrong guesses and hints);
- sufficient colour contrast, and not relying on colour alone to convey information (wrong letters are struck through, not just recoloured);
- reduced motion (the scene transitions and twinkling stars are disabled when reduced motion is requested);
- large touch targets and clear, plain language, as the game is aimed at young children.

This is a statement of intent, not a claim of compliance with any particular accessibility standard, and some parts of the project may not yet meet these aims.

If you encounter an accessibility barrier in this project, please open a GitHub issue describing the barrier, where you found it, and any assistive technology you were using, so it can be addressed.
