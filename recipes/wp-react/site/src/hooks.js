import { useCallback, useEffect, useState } from "react";

// --- Tiny hash router ------------------------------------------------------
// A hash router keeps deep links working even on a plain static host, and the
// `_redirects` SPA fallback covers the path-style URLs. Routes we support:
//   #/            → list
//   #/post/:id    → detail
export function parseHash(hash) {
  const clean = (hash || "").replace(/^#/, "");
  const postMatch = clean.match(/^\/post\/(\d+)$/);
  if (postMatch) return { name: "post", id: Number(postMatch[1]) };
  return { name: "list" };
}

// The queue and the story share the screen from this width up. Keep it in step with styles.css.
export const WIDE = "(min-width: 60rem)";

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    let queueTop = 0;
    let current = parseHash(window.location.hash);
    const onChange = () => {
      if (current.name === "list") queueTop = window.scrollY;
      current = parseHash(window.location.hash);
      setRoute(current);
      // On a phone, going back lands where the reader left the queue.
      const top = current.name === "list" && !window.matchMedia(WIDE).matches ? queueTop : 0;
      requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function navigate(to) {
  if (window.location.hash === to) return;
  window.location.hash = to;
}

// --- Storage ----------------------------------------------------------------
// Storage can be blocked. The reader works without it and only forgets.
function load(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do.
  }
}

// --- Theme -----------------------------------------------------------------
// index.html picks the first theme before the page paints.
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      save("reading-room-theme", next);
      return next;
    });
  }, []);
  return { theme, toggle };
}

// --- Reading progress --------------------------------------------------------
// How far down each story the reader has been, from 0 to 1, kept in this browser.
const PROGRESS_KEY = "reading-room-progress";

function loadProgress() {
  try {
    return JSON.parse(load(PROGRESS_KEY)) ?? {};
  } catch {
    return {};
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(loadProgress);
  const record = useCallback((id, fraction) => {
    setProgress((all) => {
      const reached = Math.min(1, Math.round(fraction * 100) / 100);
      if (!(reached > (all[id] ?? 0))) return all;
      const next = { ...all, [id]: reached };
      save(PROGRESS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return { progress, record };
}

// --- Async data ------------------------------------------------------------
// Generic loader with status, abort-on-unmount, and a retry counter so the
// error state can offer a working "Try again" button.
export function useAsync(loader, deps) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setState({ status: "loading", data: null, error: null });
    loader(controller.signal)
      .then((data) => {
        if (active) setState({ status: "success", data, error: null });
      })
      .catch((err) => {
        if (!active || (err && err.name === "AbortError")) return;
        setState({ status: "error", data: null, error: err });
      });
    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, retry };
}

// Debounce a fast-changing value (the search box) so we don't hammer the API.
export function useDebounced(value, ms = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}
