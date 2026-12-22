/* Prism Breaker: a brick-breaker in a dark room.
   The ball is the only lamp. Its light is white until it lands on a brick, where it
   splits into a spectrum by distance. Plain canvas, no build step, no assets. */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const canvas = $("game");
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const Audio = window.PrismAudio;

  // ---------- Field ----------
  // Logical units: always 800 wide. The height follows the window, so phones get
  // a tall field instead of a tiny wide one.
  const W = 800;
  let H = 600;
  let unit = 1;  // logical units per CSS pixel
  let ratio = 1; // canvas pixels per logical unit
  const wall = document.createElement("canvas");  // brick shapes, drawn when they change
  const light = document.createElement("canvas"); // light in the room this frame
  const wctx = wall.getContext("2d");
  const lctx = light.getContext("2d");

  // ---------- Levels: hits needed per brick, 13 columns ----------
  const LEVELS = [
    [
      "1111111111111",
      "1111111111111",
      "2222222222222",
      "1111111111111",
    ],
    [
      "......2......",
      ".....222.....",
      "....22122....",
      "...2211122...",
      "..221111122..",
      ".22111111122.",
    ],
    [
      ".1.1.1.1.1.1.",
      "1.2.2.2.2.2.1",
      ".2.3.3.3.3.2.",
      "1.2.2.2.2.2.1",
      ".1.1.1.1.1.1.",
    ],
    [
      "3333333333333",
      "3...........3",
      "3.222222222.3",
      "3.2.......2.3",
      "3.2.11111.2.3",
      "3.222222222.3",
      "3333333333333",
    ],
    [
      "1322222222231",
      "3.2.2.2.2.2.3",
      "23.2.3.3.2.32",
      "3.2.3.1.3.2.3",
      "23.2.3.3.2.32",
      "3.2.2.2.2.2.3",
      "1322222222231",
    ],
  ];
  // The start screen's name, built from the same bricks.
  const NAME = [
    ".....1111.1111.111.1111.1...1.....",
    ".....1..1.1..1..1..1....11.11.....",
    ".....1111.1111..1..1111.1.1.1.....",
    ".....1....1.1...1.....1.1...1.....",
    ".....1....1..1.111.1111.1...1.....",
    "..................................",
    "1111.1111.1111.1111.1..1.1111.1111",
    "1..1.1..1.1....1..1.1.1..1....1..1",
    "111..1111.111..1111.11...111..1111",
    "1..1.1.1..1....1..1.1.1..1....1.1.",
    "1111.1..1.1111.1..1.1..1.1111.1..1",
  ];
  const POINTS = { 1: 50, 2: 90, 3: 150 };
  const START_LIVES = 3;
  const MAX_LIVES = 6;

  // White at the lamp, then red to violet with distance.
  const SPECTRUM = [
    [0, "255,255,255", 1], [0.16, "255,255,255", 1], [0.28, "255,77,61", 1], [0.42, "255,160,30", 0.95],
    [0.54, "255,230,70", 0.85], [0.66, "50,220,95", 0.75], [0.78, "24,200,255", 0.65], [0.9, "85,95,255", 0.5], [1, "170,70,255", 0],
  ];
  const reach = () => 330 * Math.sqrt(H / 600);

  // ---------- State ----------
  const BEST_KEY = "prismbreaker.best.v1";
  let best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { /* private mode */ }

  let state = "title"; // title, ready, playing, paused, cleared, over, won
  let score = 0, lives = START_LIVES, level = 1, combo = 1;
  let bricks = [], balls = [], powerups = [], lasers = [], sparks = [], floats = [], rings = [], flashes = [];
  let shake = 0, sinceRing = 0;
  const effects = { wide: 0, slow: 0, laser: 0 };
  const paddle = { w: 120, h: 16, x: W / 2, y: 0, speed: 9 };
  const keys = { left: false, right: false };
  let pointerX = null;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  // a touch screen shows the field smaller, so the ball, paddle and bricks grow
  const bigger = () => clamp(unit * 0.62, 1, 1.4);
  const ballR = () => 9 * bigger();

  function resize() {
    const box = $("field").getBoundingClientRect();
    H = Math.round(clamp((W * box.height) / box.width, 440, 1500));
    const css = Math.min(box.width, (box.height * W) / H);
    unit = W / css;
    ratio = (css / W) * Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = `${css}px`;
    canvas.style.height = `${(css * H) / W}px`;
    for (const c of [canvas, wall, light]) { c.width = Math.round(W * ratio); c.height = Math.round(H * ratio); }
    paddle.y = H - 42;
    for (const b of balls) b.y = Math.min(b.y, paddle.y - 30);
    if (state === "title" || state === "won") buildName();
    drawWall();
  }

  // ---------- Bricks ----------
  function build(rows, { pad, top, gap, h }) {
    const cols = rows[0].length;
    const w = (W - pad * 2 - gap * (cols - 1)) / cols;
    bricks = rows.flatMap((row, r) => [...row].flatMap((ch, c) => {
      const hp = Number(ch) || 0;
      return hp ? [{ x: pad + c * (w + gap), y: top + r * (h + gap), w, h, hp, max: hp }] : [];
    }));
  }
  function buildName() {
    const h = clamp(H / 34, 17, 30);
    build(NAME, { pad: 34, top: H * (state === "won" ? 0.06 : 0.16), gap: 3, h });
  }

  // A brick shows one bar for each hit it still needs.
  function drawWall() {
    wctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    wctx.clearRect(0, 0, W, H);
    wctx.fillStyle = "#fff";
    for (const b of bricks) {
      const bar = (b.h - (b.hp - 1) * 4) / b.hp;
      for (let i = 0; i < b.hp; i++) wctx.fillRect(b.x, b.y + i * (bar + 4), b.w, bar);
    }
    // the side walls and the ceiling catch light too
    wctx.fillRect(0, 0, 3, H);
    wctx.fillRect(W - 3, 0, 3, H);
    wctx.fillRect(0, 0, W, 3);
  }

  // ---------- Flow ----------
  function show(id) {
    for (const s of ["titleScreen", "messageScreen", "pauseScreen", "launchHint"]) $(s).hidden = s !== id;
    $("pauseBtn").hidden = state !== "playing";
  }

  function hud() {
    $("scoreVal").textContent = score.toLocaleString();
    $("levelVal").textContent = level;
    $("bestVal").textContent = best.toLocaleString();
    $("livesVal").innerHTML = `${"<i></i>".repeat(lives)}<span class="${lives ? "sr" : ""}">${lives}</span>`;
  }

  function startGame() {
    score = 0; lives = START_LIVES; level = 1;
    Audio.resume();
    loadLevel();
  }

  function loadLevel() {
    build(LEVELS[level - 1], { pad: 46, top: 62, gap: 6, h: 26 * clamp(H / 760, 1, 1.7) });
    drawWall();
    sparks = []; floats = []; flashes = []; rings = [];
    paddle.x = W / 2;
    newBall();
    rings.push({ x: W / 2, y: paddle.y, r: 0 }); // a first look at the wall
  }

  function newBall() {
    powerups = []; lasers = [];
    effects.wide = effects.slow = effects.laser = 0;
    combo = 1;
    balls = [{ x: paddle.x, y: 0, vx: 0, vy: 0, stuck: true }];
    state = "ready";
    show("launchHint");
    hud();
  }

  function launch() {
    const a = Math.random() * 0.5 - 0.25;
    for (const b of balls) if (b.stuck) { b.stuck = false; aim(b, Math.sin(a), -Math.cos(a)); }
    state = "playing";
    show(null);
    Audio.play("launch");
  }

  // A tall field needs a faster ball to keep the same rhythm.
  const speed = () => (5.6 + (level - 1) * 0.55) * Math.sqrt(H / 600) * (effects.slow > 0 ? 0.62 : 1);

  function aim(b, x, y) {
    const len = Math.hypot(x, y) || 1;
    x /= len; y /= len;
    if (Math.abs(y) < 0.18) y = y < 0 ? -0.18 : 0.18; // never bounce sideways for ever
    const k = speed() / Math.hypot(x, y);
    b.vx = x * k; b.vy = y * k;
  }

  function loseBall() {
    lives--;
    shake = calm.matches ? 0 : 14;
    Audio.play("lose");
    if (lives > 0) return newBall();
    finish("over", "Game over", "Play again", startGame);
    Audio.play("gameover");
  }

  function clearLevel() {
    Audio.play("levelup");
    if (level < LEVELS.length) return finish("cleared", `Level ${level} cleared`, "Next level", () => { level++; loadLevel(); });
    finish("won", `All ${LEVELS.length} levels cleared`, "Play again", startGame);
    buildName();
    drawWall();
  }

  let next = startGame;
  function finish(to, heading, button, action) {
    state = to;
    next = action;
    powerups = []; lasers = [];
    balls = balls.slice(0, 1);
    effects.wide = effects.slow = effects.laser = 0;
    if (score > best) {
      best = score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* private mode */ }
    }
    hud();
    $("msgHeading").textContent = heading;
    $("msgScore").textContent = score.toLocaleString();
    $("msgBest").textContent = best.toLocaleString();
    $("msgBtn").textContent = button;
    $("messageScreen").classList.toggle("panel--won", to === "won");
    show("messageScreen");
    $("msgBtn").focus();
  }

  function pause() {
    if (state !== "playing") return;
    state = "paused";
    show("pauseScreen");
    $("resumeBtn").focus();
  }
  function resume() {
    if (state !== "paused") return;
    state = "playing";
    show(null);
  }

  // ---------- Power-ups ----------
  const POWERS = [["M", 26], ["W", 24], ["S", 22], ["L", 18], ["+", 6]];

  function maybeDrop(x, y) {
    if (Math.random() > 0.2) return;
    let roll = Math.random() * POWERS.reduce((sum, p) => sum + p[1], 0);
    const pick = POWERS.find((p) => (roll -= p[1]) < 0) || POWERS[0];
    powerups.push({ x, y, letter: pick[0] });
  }

  function take(letter) {
    Audio.play("power");
    if (letter === "M") {
      for (const b of [...balls]) for (const turn of [-0.45, 0.45]) {
        if (balls.length >= 6) return;
        const a = Math.atan2(b.vy, b.vx) + turn;
        const extra = { x: b.x, y: b.y, stuck: false };
        aim(extra, Math.cos(a), Math.sin(a));
        balls.push(extra);
      }
    }
    if (letter === "W") effects.wide = 12 * 60;
    if (letter === "S") { effects.slow = 8 * 60; for (const b of balls) aim(b, b.vx, b.vy); }
    if (letter === "L") effects.laser = 10 * 60;
    if (letter === "+") { lives = Math.min(lives + 1, MAX_LIVES); hud(); }
  }

  function fire() {
    if (effects.laser <= 0) return;
    for (const side of [-1, 1]) lasers.push({ x: paddle.x + side * (paddle.w / 2 - 8), y: paddle.y - 16 });
    Audio.play("laser");
  }

  // ---------- Hits ----------
  function spark(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 4;
      const [, rgb] = SPECTRUM[2 + Math.floor(Math.random() * 6)];
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 1, rgb });
    }
  }

  function hit(b, x, y) {
    b.hp--;
    if (b.hp > 0) {
      spark(x, y, 4);
      Audio.play("crack");
    } else {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const points = Math.round(POINTS[b.max] * combo);
      score += points;
      combo = Math.min(combo + 0.25, 4);
      bricks.splice(bricks.indexOf(b), 1);
      floats.push({ x: cx, y: b.y, text: `+${points}`, life: 1 });
      flashes.push({ x: cx, y: cy, life: 1 });
      spark(cx, cy, 12);
      maybeDrop(cx, cy);
      Audio.play("brick");
      $("scoreVal").textContent = score.toLocaleString();
    }
    drawWall();
  }

  function bounceOffBricks(ball, r) {
    for (const b of bricks) {
      const nx = clamp(ball.x, b.x, b.x + b.w), ny = clamp(ball.y, b.y, b.y + b.h);
      if ((ball.x - nx) ** 2 + (ball.y - ny) ** 2 > r * r) continue;
      // turn back along the axis with the least overlap
      const left = ball.x + r - b.x, right = b.x + b.w - (ball.x - r);
      const top = ball.y + r - b.y, bottom = b.y + b.h - (ball.y - r);
      if (Math.min(left, right) < Math.min(top, bottom)) {
        const s = left < right ? -1 : 1;
        ball.vx = s * Math.abs(ball.vx);
        ball.x += s * Math.min(left, right);
      } else {
        const s = top < bottom ? -1 : 1;
        ball.vy = s * Math.abs(ball.vy);
        ball.y += s * Math.min(top, bottom);
      }
      if (state === "playing") hit(b, nx, ny);
      return;
    }
  }

  function moveBall(ball, dt) {
    const r = ballR();
    const steps = Math.max(1, Math.ceil((Math.hypot(ball.vx, ball.vy) * dt) / (r * 0.8)));
    for (let i = 0; i < steps; i++) {
      ball.x += (ball.vx * dt) / steps;
      ball.y += (ball.vy * dt) / steps;
      if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx); Audio.play(state === "playing" ? "wall" : ""); }
      if (ball.x > W - r) { ball.x = W - r; ball.vx = -Math.abs(ball.vx); Audio.play(state === "playing" ? "wall" : ""); }
      if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy); Audio.play(state === "playing" ? "wall" : ""); }
      bounceOffBricks(ball, r);
      if (state !== "playing") {
        if (ball.y > H - r) { ball.y = H - r; ball.vy = -Math.abs(ball.vy); }
        continue;
      }
      const top = paddle.y - paddle.h / 2;
      if (ball.vy > 0 && ball.y + r >= top && ball.y - r <= paddle.y + paddle.h / 2 && Math.abs(ball.x - paddle.x) <= paddle.w / 2 + r) {
        const a = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1) * (Math.PI / 3);
        ball.y = top - r - 0.5;
        aim(ball, Math.sin(a), -Math.cos(a));
        combo = 1;
        if (sinceRing > 40) { rings.push({ x: ball.x, y: ball.y, r: 0 }); sinceRing = 0; }
        Audio.play("paddle");
      }
      if (ball.y - r > H) { ball.gone = true; return; }
    }
  }

  // ---------- Update ----------
  function update(dt) {
    if (state === "paused") return;
    const playing = state === "playing";

    if (playing || state === "ready") {
      if (pointerX != null) paddle.x += (pointerX - paddle.x) * Math.min(1, 0.4 * dt);
      if (keys.left) paddle.x -= paddle.speed * dt;
      if (keys.right) paddle.x += paddle.speed * dt;
      const wide = 120 * bigger() * (effects.wide > 0 ? 1.6 : 1);
      paddle.w += (wide - paddle.w) * Math.min(1, 0.3 * dt);
      paddle.x = clamp(paddle.x, paddle.w / 2 + 3, W - paddle.w / 2 - 3);
    }

    for (const ball of balls) {
      if (ball.stuck) { ball.x = paddle.x; ball.y = paddle.y - paddle.h / 2 - ballR() - 1; }
      else if (playing || ((state === "title" || state === "won") && !calm.matches)) moveBall(ball, dt);
    }

    if (playing) {
      sinceRing += dt;
      const slow = effects.slow > 0;
      for (const k in effects) effects[k] = Math.max(0, effects[k] - dt);
      if (slow && !effects.slow) for (const b of balls) aim(b, b.vx, b.vy);

      for (const p of powerups) {
        p.y += 2.6 * Math.sqrt(H / 600) * dt;
        if (Math.abs(p.y - paddle.y) < 18 && Math.abs(p.x - paddle.x) < paddle.w / 2 + 14) { p.gone = true; take(p.letter); }
      }
      powerups = powerups.filter((p) => !p.gone && p.y < H + 20);

      for (const l of lasers) {
        l.y -= 11 * dt;
        const b = bricks.find((b) => l.x >= b.x && l.x <= b.x + b.w && l.y <= b.y + b.h && l.y + 14 >= b.y);
        if (b) { l.gone = true; hit(b, l.x, l.y); }
      }
      lasers = lasers.filter((l) => !l.gone && l.y > -20);

      balls = balls.filter((b) => !b.gone);
      if (!bricks.length) clearLevel();
      else if (!balls.length) loseBall();
    }

    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.18 * dt; s.life -= 0.03 * dt; }
    for (const f of floats) { f.y -= 0.6 * dt; f.life -= 0.02 * dt; }
    for (const f of flashes) f.life -= 0.045 * dt;
    for (const r of rings) r.r += 13 * dt;
    sparks = sparks.filter((s) => s.life > 0);
    floats = floats.filter((f) => f.life > 0);
    flashes = flashes.filter((f) => f.life > 0);
    rings = rings.filter((r) => r.r < H + 500);
    shake = Math.max(0, shake - dt);
  }

  // ---------- Light ----------
  function shine(x, y, from, to, strength) {
    const g = lctx.createRadialGradient(x, y, from, x, y, to);
    for (const [at, rgb, a] of SPECTRUM) g.addColorStop(at, `rgba(${rgb},${a * strength})`);
    lctx.fillStyle = g;
    lctx.fillRect(x - to, y - to, to * 2, to * 2);
  }

  function drawLight() {
    lctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, W, H);
    // Resting light: enough to read the name, to see what beat you, or for anyone
    // who asked for less motion and so gets no moving rings.
    const rest = state === "title" ? 0.42 : state === "won" ? 0.9 : state === "over" || state === "paused" ? 0.35 : calm.matches ? 0.3 : 0.08;
    lctx.fillStyle = `rgba(255,255,255,${rest})`;
    lctx.fillRect(0, 0, W, H);
    lctx.globalCompositeOperation = "lighter";
    for (const b of balls) shine(b.x, b.y, 6, reach(), 1);
    for (const l of lasers) shine(l.x, l.y, 2, 70, 0.8);
    if (!calm.matches) for (const f of flashes) shine(f.x, f.y, 0, 150, f.life * 0.7);
    if (!calm.matches) for (const r of rings) {
      const fade = clamp(1 - r.r / (H + 500), 0, 1) * 0.85;
      const outer = r.r + 1, inner = Math.max(0, r.r - 230);
      const g = lctx.createRadialGradient(r.x, r.y, inner, r.x, r.y, outer);
      g.addColorStop(0, "rgba(170,70,255,0)");
      SPECTRUM.slice(2, 8).reverse().forEach(([, rgb], i) => g.addColorStop(0.2 + i * 0.13, `rgba(${rgb},${fade * (0.35 + i * 0.12)})`));
      g.addColorStop(1, "rgba(255,255,255,0)");
      lctx.fillStyle = g;
      lctx.fillRect(0, 0, W, H);
    }
    // keep only what lands on something
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.globalCompositeOperation = "destination-in";
    lctx.drawImage(wall, 0, 0);
  }

  // ---------- Draw ----------
  function draw() {
    drawLight();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 0.5, (Math.random() - 0.5) * shake * 0.5);
    ctx.drawImage(light, 0, 0);
    ctx.scale(ratio, ratio);

    ctx.fillStyle = "#fff";
    if (state === "ready" || state === "playing" || state === "paused") {
      const x = paddle.x - paddle.w / 2, y = paddle.y - paddle.h / 2;
      ctx.fillRect(x, y, paddle.w, paddle.h);
      if (effects.laser > 0) { ctx.fillRect(x + 5, y - 9, 6, 9); ctx.fillRect(x + paddle.w - 11, y - 9, 6, 9); }
    }

    ctx.font = `800 ${13 * clamp(unit, 1.1, 1.7)}px Tektur, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const size = clamp(unit, 1.1, 1.7);
    for (const p of powerups) {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.roundRect(p.x - 17 * size, p.y - 10 * size, 34 * size, 20 * size, 10 * size);
      ctx.fill();
      ctx.fillStyle = "#000";
      ctx.fillText(p.letter, p.x, p.y + size);
    }

    ctx.fillStyle = "#fff";
    for (const l of lasers) ctx.fillRect(l.x - 2, l.y, 4, 16);
    for (const s of sparks) { ctx.fillStyle = `rgba(${s.rgb},${s.life})`; ctx.fillRect(s.x, s.y, 4, 4); }

    for (const b of state === "won" ? [] : balls) {
      const r = ballR();
      const g = ctx.createRadialGradient(b.x, b.y, r * 0.8, b.x, b.y, r * 5);
      g.addColorStop(0, "rgba(255,255,255,0.35)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(b.x - r * 5, b.y - r * 5, r * 10, r * 10);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = `600 ${15 * unit}px Tektur, sans-serif`;
    for (const f of floats) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f.life * 1.6)})`; ctx.fillText(f.text, clamp(f.x, 40, W - 40), f.y); }

    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    const on = [["Wide", effects.wide], ["Slow", effects.slow], ["Laser", effects.laser]].filter(([, t]) => t > 0);
    ctx.fillText(on.map(([name, t]) => `${name} ${Math.ceil(t / 60)}s`).join("   "), 16, H - 14);
  }

  let last = performance.now();
  function frame(now) {
    update(Math.min((now - last) / 16.6667, 2.5));
    last = now;
    draw();
    requestAnimationFrame(frame);
  }

  // ---------- Input ----------
  function act() {
    if (state === "ready") launch();
    else if (state === "playing") fire();
  }

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || $("howModal").open) return;
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") { keys.left = true; pointerX = null; e.preventDefault(); }
    else if (k === "arrowright" || k === "d") { keys.right = true; pointerX = null; e.preventDefault(); }
    else if (k === " " || k === "enter") {
      if (e.target.closest("button, a")) return; // a focused control keeps its own keys
      e.preventDefault();
      if (!e.repeat) act();
    } else if (k === "p" || k === "escape") state === "paused" ? resume() : pause();
    else if (k === "m") toggleMute();
  });
  addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keys.left = false;
    if (k === "arrowright" || k === "d") keys.right = false;
  });

  const field = $("field");
  const follow = (e) => {
    const box = canvas.getBoundingClientRect();
    pointerX = ((e.clientX - box.left) / box.width) * W;
  };
  field.addEventListener("pointermove", follow);
  field.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    follow(e);
    act();
  });

  function hold(button, key) {
    const set = (down) => (e) => { e.preventDefault(); keys[key] = down; if (down) pointerX = null; };
    button.addEventListener("pointerdown", set(true));
    for (const end of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(end, set(false));
  }
  hold($("touchLeft"), "left");
  hold($("touchRight"), "right");
  $("touchLaunch").addEventListener("click", act);
  $("touchpad").addEventListener("contextmenu", (e) => e.preventDefault());

  function release(e, action) {
    e.currentTarget.blur(); // so Space goes back to the game
    action();
  }
  $("playBtn").addEventListener("click", (e) => release(e, startGame));
  $("msgBtn").addEventListener("click", (e) => release(e, () => next()));
  $("resumeBtn").addEventListener("click", (e) => release(e, resume));
  $("pauseBtn").addEventListener("click", (e) => release(e, pause));
  $("muteBtn").addEventListener("click", (e) => release(e, toggleMute));
  $("howBtn").addEventListener("click", () => {
    $("howModal").showModal();
    $("howModal").focus();
    $("howModal").scrollTop = 0;
  });

  function toggleMute() {
    Audio.setMuted(!Audio.isMuted());
    $("muteBtn").textContent = Audio.isMuted() ? "Sound off" : "Sound on";
  }

  addEventListener("blur", () => { keys.left = keys.right = false; pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  addEventListener("resize", resize);

  // ---------- Start ----------
  resize();
  balls = [{ x: W * 0.36, y: H * 0.62, stuck: false }];
  aim(balls[0], 0.62, -0.78);
  hud();
  requestAnimationFrame(frame);
})();
