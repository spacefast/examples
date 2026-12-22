/* 2048 in plain JavaScript.
 * Tile objects keep stable ids, so a move is a CSS transform on the same element.
 * Arrow keys, WASD, HJKL or swipe. Undo, saved game and best score. */

(() => {
  "use strict";

  // ---- config (change these to resize or recolour the game) ----
  const SIZE = 4;          // board is SIZE x SIZE
  const WIN_VALUE = 2048;  // the tile you're chasing
  const START_TILES = 2;   // tiles on a new game
  const STORE_KEY = "spacefast-2048";
  const SLIDE_MS = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 110;
  // one enamel per doubling: 2, 4, 8 ... then two darker ones past the goal
  const PLATES = [
    "#f4eddd", "#ecdcae", "#ecc979", "#ecb549", "#eb9d2f", "#e98527",
    "#e66c24", "#e25422", "#d93b20", "#cd261f", "#bd101c", "#8c0c22", "#5a0a22",
  ];
  const DARK_FROM = 8; // plates from this index carry white numbers

  const $ = (id) => document.getElementById(id);
  const els = {
    board: $("board"), wells: $("gridBg"), tiles: $("tiles"), pile: $("pile"), said: $("said"),
    score: $("score"), best: $("best"), highest: $("highest"), moves: $("moves"), scoreAdd: $("scoreAdd"),
    overlay: $("overlay"), overlayTitle: $("overlayTitle"), overlayText: $("overlayText"),
    newGame: $("newGame"), keepGoing: $("keepGoing"), tryAgain: $("tryAgain"), undoBtn: $("undoBtn"),
  };

  document.documentElement.style.setProperty("--size", SIZE);

  // ---- state ----
  let grid;              // grid[r][c] is a tile or null
  let tileEls = new Map();
  let nextId = 1;
  let score = 0;
  let moves = 0;
  let won = false;
  let keepPlaying = false;
  let over = false;
  let history = null;    // one snapshot for Undo
  let settle = null;     // finishes the move that is still sliding

  const saved = load();
  let best = Number(saved.best) || 0;

  // ---- plates ----
  const level = (value) => Math.log2(value);
  const plate = (n) => Math.min(n, PLATES.length) - 1;
  const dark = (n) => plate(n) >= DARK_FROM;

  // The edge under a face: every plate this tile was built from, newest first.
  function edges(n) {
    const out = [];
    for (let i = 1; i <= n; i++) {
      const colour = PLATES[plate(n - i + 1)];
      out.push(`0 calc(var(--plate) * ${i - 0.28}) 0 color-mix(in srgb, ${colour} 86%, #000)`);
      out.push(`0 calc(var(--plate) * ${i}) 0 color-mix(in srgb, ${colour} 52%, #000)`);
    }
    return `inset 0 2px 0 rgb(255 255 255 / 0.45), ${out.join(", ")}`;
  }

  for (let i = 0; i < SIZE * SIZE; i++) {
    const well = document.createElement("div");
    well.className = "well";
    els.wells.append(well);
  }
  for (let n = 1; 2 ** n <= WIN_VALUE; n++) {
    const li = document.createElement("li");
    li.textContent = 2 ** n;
    li.style.setProperty("--of", PLATES[plate(n)]);
    li.style.setProperty("--on", dark(n) ? "#fff" : "#17241d");
    els.pile.append(li);
  }

  // ---- grid helpers ----
  const emptyGrid = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const inBounds = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  const allTiles = () => grid.flat().filter(Boolean);

  function addRandomTile() {
    const open = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!grid[r][c]) open.push([r, c]);
    if (!open.length) return;
    const [r, c] = open[Math.floor(Math.random() * open.length)];
    grid[r][c] = { id: nextId++, value: Math.random() < 0.9 ? 2 : 4, r, c, isNew: true, merged: false };
  }

  // ---- drawing ----
  function place(el, r, c) {
    el.style.setProperty("--r", r);
    el.style.setProperty("--c", c);
  }

  function draw() {
    const live = new Set();
    for (const tile of allTiles()) {
      live.add(tile.id);
      let el = tileEls.get(tile.id);
      if (!el) {
        el = document.createElement("div");
        el.append(document.createElement("div"));
        el.className = "tile placed";
        place(el, tile.r, tile.c);
        els.tiles.append(el);
        tileEls.set(tile.id, el);
      }
      const n = level(tile.value);
      const face = el.firstChild;
      place(el, tile.r, tile.c);
      el.className = `tile d${String(tile.value).length}${tile.isNew ? " new" : ""}${tile.merged ? " merged" : ""}`;
      el.style.setProperty("--h", Math.min(n, PLATES.length));
      face.className = dark(n) ? "face light" : "face";
      if (face.textContent !== String(tile.value)) {
        face.textContent = tile.value;
        face.style.background = PLATES[plate(n)];
        face.style.boxShadow = edges(Math.min(n, PLATES.length));
      }
    }
    for (const [id, el] of tileEls) if (!live.has(id)) { el.remove(); tileEls.delete(id); }

    const highest = Math.max(...allTiles().map((t) => t.value));
    els.score.textContent = score;
    els.best.textContent = best;
    els.moves.textContent = moves;
    els.highest.textContent = highest;
    els.undoBtn.disabled = !history;
    [...els.pile.children].forEach((li, i) => li.classList.toggle("has", 2 ** (i + 1) <= highest));
  }

  function showGain(gained) {
    els.scoreAdd.textContent = `+${gained}`;
    els.scoreAdd.classList.remove("run");
    void els.scoreAdd.offsetWidth; // restart the animation
    els.scoreAdd.classList.add("run");
  }

  // ---- moving ----
  const VECTORS = { left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] };

  function move(dir) {
    if (settle) settle(); // a fast second key finishes the first move at once
    if (over || !els.overlay.hidden) return;

    const [dr, dc] = VECTORS[dir];
    const order = [...Array(SIZE).keys()];
    const rows = dir === "down" ? order.toReversed() : order;
    const cols = dir === "right" ? order.toReversed() : order;
    for (const t of allTiles()) t.isNew = t.merged = false;

    const before = snapshot();
    const grown = [];
    let moved = false;
    let gained = 0;

    for (const r of rows) {
      for (const c of cols) {
        const tile = grid[r][c];
        if (!tile) continue;
        let toR = r, toC = c;
        while (inBounds(toR + dr, toC + dc) && !grid[toR + dr][toC + dc]) { toR += dr; toC += dc; }
        const hit = inBounds(toR + dr, toC + dc) ? grid[toR + dr][toC + dc] : null;

        if (hit && hit.value === tile.value && !hit.merged) {
          hit.merged = true;
          grown.push(hit);
          gained += hit.value * 2;
          grid[r][c] = null;
          place(tileEls.get(tile.id), hit.r, hit.c); // slides over, then draw() removes it
          moved = true;
        } else if (toR !== r || toC !== c) {
          grid[r][c] = null;
          grid[toR][toC] = tile;
          tile.r = toR;
          tile.c = toC;
          place(tileEls.get(tile.id), toR, toC);
          moved = true;
        }
      }
    }
    if (!moved) return;

    history = before;
    moves++;
    for (const t of tileEls.values()) t.classList.remove("new", "merged");

    const timer = setTimeout(() => settle(), SLIDE_MS);
    settle = () => {
      clearTimeout(timer);
      settle = null;
      for (const t of grown) {
        t.value *= 2;
        if (t.value === WIN_VALUE) won = true;
      }
      score += gained;
      best = Math.max(best, score);
      addRandomTile();
      draw();
      if (gained) showGain(gained);
      els.said.textContent = gained ? `Score ${score}. Highest tile ${els.highest.textContent}.` : "";
      checkEnd();
      save();
    };
  }

  // ---- win and lose ----
  function canMove() {
    return grid.some((row, r) => row.some((t, c) =>
      !t || Object.values(VECTORS).some(([dr, dc]) => inBounds(r + dr, c + dc) && grid[r + dr][c + dc]?.value === t.value)));
  }

  function checkEnd() {
    over = !canMove();
    if (won && !keepPlaying) showOverlay("win");
    else if (over) showOverlay("lose");
  }

  function showOverlay(kind) {
    const win = kind === "win";
    els.overlay.hidden = false;
    els.overlay.className = `overlay ${kind}`;
    els.board.classList.toggle("stuck", !win);
    els.overlayTitle.textContent = win ? `You reached ${WIN_VALUE}` : "Game over";
    els.overlayText.textContent = win ? `Score: ${score}. Keep going or start a new game.` : `No moves left. Final score: ${score}.`;
    els.keepGoing.hidden = !win || over;
    (els.keepGoing.hidden ? els.tryAgain : els.keepGoing).focus({ preventScroll: true });
  }

  function hideOverlay() {
    els.overlay.hidden = true;
    els.board.classList.remove("stuck");
  }

  // ---- snapshots, undo, storage ----
  const snapshot = () => ({
    cells: grid.map((row) => row.map((t) => (t ? t.value : 0))),
    score, moves, won, keepPlaying,
  });

  function restore(s) {
    for (const el of tileEls.values()) el.remove();
    tileEls.clear();
    grid = s.cells.map((row, r) => row.map((value, c) => (value ? { id: nextId++, value, r, c, isNew: false, merged: false } : null)));
    ({ score, moves, won, keepPlaying } = s);
    over = false;
    hideOverlay();
  }

  function undo() {
    if (settle) settle();
    if (!history) return;
    restore(history);
    history = null;
    draw();
    save();
    els.board.focus({ preventScroll: true });
  }

  function newGame() {
    if (settle) settle();
    // Undo also brings back a game that was still going
    const previous = grid && moves > 0 && !over ? snapshot() : null;
    restore({ cells: emptyGrid().map((row) => row.map(() => 0)), score: 0, moves: 0, won: false, keepPlaying: false });
    history = previous;
    for (let i = 0; i < START_TILES; i++) addRandomTile();
    draw();
    save();
    els.board.focus({ preventScroll: true });
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ best, game: snapshot() })); } catch { /* private mode */ }
  }
  function usable(game) {
    const cells = game?.cells;
    return Array.isArray(cells) && cells.length === SIZE &&
      cells.every((row) => Array.isArray(row) && row.length === SIZE && row.every((v) => v === 0 || (v >= 2 && Number.isInteger(Math.log2(v))))) &&
      cells.flat().some(Boolean);
  }

  // ---- input ----
  const KEYS = {
    arrowleft: "left", arrowright: "right", arrowup: "up", arrowdown: "down",
    a: "left", d: "right", w: "up", s: "down",
    h: "left", l: "right", k: "up", j: "down",
  };
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (KEYS[key]) { e.preventDefault(); move(KEYS[key]); }
    else if (key === "u") undo();
    else if (key === "r" && !e.repeat) newGame();
  });

  let start = null;
  els.board.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY };
    els.board.setPointerCapture(e.pointerId);
  });
  els.board.addEventListener("pointermove", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    start = null; // one move per swipe, made as soon as the direction is clear
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
  for (const end of ["pointerup", "pointercancel"]) els.board.addEventListener(end, () => { start = null; });

  els.newGame.addEventListener("click", newGame);
  els.tryAgain.addEventListener("click", newGame);
  els.undoBtn.addEventListener("click", undo);
  els.keepGoing.addEventListener("click", () => {
    keepPlaying = true;
    hideOverlay();
    save();
    els.board.focus({ preventScroll: true });
  });

  // ---- start ----
  if (usable(saved.game)) {
    restore({ score: 0, moves: 0, won: false, keepPlaying: false, ...saved.game });
    draw();
    checkEnd();
  } else {
    newGame();
  }
})();
