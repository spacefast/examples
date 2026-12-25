// The stage: one three.js scene in 3D or 2D, its loop, and what makes a hit
// feel like one (shake, hit stop, zoom, slow motion, particles, floating text).
import * as THREE from "three";

import { input } from "./input";

/** Curves for anything that moves. Nothing in a game moves at a constant speed. */
export const ease = {
  linear: (t: number) => t,
  /** Fast, then settling: things that arrive. */
  out: (t: number) => 1 - (1 - t) ** 3,
  /** Slow, then fast: things that leave or fall. */
  in: (t: number) => t ** 3,
  /** Slow at both ends: cameras and menus. */
  inOut: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  /** Past the end and back: a pickup popping, a tile landing. */
  back: (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  /** A spring that rings: a score counting up, a hit wobble. */
  elastic: (t: number) =>
    t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
};

export type StageOptions = {
  view?: "3d" | "2d";
  /** 2D only: how many world units fit from top to bottom. */
  height?: number;
  /** 2D only: always show at least this many units across, on a narrow phone too. */
  minWidth?: number;
  /** Simulation steps per second. The picture still draws at the display's rate. */
  hz?: number;
  /** Hard pixel edges for pixel art. Turns antialiasing off. */
  pixelated?: boolean;
};

export type BurstOptions = {
  count?: number;
  color?: THREE.ColorRepresentation | THREE.ColorRepresentation[];
  speed?: number;
  seconds?: number;
  size?: number;
  gravity?: number;
  /** 0 keeps flying, 6 stops almost at once, like dust. */
  drag?: number;
  /** Where the burst points. Without it, particles fly everywhere. */
  toward?: { x: number; y: number; z?: number };
  /** How wide around `toward`, from 0 (a jet) to 1 (every direction). */
  spread?: number;
  /** Light (sparks, magic) or matter (dust, debris). */
  glow?: boolean;
};

const LONGEST_FRAME = 0.05; // a stalled tab never teleports anything
const PARTICLES = 1500;

/** One draw call for every particle of a kind. */
class Particles {
  readonly points: THREE.Points;
  #next = 0;
  #life = new Float32Array(PARTICLES);
  #span = new Float32Array(PARTICLES);
  #speed = new Float32Array(PARTICLES * 3);
  #gravity = new Float32Array(PARTICLES);
  #drag = new Float32Array(PARTICLES);
  #size = new Float32Array(PARTICLES);
  #alive = 0;

  constructor(glow: boolean, halfHeight: { value: number }) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(PARTICLES * 3), 3));
    geometry.setAttribute("tint", new THREE.BufferAttribute(new Float32Array(PARTICLES * 3), 3));
    geometry.setAttribute("look", new THREE.BufferAttribute(new Float32Array(PARTICLES * 2), 2));
    const material = new THREE.ShaderMaterial({
      uniforms: { halfHeight },
      transparent: true,
      depthWrite: false,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `
        attribute vec3 tint; attribute vec2 look; uniform float halfHeight;
        varying vec3 vTint; varying float vAlpha;
        void main() {
          vTint = tint; vAlpha = look.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = look.x * projectionMatrix[1][1] * halfHeight / gl_Position.w;
        }`,
      fragmentShader: `
        varying vec3 vTint; varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = ${glow ? "pow(max(0.0, 1.0 - d), 1.6) * 1.8" : "1.0 - smoothstep(0.72, 1.0, d)"};
          if (a * vAlpha < 0.01) discard;
          gl_FragColor = vec4(vTint, a * vAlpha);
          #include <colorspace_fragment>
        }`,
    });
    this.points = new THREE.Points(geometry, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 10;
    this.points.visible = false;
  }

  emit(at: { x: number; y: number; z?: number }, options: BurstOptions) {
    const { count = 16, speed = 5, seconds = 0.5, size = 0.22, gravity = 9, drag = 1.5 } = options;
    const colors = [options.color ?? "#ffffff"].flat().map((color) => new THREE.Color(color));
    const { position, tint } = this.points.geometry.attributes as Record<string, THREE.BufferAttribute>;
    const aim = options.toward
      ? new THREE.Vector3(options.toward.x, options.toward.y, options.toward.z ?? 0).normalize()
      : null;
    const flat = at.z === undefined;
    const way = new THREE.Vector3();
    for (let n = 0; n < count; n += 1) {
      const i = this.#next;
      this.#next = (this.#next + 1) % PARTICLES;
      way.set(Math.random() * 2 - 1, Math.random() * 2 - 1, flat ? 0 : Math.random() * 2 - 1).normalize();
      if (aim) way.lerpVectors(aim, way, options.spread ?? 0.35).normalize();
      way.multiplyScalar(speed * (0.35 + Math.random() * 0.65));
      this.#speed.set([way.x, way.y, way.z], i * 3);
      this.#life[i] = this.#span[i] = seconds * (0.6 + Math.random() * 0.4);
      this.#gravity[i] = gravity;
      this.#drag[i] = drag;
      this.#size[i] = size * (0.6 + Math.random() * 0.8);
      position.setXYZ(i, at.x, at.y, at.z ?? 0.5);
      const color = colors[Math.floor(Math.random() * colors.length)];
      tint.setXYZ(i, color.r, color.g, color.b);
    }
    this.points.visible = true;
  }

  step(seconds: number) {
    if (!this.points.visible) return;
    const { position, look, tint } = this.points.geometry.attributes as Record<string, THREE.BufferAttribute>;
    this.#alive = 0;
    for (let i = 0; i < PARTICLES; i += 1) {
      if (this.#life[i] <= 0) continue;
      this.#life[i] -= seconds;
      const left = Math.max(0, this.#life[i] / this.#span[i]);
      const slow = Math.exp(-this.#drag[i] * seconds);
      const s = i * 3;
      this.#speed[s] *= slow;
      this.#speed[s + 1] = this.#speed[s + 1] * slow - this.#gravity[i] * seconds;
      this.#speed[s + 2] *= slow;
      position.setXYZ(
        i,
        position.getX(i) + this.#speed[s] * seconds,
        position.getY(i) + this.#speed[s + 1] * seconds,
        position.getZ(i) + this.#speed[s + 2] * seconds,
      );
      look.setXY(i, left > 0 ? this.#size[i] * (0.35 + 0.65 * left) : 0, Math.min(1, left * 2));
      this.#alive += 1;
    }
    position.needsUpdate = look.needsUpdate = tint.needsUpdate = true;
    this.points.visible = this.#alive > 0;
  }
}

type Tween = { at: number; seconds: number; step: (t: number) => void; curve: (t: number) => number; done: () => void };

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  readonly view: "3d" | "2d";
  width = 1;
  height = 1;
  /** Visible world size in 2D. Read it in `update`: it changes when a phone turns. */
  readonly world = { width: 1, height: 1 };
  /** Shake, zoom and flash strength, from 0 to 1. Follows the player's reduced motion setting. */
  motion = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.15 : 1;
  /** The hardest shake, in world units. */
  shakeReach: number;
  /** 1 is normal, 0.3 is slow motion. */
  speed = 1;
  paused = false;
  /** "low" once the device cannot keep up: effects that cost a lot switch off. */
  quality: "high" | "low" = "high";
  /** `look.ts` replaces this with its effects chain. */
  render: (seconds: number) => void = () => this.renderer.render(this.scene, this.camera);
  /** Runs when the window changes size. */
  onResize: (() => void)[] = [];

  #options: StageOptions;
  #tweens: Tween[] = [];
  #halfHeight = { value: 1 };
  #sparks: Particles;
  #matter: Particles;
  #trauma = 0;
  #kick = 0;
  #frozen = 0;
  #clock = 0;
  #slowFrames = 0;
  #sharpness = Math.min(window.devicePixelRatio, 2);
  #resize = () => this.fit();

  constructor(readonly canvas: HTMLCanvasElement, options: StageOptions = {}) {
    this.#options = options;
    this.view = options.view ?? "3d";
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !options.pixelated,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = this.view === "3d";
    // Count a whole frame in `renderer.info.render`, not only its last pass.
    this.renderer.info.autoReset = false;
    this.camera =
      this.view === "3d"
        ? new THREE.PerspectiveCamera(55, 1, 0.1, 600)
        : new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    if (this.view === "2d") this.camera.position.z = 50;
    this.shakeReach = this.view === "3d" ? 0.5 : (options.height ?? 12) / 28;
    this.#sparks = new Particles(true, this.#halfHeight);
    this.#matter = new Particles(false, this.#halfHeight);
    this.scene.add(this.#sparks.points, this.#matter.points);
    this.fit();
    window.addEventListener("resize", this.#resize);
    input.listen(canvas);
  }

  /** Match the window. Runs by itself when it changes size or a phone turns. */
  fit() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer.setPixelRatio(this.#options.pixelated ? 1 : this.#sharpness);
    this.renderer.setSize(this.width, this.height, false);
    this.#halfHeight.value = this.renderer.domElement.height / 2;
    const aspect = this.width / this.height;
    if (this.camera instanceof THREE.PerspectiveCamera) {
      this.camera.aspect = aspect;
      // A tall phone would crop the sides, so it sees a little more up and down.
      this.camera.fov = aspect < 1 ? Math.min(80, 55 / Math.sqrt(aspect)) : 55;
    } else {
      const { height = 12, minWidth = 0 } = this.#options;
      this.world.height = Math.max(height, minWidth / aspect);
      this.world.width = this.world.height * aspect;
      this.camera.top = this.world.height / 2;
      this.camera.bottom = -this.camera.top;
      this.camera.right = this.world.width / 2;
      this.camera.left = -this.camera.right;
    }
    this.camera.updateProjectionMatrix();
    for (const run of this.onResize) run();
  }

  /** Shake the camera: 0.2 for a hit, 0.6 for an explosion. Shakes add up and fade. */
  shake(strength = 0.3) {
    this.#trauma = Math.min(1, this.#trauma + strength);
  }

  /** A zoom that snaps in and eases back. */
  punch(amount = 0.05) {
    this.#kick = Math.max(this.#kick, amount * this.motion);
  }

  /** Hit stop: hold everything still so a blow lands. Stay under 0.15 seconds. */
  freeze(seconds = 0.06) {
    this.#frozen = Math.max(this.#frozen, seconds);
  }

  /** Slow motion that eases back to full speed. */
  slow(to = 0.25, seconds = 0.6) {
    this.speed = to;
    void this.tween(seconds * to, (t) => (this.speed = to + (1 - to) * t), ease.in);
  }

  /** A flash over the picture. Never faster than three a second. */
  flash(color = "#ffffff", seconds = 0.18) {
    const sheet = document.createElement("div");
    sheet.className = "kit-flash";
    sheet.style.background = color;
    this.canvas.after(sheet);
    void sheet
      .animate([{ opacity: 0.55 * this.motion }, { opacity: 0 }], { duration: seconds * 1000, easing: "ease-out" })
      .finished.finally(() => sheet.remove());
  }

  /** Move anything over time. Resolves when it is done. */
  tween(seconds: number, step: (t: number) => void, curve = ease.out): Promise<void> {
    return new Promise((done) => this.#tweens.push({ at: 0, seconds, step, curve, done }));
  }

  /** Squash and stretch, keeping the volume: land with 0.35, jump with -0.25. */
  squash(object: THREE.Object3D, amount = 0.3, seconds = 0.28) {
    const base = (object.userData.scale ??= object.scale.clone()) as THREE.Vector3;
    void this.tween(
      seconds,
      (t) => {
        const y = 1 - amount * (1 - t);
        const x = 1 / Math.sqrt(Math.max(0.2, y));
        object.scale.set(base.x * x, base.y * y, base.z * x);
      },
      ease.elastic,
    );
  }

  /** Sparks, dust, debris, a pickup's shine. */
  burst(at: { x: number; y: number; z?: number }, options: BurstOptions = {}) {
    const count = Math.ceil((options.count ?? 16) * (this.quality === "low" ? 0.5 : 1));
    (options.glow === false ? this.#matter : this.#sparks).emit(at, { ...options, count });
  }

  /** Text that pops up where something happened: `stage.float("+10", coin.position)`. */
  float(text: string, at: { x: number; y: number; z?: number }, color = "#ffffff") {
    const spot = new THREE.Vector3(at.x, at.y, at.z ?? 0).project(this.camera);
    if (spot.z > 1) return;
    const label = document.createElement("div");
    label.className = "kit-float";
    label.textContent = text;
    label.style.color = color;
    label.style.left = `${(spot.x * 0.5 + 0.5) * 100}%`;
    label.style.top = `${(0.5 - spot.y * 0.5) * 100}%`;
    this.canvas.after(label);
    label.addEventListener("animationend", () => label.remove());
  }

  /**
   * Run the game. `update` gets a fixed step, so a jump is exactly as high on
   * a 60 Hz phone as on a 144 Hz monitor.
   */
  run(update: (seconds: number) => void) {
    const step = 1 / (this.#options.hz ?? 120);
    let last = 0;
    let owed = 0;
    this.renderer.setAnimationLoop((now) => {
      const real = last === 0 ? 0 : Math.min((now - last) / 1000, LONGEST_FRAME);
      last = now;
      const seconds = this.paused || this.#frozen > 0 ? 0 : real * this.speed;
      this.#frozen = Math.max(0, this.#frozen - real);
      owed += seconds;
      input.poll();
      while (owed >= step) {
        owed -= step;
        update(step);
        input.endStep(step);
      }
      this.#animate(seconds);
      this.renderer.info.reset();
      this.#draw(real);
      this.#watch(real);
    });
  }

  /** Stop the loop and free the graphics memory. */
  dispose() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener("resize", this.#resize);
    this.clear();
    this.renderer.dispose();
  }

  /** Empty the scene for another round. Lights and sky go too. */
  clear() {
    this.#tweens = [];
    this.speed = 1;
    this.#trauma = this.#kick = this.#frozen = 0;
    const keep = [this.#sparks.points, this.#matter.points];
    for (const child of [...this.scene.children]) {
      if (keep.includes(child as THREE.Points)) continue;
      this.scene.remove(child);
      child.traverse((node) => {
        if (node instanceof THREE.Mesh) node.geometry.dispose();
      });
    }
  }

  #animate(seconds: number) {
    if (seconds === 0) return;
    const running = this.#tweens;
    this.#tweens = [];
    for (const tween of running) {
      tween.at += seconds;
      const along = tween.seconds > 0 ? Math.min(tween.at / tween.seconds, 1) : 1;
      tween.step(tween.curve(along));
      if (along === 1) tween.done();
      else this.#tweens.push(tween);
    }
    this.#sparks.step(seconds);
    this.#matter.step(seconds);
  }

  // The shake goes on for the draw and comes off again: the game's own camera
  // code never sees it. Smooth noise reads as an impact, random jumps as a bug.
  #draw(seconds: number) {
    const { camera } = this;
    this.#clock += seconds;
    const force = this.#trauma ** 2 * this.motion;
    this.#trauma = Math.max(0, this.#trauma - seconds * 1.7);
    this.#kick *= Math.exp(-seconds * 9);
    const wave = (seed: number) =>
      Math.sin(this.#clock * 61 + seed) * 0.6 + Math.sin(this.#clock * 97 + seed * 2.3) * 0.4;
    const { x, y, z } = camera.position;
    const roll = camera.rotation.z;
    const { zoom } = camera;
    if (force > 0.0001) {
      camera.translateX(wave(1) * force * this.shakeReach);
      camera.translateY(wave(4) * force * this.shakeReach);
      camera.rotation.z += wave(9) * force * 0.035;
    }
    camera.zoom = zoom * (1 + this.#kick);
    camera.updateProjectionMatrix();
    this.render(seconds);
    camera.position.set(x, y, z);
    camera.rotation.z = roll;
    camera.zoom = zoom;
  }

  // Half a second below 42 frames a second: lower the quality first, then the
  // resolution. A smooth game always looks better than a sharp one.
  #watch(seconds: number) {
    if (seconds === 0 || document.hidden) return;
    this.#slowFrames = seconds > 1 / 42 ? this.#slowFrames + 1 : Math.max(0, this.#slowFrames - 2);
    if (this.#slowFrames < 24) return;
    this.#slowFrames = 0;
    if (this.quality === "high") this.quality = "low";
    else if (this.#sharpness > 0.8) this.#sharpness = Math.max(0.75, this.#sharpness * 0.8);
    else return;
    this.fit();
  }
}
