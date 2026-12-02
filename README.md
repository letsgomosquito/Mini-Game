# Sudoku

A browser Sudoku game in a single `index.html` file, with no build step and no dependencies.

## Play

Open `index.html` in any browser, or enable GitHub Pages for this repository
(Settings → Pages → Deploy from branch → `main` / root) and visit the published URL.

## Features

- Four difficulty levels (Easy, Medium, Hard, Expert). Every generated puzzle has exactly one solution.
- A timer that stops while the game is paused or the tab is hidden.
- Pencil notes, undo, erase, hints, and highlighting of conflicts and matching digits.
- Keyboard controls: digits 1–9, arrow keys, Backspace/Delete, `N` toggles notes, Ctrl/Cmd+Z undoes.
- **Completion history**: each finished game is saved with its end date and time, difficulty, duration and hints used. Best and average times are shown above the list.
- A game in progress is saved automatically and resumes when the page is reopened.

History and progress are kept in the browser's `localStorage`, so they stay on that device and browser only.
