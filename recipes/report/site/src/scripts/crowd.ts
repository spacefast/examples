// One dot per respondent. Every canvas holds the same 4,812 people; each
// question gives them a new place to stand, and they walk there from the last one.
import { meta } from '../data/survey';
import { questions, type Question } from '../data/questions';

const TOTAL = meta.respondents;
const WALK = 1000;
const STAGGER = 350;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

type Tone = 0 | 1 | 2; // ink, lit, faint
interface Label { x: number; y: number; text: string; lit?: boolean }
interface Scene { x: Float32Array; y: Float32Array; tone: Uint8Array; gap: number; labels: Label[]; line?: number }
interface Circle { x: number; y: number; r: number; pad: number }

const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Who gives which answer. Different for every question, the same on every visit.
function shuffled(seed: number) {
  const next = random(seed * 7919 + 13);
  const order = Uint16Array.from({ length: TOTAL }, (_, i) => i);
  for (let i = TOTAL - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
const orders = new Map(questions.map((q, i) => [q.id, shuffled(i + 1)]));
const stagger = Float32Array.from({ length: TOTAL }, random(99));

const scene = (gap: number): Scene => ({
  x: new Float32Array(TOTAL), y: new Float32Array(TOTAL), tone: new Uint8Array(TOTAL), gap, labels: [],
});
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const PACK = 0.56; // sunflower radius per dot, in gaps

function toneOf(q: Question, group: number, selected: number): Tone {
  if (q.formation === 'disc') return group === 0 ? 1 : group === 1 ? 0 : 2;
  if (q.formation === 'level') return group === 0 ? 1 : 0;
  if (q.formation === 'forward') return group === 0 ? 1 : 0;
  if (q.formation === 'scale') return group > 2 ? 1 : 0;
  return group === selected ? 1 : 0;
}

function columns(out: Scene, order: Uint16Array, counts: number[], w: number, h: number, tones: Tone[], names: string[]) {
  const slot = w / counts.length;
  const width = slot * 0.84;
  const room = h - 58;
  const gap = Math.min(10, Math.sqrt((width * room) / Math.max(...counts)) * 0.98);
  const across = Math.max(1, Math.floor(width / gap));
  out.gap = gap;
  let i = 0;
  counts.forEach((count, g) => {
    const left = slot * g + (slot - (across - 1) * gap) / 2;
    for (let k = 0; k < count; k++, i++) {
      const p = order[i];
      out.x[p] = left + (k % across) * gap;
      out.y[p] = h - 34 - Math.floor(k / across) * gap;
      out.tone[p] = tones[g];
    }
    out.labels.push({ x: slot * (g + 0.5), y: h - 24, text: names[g], lit: tones[g] === 1 });
  });
}

function queues(out: Scene, order: Uint16Array, counts: number[], w: number, h: number, tones: Tone[], names: string[]) {
  const slot = h / counts.length;
  const depth = slot - 34;
  const gap = Math.min(10, Math.sqrt((w * depth) / Math.max(...counts)) * 0.97);
  const down = Math.max(1, Math.floor(depth / gap));
  out.gap = gap;
  let i = 0;
  counts.forEach((count, g) => {
    for (let k = 0; k < count; k++, i++) {
      const p = order[i];
      out.x[p] = gap / 2 + Math.floor(k / down) * gap;
      out.y[p] = slot * g + 28 + (k % down) * gap;
      out.tone[p] = tones[g];
    }
    out.labels.push({ x: -1, y: slot * g, text: names[g], lit: tones[g] === 1 });
  });
}

// Push circles apart from where they want to be until none overlap.
function settle(spots: [number, number][], radii: number[], pads: number[], w: number, h: number): Circle[] | null {
  const circles = spots.map(([x, y], i) => ({ x: x * w, y: y * h, r: radii[i], pad: pads[i] }));
  for (let step = 0; step < 500; step++) {
    let moved = 0;
    for (let a = 0; a < circles.length; a++) {
      const A = circles[a];
      for (let b = a + 1; b < circles.length; b++) {
        const B = circles[b];
        // The name hangs under each circle, so the space it claims sits a little lower.
        const dx = B.x - A.x || 0.01, dy = B.y + Math.max(B.r, B.pad) - B.r - (A.y + Math.max(A.r, A.pad) - A.r) || 0.01;
        const d = Math.hypot(dx, dy), need = Math.max(A.r, A.pad) + Math.max(B.r, B.pad) + 30;
        if (d < need) {
          const push = (need - d) / 2 / d;
          A.x -= dx * push; A.y -= dy * push; B.x += dx * push; B.y += dy * push;
          moved = Math.max(moved, need - d);
        }
      }
      const side = Math.max(A.r, A.pad) + 2;
      A.x = Math.min(w - side, Math.max(side, A.x));
      A.y = Math.min(h - A.r - 28, Math.max(A.r + 2, A.y));
    }
    if (moved < 1) return circles;
  }
  return null;
}

const SPOTS: Record<string, [number, number][]> = {
  team: [[0.36, 0.36], [0.74, 0.62], [0.36, 0.84], [0.8, 0.22], [0.66, 0.92]],
  country: [[0.17, 0.36], [0.62, 0.25], [0.45, 0.18], [0.84, 0.46], [0.26, 0.08], [0.3, 0.86], [0.5, 0.36], [0.56, 0.1], [0.9, 0.9], [0.6, 0.72]],
  stuck: [[0.36, 0.34], [0.64, 0.7]],
};

function blobs(out: Scene, order: Uint16Array, counts: number[], w: number, h: number, tones: Tone[], names: string[], spots: [number, number][]) {
  const pads = names.map((name) => name.length * 3.6 + 4);
  let gap = Math.sqrt((w * h) / TOTAL);
  let circles: Circle[] | null = null;
  while (!circles && gap > 1.5) {
    gap *= 0.96;
    circles = settle(spots, counts.map((c) => gap * PACK * Math.sqrt(c)), pads, w, h);
  }
  if (!circles) return;
  out.gap = gap;
  let i = 0;
  counts.forEach((count, g) => {
    const { x, y, r } = circles[g];
    for (let k = 0; k < count; k++, i++) {
      const p = order[i], d = gap * PACK * Math.sqrt(k + 0.5);
      out.x[p] = x + Math.cos(k * GOLDEN) * d;
      out.y[p] = y + Math.sin(k * GOLDEN) * d;
      out.tone[p] = tones[g];
    }
    out.labels.push({ x, y: y + r + 5, text: names[g], lit: tones[g] === 1 });
  });
}

function disc(out: Scene, order: Uint16Array, counts: number[], w: number, h: number, tones: Tone[]) {
  const gap = (Math.min(w, h) / 2 - 4) / (PACK * Math.sqrt(TOTAL));
  out.gap = gap;
  let i = 0;
  counts.forEach((count, g) => {
    for (let k = 0; k < count; k++, i++) {
      const p = order[i], d = gap * PACK * Math.sqrt(i + 0.5);
      out.x[p] = w / 2 + Math.cos(i * GOLDEN) * d;
      out.y[p] = h / 2 + Math.sin(i * GOLDEN) * d;
      out.tone[p] = tones[g];
    }
  });
}

function level(out: Scene, order: Uint16Array, counts: number[], w: number, h: number, tones: Tone[], before?: number) {
  const top = 30, tall = h - top;
  const across = Math.floor(Math.sqrt((TOTAL * w) / tall));
  const down = Math.ceil(TOTAL / across);
  const gap = Math.min(w / across, tall / down);
  out.gap = gap;
  const left = (w - across * gap) / 2;
  for (let i = 0; i < TOTAL; i++) {
    const p = order[i];
    out.x[p] = left + (Math.floor(i / down) + 0.5) * gap;
    out.y[p] = h - (i % down + 0.5) * gap;
    out.tone[p] = tones[i < counts[0] ? 0 : 1];
  }
  if (before) {
    out.line = left + (before / 100) * across * gap;
    out.labels.push({ x: Math.min(out.line, w - 40), y: 0, text: `2024: ${before}%` });
  }
}

// The total, written in people.
function figure(w: number, h: number): Scene {
  const text = meta.respondents.toLocaleString('en-US');
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const out = scene(4);
  if (!pen) return out;
  const font = (size: number) => `700 ${size}px "Familjen Grotesk", sans-serif`;
  pen.font = font(100);
  const box = pen.measureText(text);
  const wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
  const high = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  const size = Math.min((w / wide) * 100, (h / high) * 100);
  pen.canvas.width = Math.ceil(w); pen.canvas.height = Math.ceil(h);
  pen.font = font(size);
  pen.fillText(text, (box.actualBoundingBoxLeft * size) / 100, (box.actualBoundingBoxAscent * size) / 100);
  const { data, width, height } = pen.getImageData(0, 0, pen.canvas.width, pen.canvas.height);
  const spots = (gap: number) => {
    const found: [number, number][] = [];
    for (let row = 0, y = gap / 2; y < height; y += gap * 0.87, row++)
      for (let x = row % 2 ? gap : gap / 2; x < width; x += gap)
        if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 127) found.push([x, y]);
    return found;
  };
  let low = 0.8, top = 24;
  for (let i = 0; i < 18; i++) {
    const mid = (low + top) / 2;
    if (spots(mid).length >= TOTAL) low = mid; else top = mid;
  }
  // Any spots left over come off the outline, never out of the middle of a digit.
  const inside = ([x, y]: [number, number]) => {
    let sum = 0;
    for (let a = 0; a < 6; a++) {
      const px = Math.floor(x + Math.cos((a * Math.PI) / 3) * low), py = Math.floor(y + Math.sin((a * Math.PI) / 3) * low);
      sum += px >= 0 && py >= 0 && px < width && py < height ? data[(py * width + px) * 4 + 3] : 0;
    }
    return sum;
  };
  const found = spots(low).map((spot) => ({ spot, depth: inside(spot) })).sort((a, b) => b.depth - a.depth);
  const order = shuffled(77);
  for (let i = 0; i < TOTAL; i++) {
    const [x, y] = found[Math.min(i, found.length - 1)].spot;
    out.x[order[i]] = x; out.y[order[i]] = y;
  }
  out.gap = low;
  return out;
}

function arrange(q: Question, selected: number, w: number, h: number): Scene {
  const answer = q.answers[selected];
  const order = orders.get(q.id)!;
  const names = q.groupLabels ?? q.answers.map((a) => a.label);
  const tones = answer.groups.map((_, g) => toneOf(q, g, selected));
  const out = scene(6);
  if (q.formation === 'columns' || q.formation === 'scale') columns(out, order, answer.groups, w, h, tones, names);
  else if (q.formation === 'queues') queues(out, order, answer.groups, w, h, tones, names);
  else if (q.formation === 'disc') disc(out, order, answer.groups, w, h, tones);
  else if (q.formation === 'level') level(out, order, answer.groups, w, h, tones, answer.before);
  else blobs(out, order, answer.groups, w, h, tones, names, SPOTS[q.id]);
  return out;
}

class Crowd {
  private pen: CanvasRenderingContext2D;
  private now: Scene = scene(4);
  private from: Scene = scene(4);
  private to: Scene = scene(4);
  private frame = 0;
  private arrived = false;
  private colors: string[];
  private w = 0;
  private h = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private labels: HTMLElement | null,
    private pose: (w: number, h: number) => Scene,
    private before: (w: number, h: number) => Scene,
  ) {
    this.pen = canvas.getContext('2d')!;
    const css = getComputedStyle(document.documentElement);
    this.colors = ['--ink', '--blue', '--faint'].map((name) => css.getPropertyValue(name).trim());
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry], io) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      this.arrived = true;
      this.walk();
    }, { threshold: 0.4 }).observe(canvas);
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h || (w === this.w && h === this.h)) return;
    this.w = w; this.h = h;
    const ratio = Math.min(3, devicePixelRatio || 1);
    this.canvas.width = w * ratio; this.canvas.height = h * ratio;
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    cancelAnimationFrame(this.frame);
    this.now = this.arrived || reduced.matches ? this.pose(w, h) : this.before(w, h);
    this.draw();
    this.name(this.arrived || reduced.matches ? this.now.labels : []);
  }

  walk() {
    if (!this.w) return;
    cancelAnimationFrame(this.frame);
    this.to = this.pose(this.w, this.h);
    if (reduced.matches) {
      this.now = this.to;
      this.draw();
      this.name(this.now.labels);
      return;
    }
    this.from = this.now;
    this.now = scene(this.from.gap);
    this.name([]);
    const start = performance.now();
    const step = (time: number) => {
      const t = Math.max(0, time - start);
      const { from, to, now } = this;
      now.gap = from.gap + (to.gap - from.gap) * Math.min(1, t / WALK);
      for (let i = 0; i < TOTAL; i++) {
        const p = Math.min(1, Math.max(0, (t - stagger[i] * STAGGER) / WALK));
        const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
        now.x[i] = from.x[i] + (to.x[i] - from.x[i]) * e;
        now.y[i] = from.y[i] + (to.y[i] - from.y[i]) * e;
        now.tone[i] = e < 0.5 ? from.tone[i] : to.tone[i];
      }
      if (t < WALK + STAGGER) this.frame = requestAnimationFrame(step);
      else { this.now = to; this.name(to.labels); }
      this.draw();
    };
    this.frame = requestAnimationFrame(step);
  }

  private draw() {
    const { pen, now } = this;
    pen.clearRect(0, 0, this.w, this.h);
    const r = now.gap * 0.38;
    for (const tone of [2, 0, 1]) {
      pen.fillStyle = this.colors[tone];
      pen.beginPath();
      for (let i = 0; i < TOTAL; i++) {
        if (now.tone[i] !== tone) continue;
        pen.moveTo(now.x[i] + r, now.y[i]);
        pen.arc(now.x[i], now.y[i], r, 0, 7);
      }
      pen.fill();
    }
    if (now.line) { pen.fillStyle = this.colors[0]; pen.fillRect(now.line - 1.5, 22, 3, this.h - 22); }
  }

  private name(labels: Label[]) {
    this.labels?.replaceChildren(...labels.map((label) => {
      const el = document.createElement('span');
      el.textContent = label.text;
      if (label.lit) el.className = 'lit';
      if (label.x < 0) el.style.cssText = `left:0;top:${label.y}px;transform:none`;
      else el.style.cssText = `left:${label.x}px;top:${label.y}px`;
      return el;
    }));
  }
}

function start() {
  const hero = document.querySelector<HTMLCanvasElement>('[data-crowd="total"]');
  if (hero) new Crowd(hero, null, figure, figure);

  questions.forEach((q, index) => {
    const root = document.getElementById(q.id);
    const canvas = root?.querySelector('canvas');
    const labels = root?.querySelector<HTMLElement>('.crowd-labels');
    const readout = root?.querySelector('.readout');
    if (!root || !canvas || !labels || !readout) return;
    let selected = q.lit;
    const previous = questions[index - 1];
    const crowd = new Crowd(
      canvas, labels,
      (w, h) => arrange(q, selected, w, h),
      (w, h) => (previous ? arrange(previous, previous.lit, w, h) : figure(w, h)),
    );
    const buttons = [...root.querySelectorAll('button')];
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      if (i === selected) return;
      selected = i;
      buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      readout.textContent = q.answers[i].readout;
      canvas.setAttribute('aria-label', q.answers[i].readout);
      crowd.walk();
    }));
  });

  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')];
  const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        const here = link.hash === `#${entry.target.id}`;
        if (here) {
          link.setAttribute('aria-current', 'true');
          const list = link.closest('ul')!;
          list.scrollTo({ left: link.offsetLeft - 16, behavior: reduced.matches ? 'auto' : 'smooth' });
        } else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((section) => spy.observe(section));
}

// The hero is drawn with the page's own typeface, so wait for it.
document.fonts.load('700 100px "Familjen Grotesk"').finally(start);
