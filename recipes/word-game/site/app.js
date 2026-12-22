/* Lexicle: a daily five-letter word game. Plain JavaScript, no dependencies.
   words.js holds the answers and the other accepted guesses. */
(() => {
  "use strict";

  const ANSWERS = window.LEXICLE_ANSWERS;
  const VALID = new Set([...ANSWERS, ...window.LEXICLE_EXTRA]);
  const TRIES = 6;
  const LETTERS = 5;
  const STORE_KEY = "lexicle.state.v1";
  const STATS_KEY = "lexicle.stats.v1";
  const THEME_KEY = "lexicle.theme.v1";
  const EPOCH = Date.UTC(2024, 0, 1); // puzzle 0
  const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((done) => setTimeout(done, CALM ? 0 : ms));

  // ---- the word of the day ------------------------------------------------
  function todayIndex() {
    const now = new Date();
    return Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - EPOCH) / 86400000);
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  // A large stride with no common factor visits every answer once, out of order.
  // Changing it changes everyone's word, so leave it alone once the game is live.
  function wordForIndex(i) {
    const n = ANSWERS.length;
    let stride = 1103515245 % n;
    if (gcd(stride, n) !== 1) stride = 1;
    return ANSWERS[(((i * stride) % n) + n) % n];
  }

  // Right spots first. A letter then counts as "present" only while the answer still
  // has an unused copy of it.
  function scoreGuess(guess, answer) {
    const result = Array(LETTERS).fill("absent");
    const left = {};
    for (const c of answer) left[c] = (left[c] || 0) + 1;
    [...guess].forEach((c, i) => { if (c === answer[i]) { result[i] = "correct"; left[c]--; } });
    [...guess].forEach((c, i) => { if (result[i] === "absent" && left[c] > 0) { result[i] = "present"; left[c]--; } });
    return result;
  }

  // ---- saved game and stats -----------------------------------------------
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch { /* private mode */ }
  }

  let practice = false;
  let state = dailyGame();
  let stats = read(STATS_KEY);
  if (!Array.isArray(stats?.dist) || stats.dist.length !== TRIES) {
    stats = { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, dist: Array(TRIES).fill(0), lastWonIndex: null };
  }
  let typed = "";
  let busy = false;

  function dailyGame() {
    const index = todayIndex();
    const answer = wordForIndex(index);
    const saved = read(STORE_KEY);
    if (saved?.index === index && saved.answer === answer && Array.isArray(saved.guesses)) return saved;
    return { index, answer, guesses: [], status: "playing" };
  }

  function record() {
    if (practice) return;
    stats.played++;
    if (state.status === "won") {
      stats.wins++;
      stats.dist[state.guesses.length - 1]++;
      stats.currentStreak = stats.lastWonIndex === state.index - 1 ? stats.currentStreak + 1 : 1;
      stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
      stats.lastWonIndex = state.index;
    } else {
      stats.currentStreak = 0;
    }
    write(STATS_KEY, JSON.stringify(stats));
  }

  // ---- drawing --------------------------------------------------------------
  const nowTiles = Array.from({ length: LETTERS }, () => $("now").appendChild(document.createElement("span")));

  function drawTyped() {
    nowTiles.forEach((tile, i) => {
      const isNew = typed[i] && tile.textContent !== typed[i];
      tile.textContent = typed[i] || "";
      tile.className = typed[i] ? `typed${isNew ? " pop" : ""}` : i === typed.length ? "next" : "";
    });
    $("now").setAttribute("aria-label", typed ? `Your guess: ${[...typed].join(" ")}` : "Your guess");
  }

  const WORDS = { correct: "right spot", present: "different spot", absent: "not in the word" };
  const spoken = (guess) => scoreGuess(guess, state.answer).map((s, i) => `${guess[i]} ${WORDS[s]}`).join(", ");

  function drawPast(fresh) {
    // the last guess of a finished round stays in the big row
    const past = state.status === "won" ? state.guesses.slice(0, -1) : state.guesses;
    $("guesses").innerHTML = past.map((guess, n) => {
      const tiles = scoreGuess(guess, state.answer).map((s, i) => `<span class="tile ${s}">${guess[i]}</span>`).join("");
      return `<li class="guess${fresh && n === past.length - 1 ? " fresh" : ""}" role="img" aria-label="${guess}: ${spoken(guess)}">${tiles}</li>`;
    }).join("");
    $("intro").hidden = past.length > 0 || state.status !== "playing";
    $("intro-title").textContent = practice ? "Practice round. Does not count toward stats." : "Guess today's five-letter word in six tries.";
  }

  function drawKeys() {
    const rank = { absent: 1, present: 2, correct: 3 };
    const known = {};
    for (const guess of state.guesses) {
      scoreGuess(guess, state.answer).forEach((s, i) => {
        if (rank[s] > (rank[known[guess[i]]] || 0)) known[guess[i]] = s;
      });
    }
    for (const key of document.querySelectorAll(".key:not(.wide)")) {
      const s = known[key.dataset.key];
      key.className = `key ${s || ""}`;
      key.setAttribute("aria-label", s ? `${key.dataset.key}, ${WORDS[s]}` : key.dataset.key);
    }
  }

  function drawFooter() {
    const over = state.status !== "playing";
    $("keyboard").hidden = over;
    $("result").hidden = !over;
    const late = !practice && state.index !== todayIndex(); // finished after midnight
    $("share-btn").hidden = practice;
    $("countdown").hidden = practice || late;
    $("today-btn").hidden = !practice && !late;
    $("practice-btn").hidden = late;
    if (!over) return;
    $("result-title").textContent = state.status === "won" ? `Solved in ${state.guesses.length}` : `The word was ${state.answer}`;
    nowTiles.forEach((tile, i) => {
      tile.textContent = state.answer[i];
      tile.className = state.status === "won" ? "correct" : "typed";
    });
    $("now").setAttribute("aria-label", state.answer);
  }

  function drawAll() {
    typed = "";
    drawTyped();
    drawPast();
    drawKeys();
    drawFooter();
  }

  // ---- playing --------------------------------------------------------------
  const KEYS = [[..."QWERTYUIOP"], [..."ASDFGHJKL"], ["ENTER", ..."ZXCVBNM", "BACK"]];
  const BACK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12zM11.500 9.500l5 5M16.500 9.500l-5 5"/></svg>';
  $("keyboard").innerHTML = KEYS.map((row) => `<div class="row">${row.map((k) =>
    k === "ENTER" ? '<button class="key wide" type="button" data-key="ENTER">Enter</button>'
      : k === "BACK" ? `<button class="key wide" type="button" data-key="BACK" aria-label="Backspace">${BACK_ICON}</button>`
        : `<button class="key" type="button" data-key="${k}">${k}</button>`).join("")}</div>`).join("");

  function press(key) {
    if (busy || state.status !== "playing") return;
    // The first letter after midnight belongs to the new word.
    if (!practice && !typed && !state.guesses.length && state.index !== todayIndex()) dealToday();
    if (key === "ENTER") return submit();
    if (key === "BACK") typed = typed.slice(0, -1);
    else if (typed.length < LETTERS) typed += key;
    drawTyped();
  }

  function refuse(text) {
    say(text);
    $("now").classList.remove("shake");
    void $("now").offsetWidth; // restart the animation
    $("now").classList.add("shake");
  }

  async function submit() {
    if (typed.length < LETTERS) return refuse("Need five letters");
    if (!VALID.has(typed)) return refuse("Not in word list");

    // Settle and save the turn first, so closing the page mid-reveal loses nothing.
    const guess = typed;
    const score = scoreGuess(guess, state.answer);
    state.guesses.push(guess);
    if (guess === state.answer) state.status = "won";
    else if (state.guesses.length === TRIES) state.status = "lost";
    if (state.status !== "playing") record();
    if (!practice) write(STORE_KEY, JSON.stringify(state));

    busy = true;
    say("");
    for (const [i, s] of score.entries()) {
      nowTiles[i].classList.add("turn");
      await wait(170);
      nowTiles[i].className = `${s} turn`;
      await wait(50);
    }
    $("said").textContent = spoken(guess);
    await wait(state.status === "won" ? 500 : 620);
    busy = false;

    drawKeys();
    if (state.status !== "won") drawPast(true);
    if (state.status === "playing") {
      typed = "";
      drawTyped();
    } else {
      drawFooter();
      $("result-title").focus({ preventScroll: true });
    }
  }

  let messageTimer;
  function say(text) {
    $("message").textContent = text;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { $("message").textContent = ""; }, 2200);
  }

  // ---- stats ------------------------------------------------------------------
  function openStats() {
    const alive = stats.lastWonIndex != null && stats.lastWonIndex >= todayIndex() - 1;
    const numbers = [
      ["Played", stats.played],
      ["Win %", stats.played ? Math.round((stats.wins / stats.played) * 100) : 0],
      ["Current streak", alive ? stats.currentStreak : 0],
      ["Max streak", stats.maxStreak],
    ];
    $("stats-numbers").innerHTML = numbers.map(([name, n]) => `<div><dt>${name}</dt><dd>${n}</dd></div>`).join("");
    const most = Math.max(1, ...stats.dist);
    const today = !practice && state.status === "won" ? state.guesses.length : 0;
    $("dist").innerHTML = stats.dist.map((n, i) =>
      `<li${i + 1 === today ? ' class="current"' : ""}><span>${i + 1}</span><b style="width:${(n / most) * 90}%">${n}</b></li>`).join("");
    $("stats-modal").showModal();
  }

  // ---- sharing ----------------------------------------------------------------
  const SQUARES = { correct: "🟦", present: "🟧", absent: "⬛" };
  async function share() {
    const tries = state.status === "won" ? state.guesses.length : "X";
    const grid = state.guesses.map((g) => scoreGuess(g, state.answer).map((s) => SQUARES[s]).join("")).join("\n");
    const text = `Lexicle ${state.index} ${tries}/${TRIES}\n\n${grid}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { return await navigator.share({ text }); }
      catch (e) { if (e.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      say("Result copied");
    } catch {
      say("Could not copy result");
    }
  }

  // ---- countdown to the next word ------------------------------------------------
  let day = todayIndex();
  function tick() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const s = Math.floor((next - now) / 1000);
    $("cd-time").textContent = [s / 3600, (s % 3600) / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
    const newDay = todayIndex() !== day;
    day = todayIndex();
    if (practice || busy || state.index === day) return;
    // A new day deals a new word, but never in the middle of a round or a typed guess.
    // A round finished after midnight stays up until the player moves on.
    if (state.status === "playing" ? !state.guesses.length && !typed : newDay) dealToday();
  }

  function dealToday() {
    practice = false;
    state = dailyGame();
    drawAll();
  }

  function startPractice() {
    practice = true;
    state = { index: state.index, answer: ANSWERS[Math.floor(Math.random() * ANSWERS.length)], guesses: [], status: "playing" };
    $("stats-modal").close();
    document.activeElement.blur();
    drawAll();
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#12141a" : "#ffffff";
  }

  // ---- input --------------------------------------------------------------------
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (e.key === "Backspace") press("BACK");
    else if (/^[a-z]$/i.test(e.key)) {
      document.activeElement.blur(); // so Enter sends the guess
      press(e.key.toUpperCase());
    } else if (e.key === "Enter" && !e.target.closest("button, a")) press("ENTER");
  });
  // A clicked button lets go of focus, so Enter on a real keyboard still sends the guess.
  document.addEventListener("click", (e) => { if (e.detail) e.target.closest("button")?.blur(); }, true);
  $("keyboard").addEventListener("click", (e) => {
    const key = e.target.closest(".key");
    if (key) press(key.dataset.key);
  });
  $("help-btn").addEventListener("click", () => $("help-modal").showModal());
  $("stats-btn").addEventListener("click", openStats);
  $("share-btn").addEventListener("click", share);
  $("today-btn").addEventListener("click", dealToday);
  document.querySelectorAll("[data-practice]").forEach((b) => b.addEventListener("click", startPractice));
  $("theme-btn").addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(theme);
    write(THEME_KEY, theme);
  });

  // ---- start --------------------------------------------------------------------
  let theme = "light";
  try { theme = localStorage.getItem(THEME_KEY) || theme; } catch { /* private mode */ }
  setTheme(theme);
  drawAll();
  tick();
  setInterval(tick, 1000);
})();
