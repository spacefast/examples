# 2048

A playable **2048** sliding-tile puzzle in plain HTML, CSS and JavaScript. Each
tile is a stack of enamel plates, one plate per doubling, so a high tile stands
taller than a low one and shows the colours it was built from.

Slide with the arrow keys, WASD or a swipe. A tile merges once per move and the
score rises by the value of each merge. Reaching 2048 offers "Keep going"; running
out of moves ends the game. There is a one-step Undo. The game in progress and the
best score are saved in `localStorage`.

Board size, winning tile and plate colours are constants at the top of `game.js`.

`prompt.md` is the copy-paste prompt that recreates the game from a few answers and
publishes it to Spacefast.

## Files

- `site/index.html`: score, board, win and game-over panel, and the Spacefast badge.
- `site/style.css`: table colours, plate thickness, layout and animation.
- `site/game.js`: grid state, moves and merges, input, scoring, undo and saving.

Open `site/index.html` in any browser. There is nothing to install or build.
