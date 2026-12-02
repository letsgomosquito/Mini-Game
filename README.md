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

- **Online leaderboard**: when a puzzle is solved, the player is asked for a name. Their score then appears on a shared leaderboard for that difficulty, ranked by time, with fewer hints breaking ties.

Personal history and the game in progress are kept in the browser's `localStorage`, so they stay on that device and browser only. The leaderboard is shared by everyone.

## Setting up the leaderboard (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project, open **SQL Editor**, paste the contents of [`supabase-setup.sql`](supabase-setup.sql) and click **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon / publishable** key.
4. Put both values into [`config.js`](config.js) and push.

The anon key is designed to be public. The database rules in `supabase-setup.sql` only let it read scores and add new ones; it can't edit or delete them. To remove an entry, delete it in **Table Editor → scores**.

Scores are submitted from the browser, so a determined player could send a fake time. That's fine for a friendly leaderboard, but it isn't cheat-proof.
