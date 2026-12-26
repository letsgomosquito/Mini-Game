# Game Corner

Free browser games with shared online leaderboards and live multiplayer. No build step: every page is plain HTML, and the only library (three.js, for 3D) is included in `lib/`.

**Play:** https://gotmosquitolab.dpdns.org/

| Path | What it is |
| --- | --- |
| `index.html` | Landing page listing the games |
| `sudoku/` | Sudoku |
| `canyon-dash/` | Canyon Dash, a 3-lane endless runner |
| `bingo/` | Bingo, live multiplayer with a shared game code |
| `cork-the-kraken/` | Cork the Kraken, a 3D party game for 2 to 8 players |
| `lib/` | Shared code: `room.js` (live multiplayer connection) and three.js 0.160.0 (MIT licence) |
| `config.js` | Supabase settings shared by all games |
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

## Bingo

- Each player joins on their own phone with a 4-letter code or invite link. Up to 30 can join; turns work best with 2 to 8.
- Players take turns choosing a number. Every card has 1 to 25 in a different order, each full line earns a letter of BINGO, and the first to five lines wins. A different player goes first each round.
- The host can skip a turn, and players who drop out are skipped automatically.
- Or the host can switch to automatic calling: classic 75-number cards, one line or a full card to win, and a number every 3, 5 or 8 seconds.
- Players mark their own cards, or turn on "Mark for me". Numbers can be read aloud.
- Every BINGO claim is checked against the called numbers. Players who claim at the same moment share the win.
- Reloading or losing signal doesn't lose your card. If the host's phone goes away, the game waits and carries on when it's back.

How it works: phones talk through Supabase Realtime broadcast channels, so Bingo needs no database tables or SQL, only the settings in `config.js`. The host's browser keeps the turns, draws automatic numbers and checks claims; nothing about a game is stored on a server. Anyone who has a game's code can join it.

## Cork the Kraken

- A kraken is asleep in a barrel with 24 holes, and one of them is secretly ticklish. Players take turns to spin the 3D barrel, choose a hole and push a cork in. Whoever corks the ticklish hole wakes the kraken.
- For 2 to 8 players, best with 3 to 6. 24 holes share out evenly between 2, 3, 4, 6 or 8 players, and a different player goes first each game.
- Play on separate phones with a 4-letter code, or pass one phone around.
- Two ways to finish: "One loser" ends when the kraken wakes; "Last one standing" knocks that player out and brings a new barrel until one is left.
- Drag to spin, tap a hole, then confirm. On a keyboard, use the arrow keys and Enter.
- The host's browser keeps the secret hole and never sends it to other phones. Like Bingo, it needs no database tables.

Personal history, best scores and the game in progress are kept in the browser's `localStorage`, so they stay on that device and browser only. Leaderboards are shared by everyone.

## Setting up the leaderboards (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of [`supabase-setup.sql`](supabase-setup.sql) and click **Run**. The script is safe to run again.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon / publishable** key.
4. Put both values into [`config.js`](config.js) and push.

The anon/publishable key is designed to be public. The rules in `supabase-setup.sql` only let it read scores and add new ones; it can't edit or delete them. To remove an entry, delete it in **Table Editor**.

Scores are submitted from the browser, so a determined player could send a fake score. That's fine for a friendly leaderboard, but it isn't cheat-proof.
