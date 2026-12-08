# Game Corner

Free browser games with shared online leaderboards. No build step and no dependencies; every page is plain HTML.

**Play:** https://letsgomosquito.github.io/Mini-Game/

| Path | What it is |
| --- | --- |
| `index.html` | Landing page listing the games |
| `sudoku/` | Sudoku |
| `canyon-dash/` | Canyon Dash, a 3-lane endless runner |
| `config.js` | Supabase settings shared by both games |
| `supabase-setup.sql` | Database tables and security rules for the leaderboards |

## Sudoku

- Four difficulty levels (Easy, Medium, Hard, Expert). Every generated puzzle has exactly one solution.
- A timer that stops while paused or when the tab is hidden.
- Pencil notes, undo, erase, hints, and highlighting of conflicts and matching digits.
- Keyboard controls: digits 1–9, arrow keys, Backspace/Delete, `N` toggles notes, Ctrl/Cmd+Z undoes.
- A personal history of finished games with end time, difficulty, duration and hints used.
- An online leaderboard per difficulty. After solving, players enter a name; ranking is by time, with fewer hints breaking ties.

## Canyon Dash

- Run along a canyon ledge, switching between three lanes. Speed rises from 13 to 32 m/s.
- Jump boulders, slide under hanging logs, and steer around stone pillars. Clipping the side of an obstacle while changing lanes bounces you back instead of ending the run.
- Collect gems (10 points each) plus 1 point per metre. Magnet and shield power-ups appear along the way.
- Controls: swipe or tap on touch screens; arrow keys / WASD, Space to jump, and Esc or P to pause on keyboard.
- An online top-10 leaderboard by score, plus your personal best.

Personal history, best scores and the game in progress are kept in the browser's `localStorage`, so they stay on that device and browser only. Leaderboards are shared by everyone.

## Setting up the leaderboards (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of [`supabase-setup.sql`](supabase-setup.sql) and click **Run**. The script is safe to run again.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon / publishable** key.
4. Put both values into [`config.js`](config.js) and push.

The anon/publishable key is designed to be public. The rules in `supabase-setup.sql` only let it read scores and add new ones; it can't edit or delete them. To remove an entry, delete it in **Table Editor**.

Scores are submitted from the browser, so a determined player could send a fake score. That's fine for a friendly leaderboard, but it isn't cheat-proof.
