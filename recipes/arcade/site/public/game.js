// Brick Buster: a small brick breaker. The canvas is 480 by 560 and CSS scales it.
// Any key starts it. Left and Right, A and D, mouse, finger or the panel buttons move
// the paddle. Space launches. P pauses.
(function () {
  "use strict";

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  var W = canvas.width;
  var H = canvas.height;
  var $ = function (id) { return document.getElementById(id); };
  var cabinet = $("cabinet");
  var overlay = $("overlay");
  var touch = matchMedia("(pointer: coarse)").matches;

  var AMBERS = ["#ffd98a", "#ffc445", "#ffb000", "#e08a00", "#b96700"];
  var MAGENTA = "#ff4f9e";
  var FULL_PADDLE = 92;

  var state = "start"; // start, playing, paused, over, won
  var score = 0;
  var lives = 3;
  var level = 1;
  var hiscore = 0;
  try { hiscore = Number(localStorage.getItem("qu_brickbuster_hi")) || 0; } catch (_) {}

  var paddle = { w: FULL_PADDLE, h: 12, x: (W - FULL_PADDLE) / 2, y: H - 34, speed: 7 };
  var ball = { r: 7, x: 0, y: 0, vx: 0, vy: 0, stuck: true };
  var bricks = [];
  var held = { left: false, right: false };

  /* ---- Sound, off until asked for ---- */
  var audio = null;
  var sound = false;
  function beep(frequency, length) {
    if (!sound) return;
    var tone = audio.createOscillator();
    var volume = audio.createGain();
    tone.type = "square";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.05, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
    tone.connect(volume).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + length);
  }

  /* ---- Rounds ---- */
  function setHud() {
    $("score").textContent = score;
    $("hiscore").textContent = hiscore;
    $("lives").textContent = lives;
    $("level").textContent = level;
  }
  function buildBricks() {
    bricks = [];
    var rows = Math.min(4 + level, 8);
    for (var row = 0; row < rows; row += 1) {
      for (var col = 0; col < 8; col += 1) {
        // From wave 2 the top row takes two hits. Those bricks are magenta.
        var tough = row === 0 && level > 1;
        bricks.push({
          x: 13 + col * 57, y: 48 + row * 26, w: 55, h: 22,
          color: tough ? MAGENTA : AMBERS[Math.min(row, AMBERS.length - 1)],
          hits: tough ? 2 : 1, points: (rows - row) * 10,
        });
      }
    }
  }
  function resetBall() {
    ball.stuck = true;
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r - 1;
  }
  function launchBall() {
    if (state !== "playing" || !ball.stuck) return;
    var speed = 5 + (level - 1) * 0.6;
    var angle = (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.2);
    ball.stuck = false;
    ball.vx = speed * Math.sin(angle);
    ball.vy = -speed * Math.cos(angle);
    beep(440, 0.08);
  }
  function setState(next, title, text) {
    state = next;
    cabinet.classList.toggle("is-playing", next === "playing");
    $("pauseBtn").textContent = next === "paused" ? "Resume" : "Pause";
    if (!title) return;
    $("overlay-title").textContent = title;
    $("overlay-sub").textContent = text;
  }
  function startRound() {
    buildBricks();
    resetBall();
    setHud();
    setState("playing");
  }
  function primary() {
    if (state === "playing") return;
    canvas.focus({ preventScroll: true });
    if (state === "paused") return setState("playing");
    if (state === "won") {
      level += 1;
      paddle.w = Math.max(64, paddle.w - 6);
    } else {
      score = 0;
      lives = 3;
      level = 1;
      paddle.w = FULL_PADDLE;
      paddle.x = (W - paddle.w) / 2;
    }
    startRound();
  }
  function pause() {
    if (state === "playing") setState("paused", "Paused", touch ? "Tap to resume." : "Press any key to resume.");
  }
  function finish(won) {
    var best = score > hiscore;
    if (best) {
      hiscore = score;
      try { localStorage.setItem("qu_brickbuster_hi", String(hiscore)); } catch (_) {}
    }
    setHud();
    if (won) return setState("won", "Wave clear", "Score " + score + ". " + (touch ? "Tap" : "Press any key") + " for wave " + (level + 1) + ".");
    setState("over", "Game over", (best ? "New local high score: " + score : "Score " + score + ". Local best is " + hiscore) + ". " + (touch ? "Tap" : "Press any key") + " to play again.");
  }

  /* ---- Physics ---- */
  function clampPaddle(x) { paddle.x = Math.max(0, Math.min(W - paddle.w, x)); }

  function update(dt) {
    if (state !== "playing") return;
    clampPaddle(paddle.x + (Number(held.right) - Number(held.left)) * paddle.speed * dt);
    if (ball.stuck) return resetBall();

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }

    if (ball.y - ball.r > H) {
      lives -= 1;
      beep(110, 0.35);
      setHud();
      return lives > 0 ? resetBall() : finish(false);
    }

    // The further from the middle it lands, the wider it leaves.
    if (ball.vy > 0 && ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
        ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
      var hit = Math.max(-1, Math.min(1, (ball.x - paddle.x - paddle.w / 2) / (paddle.w / 2)));
      var speed = Math.min(11, Math.hypot(ball.vx, ball.vy) + 0.06);
      ball.y = paddle.y - ball.r;
      ball.vx = speed * Math.sin((hit * Math.PI) / 3);
      ball.vy = -speed * Math.cos((hit * Math.PI) / 3);
      beep(220, 0.06);
    }

    for (var i = 0; i < bricks.length; i += 1) {
      var b = bricks[i];
      var dx = Math.min(ball.x + ball.r - b.x, b.x + b.w - ball.x + ball.r);
      var dy = Math.min(ball.y + ball.r - b.y, b.y + b.h - ball.y + ball.r);
      if (dx <= 0 || dy <= 0) continue;
      // Send the ball away from the brick, so a two-hit brick is not hit twice at once.
      if (dx < dy) ball.vx = Math.abs(ball.vx) * (ball.x < b.x + b.w / 2 ? -1 : 1);
      else ball.vy = Math.abs(ball.vy) * (ball.y < b.y + b.h / 2 ? -1 : 1);
      b.hits -= 1;
      score += b.hits ? 5 : b.points;
      beep(b.hits ? 330 : 520 + b.points * 4, 0.07);
      if (!b.hits) bricks.splice(i, 1);
      setHud();
      break;
    }
    if (!bricks.length) finish(true);
  }

  /* ---- Drawing ---- */
  function render() {
    ctx.fillStyle = "#04071a";
    ctx.fillRect(0, 0, W, H);
    ctx.shadowBlur = 10;
    bricks.forEach(function (b) {
      ctx.fillStyle = ctx.shadowColor = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      if (b.hits > 1) {
        ctx.fillStyle = "#04071a";
        ctx.fillRect(b.x + 6, b.y + 9, b.w - 12, 4);
      }
    });
    ctx.fillStyle = ctx.shadowColor = "#ffb000";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.fillStyle = ctx.shadowColor = "#fff3d4";
    ctx.fillRect(ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
    ctx.shadowBlur = 0;
    if (ball.stuck && state === "playing") {
      ctx.fillStyle = "#ffdf9e";
      ctx.font = "600 18px 'Sometype Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(touch ? "Tap to launch" : "Press Space to launch", W / 2, paddle.y - 46);
    }
  }
  var last = 0;
  function loop(time) {
    var dt = Math.min((time - last) / 16.667, 2.4);
    last = time;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  /* ---- Input ---- */
  var onScreen = true;
  new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    if (!onScreen) pause();
  }, { threshold: 0.35 }).observe(canvas);
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });

  // Keys that move the page or belong to the browser never start the game.
  var PAGE_KEYS = ["Tab", "Escape", "Shift", "Control", "Alt", "Meta", "CapsLock", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", "ContextMenu"];

  document.addEventListener("keydown", function (event) {
    // Links, buttons and form fields keep their own keys.
    var inControl = event.target !== canvas && event.target.closest("a, button, input, textarea, select");
    if (inControl || !onScreen || event.ctrlKey || event.metaKey || event.altKey) return;
    if (state !== "playing") {
      if (event.repeat || PAGE_KEYS.includes(event.key) || /^F\d+$/.test(event.key)) return;
      event.preventDefault();
      return primary();
    }
    var key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") held.left = true;
    else if (key === "arrowright" || key === "d") held.right = true;
    else if (key === " " || key === "enter") launchBall();
    else if (key === "p" || key === "escape") pause();
    else return;
    event.preventDefault();
  });
  document.addEventListener("keyup", function (event) {
    var key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") held.left = false;
    if (key === "arrowright" || key === "d") held.right = false;
  });

  overlay.addEventListener("click", primary);
  canvas.addEventListener("pointermove", function (event) {
    if (state !== "playing") return;
    var box = canvas.getBoundingClientRect();
    clampPaddle(((event.clientX - box.left) / box.width) * W - paddle.w / 2);
  });
  canvas.addEventListener("click", launchBall);

  function hold(id, side) {
    var button = $(id);
    button.addEventListener("pointerdown", function () { held[side] = true; });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (type) {
      button.addEventListener(type, function () { held[side] = false; });
    });
    // Enter or Space on the button nudges the paddle.
    button.addEventListener("click", function (event) {
      if (event.detail === 0) clampPaddle(paddle.x + (side === "left" ? -46 : 46));
    });
  }
  hold("leftBtn", "left");
  hold("rightBtn", "right");
  $("launchBtn").addEventListener("click", function () { if (state === "playing") launchBall(); else primary(); });
  $("pauseBtn").addEventListener("click", function () { if (state === "paused") primary(); else pause(); });
  $("soundBtn").addEventListener("click", function () {
    sound = !sound;
    if (sound) {
      audio = audio || new AudioContext();
      audio.resume();
      beep(660, 0.12);
    }
    this.setAttribute("aria-pressed", String(sound));
    this.textContent = sound ? "Sound on" : "Sound off";
  });

  if (touch) $("overlay-title").textContent = "Tap anywhere to start";
  buildBricks();
  resetBall();
  setHud();
  requestAnimationFrame(loop);
})();
