# Game

Three small games on one engine: a 3D arena for one to eight players, a 2D platformer and a match-three puzzle. Keep the one closest to your idea and delete the others.

```bash
npm install
sf dev
```

Players need no account. They keep scores and saves, join each other with a four-letter code, use a phone as a gamepad, and dare a friend to beat their score on the same level.

## Where things are

| Path | What it does |
| --- | --- |
| `src/main.ts` | The menu, pause, results, lobby and dares |
| `src/games/` | The three games. The rules are apart from the drawing |
| `src/kit/` | The engine: loop, look, art, input, sound, levels, multiplayer, scores |
| `sp/` | The server: possible scores, saves, lobbies and the page behind a dare |
| `static/assets/` | Models, pictures and sound, with their credits |
| `tools/assets.mjs` | Finds free art, downloads it and checks sizes and licenses |
| `tools/blender.py` | Makes and cleans up 3D models with Blender |
| `tests/` | Jumps, levels and puzzles, played by code |

## Keep one game

Delete the other games' files in `src/games/`, their entries in `games` in `src/main.ts`, their rows in `BOARDS` in `sp/game.ts` and their tests. Put your own title in `index.html` and `src/main.ts`.

## Work in this order

1. Say in one sentence what the player does, what stops them and why they try again.
2. Make moving around feel good with plain shapes.
3. Add one goal, one danger, one reward and an ending.
4. Give every action motion and sound in the same frame.
5. Set the light, then add art in one style.
6. Set the limits in `BOARDS` from real play.
7. Play it on a phone.

## Art

```bash
node tools/assets.mjs find mossy rock
node tools/assets.mjs get polyhaven rocky_terrain_02
blender -b --factory-startup -P tools/blender.py -- make crate static/assets/crate.glb
npm run assets check
```

Use only files you may use, in one style, and keep `static/assets/CREDITS.md` complete.

## Guides

`sf docs make-a-game` starts the set: game feel, mechanics for each genre, art and licenses, realism and effects, Blender, scores and saves, multiplayer, and getting a game ready to share. They are also at https://spacefast.com/docs/guides/make-a-game.

## Good to know

- Scores are checked against the clock, which stops nonsense but not a determined cheater. An editor can delete a score.
- In multiplayer, browsers connect directly, so players can see each other's internet address. The join screen says so. Some networks need a relay: see `iceServers` in `src/kit/net.ts`.
- A phone can't open an address on your computer. Publish a preview to try the QR code.
- Players without an account need public access to the Space. Decide that before you share the link.
