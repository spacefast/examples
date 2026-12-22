/* Driftfield: draws a flow field and runs the controls.
 * The seed drives both the field and where every line starts, so the same seed,
 * settings and window size always give the same drawing. */

(function () {
  "use strict";

  const DF = window.Driftfield;
  const TAU = Math.PI * 2;
  const STORAGE_KEY = "driftfield:v1";
  const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HEAD_START = 260;  // steps drawn before the first frame, so the page never opens blank
  const FINISHED = 1500;   // steps in a finished still, when auto-evolve is off
  const IDLE_MS = 6000;

  const PALETTES = {
    sunset: { name: "Sunset", colors: ["#e8432a", "#f28c00", "#f4bd2b", "#d92d5b", "#8d3bb0"] },
    ocean: { name: "Ocean", colors: ["#12a594", "#1d8fd6", "#4450d6", "#0a6ea3", "#27b7c9"] },
    mono: { name: "Mono", colors: ["#6f6f78", "#9c9ca5", "#4c4c55", "#bdbdc4", "#5e5e67"] },
    pastel: { name: "Pastel", colors: ["#f08f8f", "#f2b870", "#8ccf7f", "#6cc6d9", "#a394ec"] },
    ember: { name: "Ember", colors: ["#d8231a", "#f0690f", "#f7a325", "#a81c2c", "#6e1322"] },
    aurora: { name: "Aurora", colors: ["#1fae76", "#19a7c4", "#5f6ae6", "#6cc04a", "#a04fd6"] },
  };

  // alpha: strength of one stroke. veil: how much ground covers old lines each time.
  const BACKDROPS = {
    paper: { fill: ["#f7f6f1"], blend: "multiply", alpha: 0.26, veil: 0.05 },
    ink: { fill: ["#0f0e14"], blend: "screen", alpha: 0.22, veil: 0.05 },
    dusk: { fill: ["#221b3a", "#3a2b52", "#1a1530"], blend: "screen", alpha: 0.2, veil: 0.05 },
  };
  const VEIL_EVERY = 26;

  const state = { palette: "sunset", backdrop: "paper", density: 900, speed: 1, weight: 1.4, scale: 0.0026, evolve: true, seed: null };

  const $ = (id) => document.getElementById(id);
  const canvas = $("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  let W = 0, H = 0;
  let noise, random, ground;
  let lines = [];
  let drift = 0, steps = 0;
  let running = true;

  // ---- saved settings -------------------------------------------------------
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      if (PALETTES[saved.palette]) state.palette = saved.palette;
      if (BACKDROPS[saved.backdrop]) state.backdrop = saved.backdrop;
      for (const k of ["density", "speed", "weight", "scale"]) if (Number.isFinite(saved[k])) state[k] = saved[k];
      if (typeof saved.evolve === "boolean") state.evolve = saved.evolve;
      if (Number.isFinite(saved.seed)) state.seed = saved.seed >>> 0;
    } catch (e) { /* unreadable: keep the defaults */ }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  // ---- drawing --------------------------------------------------------------
  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  }

  function coverGround(alpha) {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, W, H);
  }

  // A line takes its colour from where it starts, with a few strays.
  function place(line) {
    line.x = random() * W;
    line.y = random() * H;
    line.left = 40 + random() * 200;
    const region = noise(line.x * state.scale * 0.55 + 40, line.y * state.scale * 0.55 + 40) * 0.75 + 0.5;
    const n = PALETTES[state.palette].colors.length;
    line.color = Math.floor(Math.min(0.999, Math.max(0, region + (random() - 0.5) * 0.34)) * n);
    return line;
  }

  // Density is set for a 1280 by 800 window and follows the real area.
  const lineCount = () => Math.round(state.density * Math.min(2.5, Math.max(0.35, (W * H) / 1024000)));

  function restart(first = CALM ? FINISHED * 0.6 : HEAD_START) {
    const back = BACKDROPS[state.backdrop];
    if (back.fill.length > 1) {
      ground = ctx.createLinearGradient(0, 0, W * 0.4, H);
      back.fill.forEach((c, i) => ground.addColorStop(i / (back.fill.length - 1), c));
    } else ground = back.fill[0];
    noise = DF.makeNoise(DF.mulberry32(state.seed));
    random = DF.mulberry32(state.seed ^ 0x9e3779b9);
    drift = 0;
    steps = 0;
    coverGround(1);
    lines = Array.from({ length: lineCount() }, () => place({}));
    while (steps < first) step();
  }

  function step() {
    const { colors } = PALETTES[state.palette];
    const back = BACKDROPS[state.backdrop];
    const reach = 1.6 * state.speed;
    if (state.evolve && steps % VEIL_EVERY === VEIL_EVERY - 1) coverGround(back.veil);

    const paths = colors.map(() => new Path2D());
    for (const line of lines) {
      const angle = noise(line.x * state.scale + drift, line.y * state.scale + drift) * TAU * 2;
      const path = paths[line.color];
      path.moveTo(line.x, line.y);
      line.x += Math.cos(angle) * reach;
      line.y += Math.sin(angle) * reach;
      path.lineTo(line.x, line.y);
      if (--line.left < 0 || line.x < -20 || line.x > W + 20 || line.y < -20 || line.y > H + 20) place(line);
    }
    ctx.globalCompositeOperation = back.blend;
    ctx.globalAlpha = back.alpha;
    ctx.lineWidth = state.weight;
    paths.forEach((path, i) => { ctx.strokeStyle = colors[i]; ctx.stroke(path); });

    if (state.evolve) drift += 0.00054 * state.speed;
    steps++;
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!running) return;
    step();
    if (!state.evolve && steps % FINISHED === 0) {
      setRunning(false);
      toast("Drawing finished");
    }
  }

  // ---- actions --------------------------------------------------------------
  function setRunning(on) {
    running = on;
    $("playpause").textContent = on ? "Pause" : "Resume";
  }

  function load(seed) {
    state.seed = seed >>> 0;
    const name = DF.seedToString(state.seed);
    $("seedReadout").textContent = name;
    history.replaceState(null, "", "#" + name);
    restart();
    if (!CALM) setRunning(true);
    save();
    return name;
  }

  function newSeed() {
    toast("New seed: " + load(DF.randomSeed()));
  }

  function clear() {
    restart(0); // clearing is a request to watch it draw again
    setRunning(true);
  }

  function savePNG() {
    const file = "driftfield-" + DF.seedToString(state.seed) + ".png";
    canvas.toBlob((blob) => {
      if (!blob) return toast("Could not save PNG. Seed: " + DF.seedToString(state.seed));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      toast("Saved " + file);
    });
  }

  let toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
  }

  // ---- controls -------------------------------------------------------------
  function dressPage() {
    document.documentElement.dataset.backdrop = state.backdrop;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--ground").trim();
  }

  let queued;
  function redraw() {
    save();
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => restart()); // once per frame while a slider moves
  }

  for (const [key, { name, colors }] of Object.entries(PALETTES)) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="radio" name="palette" value="${key}"><span class="bands">${colors.map((c) => `<i style="background:${c}"></i>`).join("")}</span><span>${name}</span>`;
    $("palettes").append(label);
  }

  const SLIDERS = {
    density: (v) => v,
    speed: (v) => v.toFixed(1) + "×",
    weight: (v) => v.toFixed(1) + "px",
    scale: (v) => (v < 0.0016 ? "Broad" : v < 0.0034 ? "Medium" : "Fine"),
  };

  function wire() {
    for (const [id, format] of Object.entries(SLIDERS)) {
      const input = $(id), out = $(id + "Val");
      input.value = state[id];
      out.textContent = format(state[id]);
      input.addEventListener("input", () => {
        state[id] = parseFloat(input.value);
        out.textContent = format(state[id]);
        redraw();
      });
    }
    for (const kind of ["palette", "backdrop"]) {
      for (const input of document.querySelectorAll(`input[name="${kind}"]`)) {
        input.checked = input.value === state[kind];
        input.addEventListener("change", () => {
          state[kind] = input.value;
          dressPage();
          redraw();
        });
      }
    }
    $("evolve").checked = state.evolve;
    $("evolve").addEventListener("change", () => {
      state.evolve = $("evolve").checked;
      setRunning(true);
      save();
    });

    $("reseed").addEventListener("click", newSeed);
    $("clear").addEventListener("click", clear);
    $("export").addEventListener("click", savePNG);
    $("playpause").addEventListener("click", () => setRunning(!running));
    $("seedpill").addEventListener("click", () => {
      const seed = DF.seedToString(state.seed);
      navigator.clipboard.writeText(location.href).then(() => toast("Seed link copied"), () => toast("Seed " + seed));
    });
    $("seedForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const seed = DF.stringToSeed($("seedInput").value);
      if (seed == null) return toast("Invalid seed. Use a code like DF-7K3Q09.");
      $("seedInput").value = "";
      toast("Loaded seed " + load(seed));
    });
    $("toggle-panel").addEventListener("click", () => openTray($("controls").hidden));

    addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape" && !$("controls").hidden) { openTray(false); $("toggle-panel").focus(); }
      if (e.target.matches("input")) return;
      const key = e.key.toLowerCase();
      if (key === " " && !e.target.matches("button")) { e.preventDefault(); setRunning(!running); }
      else if (key === "r") newSeed();
      else if (key === "s") savePNG();
      else if (key === "c") clear();
    });
    addEventListener("hashchange", () => {
      const seed = DF.stringToSeed(location.hash.slice(1));
      if (seed != null && seed !== state.seed) load(seed);
    });
  }

  function openTray(open) {
    $("controls").hidden = !open;
    $("toggle-panel").setAttribute("aria-expanded", String(open));
    $("toggle-panel").querySelector(".wide").textContent = open ? "Hide controls" : "Controls";
  }

  // ---- the bar slides away while nobody is using it ---------------------------
  let idleTimer;
  function wake() {
    document.documentElement.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      const inUse = !$("controls").hidden || !running || $("chrome").matches(":hover") || document.querySelector(".chrome :focus-visible");
      if (inUse) wake();
      else document.documentElement.classList.add("idle");
    }, IDLE_MS);
  }
  for (const type of ["pointermove", "pointerdown", "keydown", "focusin"]) addEventListener(type, wake);

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // a phone hiding its address bar must not wipe the drawing
      if (innerWidth === W && Math.abs(innerHeight - H) < 130) return;
      sizeCanvas();
      restart();
    }, 180);
  });

  // ---- start ----------------------------------------------------------------
  restore();
  dressPage();
  sizeCanvas();
  wire();
  const linked = DF.stringToSeed(location.hash.slice(1)); // a shared link wins
  load(linked ?? state.seed ?? DF.randomSeed());
  if (CALM) setRunning(false);
  wake();
  requestAnimationFrame(frame);
})();
