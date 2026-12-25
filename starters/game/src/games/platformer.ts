// Lantern Run: a 2D platformer. The level comes from the seed, the feel from
// `Runner` in arcade.ts, the art from canvas code you can replace with sprites.
import * as THREE from "three";

import { glow, paint, scatter } from "../kit/art";
import { clamp, damp, Follow, near, rng, Runner, type TileMap } from "../kit/arcade";
import { input, rumble } from "../kit/input";
import { light, looks } from "../kit/look";
import { sounds } from "../kit/sound";
import { ease, type Stage } from "../kit/stage";
import { hud } from "../kit/ui";
import { buildLevel } from "./levels";

const PAR = 90;

type Thing = { x: number; y: number; mesh: THREE.Object3D; gone: boolean };
type Slime = Thing & { vx: number };

/** Hills and trees far behind, each layer slower than the one in front. */
function backdrop(stage: Stage, seed: number) {
  const random = rng(seed);
  const layers = [
    { depth: 0.94, color: "#53407f", y: 1.6, rough: 1.5, trees: false },
    { depth: 0.82, color: "#432f6b", y: 0.4, rough: 1.2, trees: false },
    { depth: 0.62, color: "#2f2150", y: -1, rough: 0.7, trees: true },
  ].map((layer, n) => {
    const hills = paint(48, 13, (c, w, h) => {
      const unit = w / 48;
      c.fillStyle = layer.color;
      c.beginPath();
      c.moveTo(0, h);
      const phase = random.range(0, 6);
      // Whole waves across the width, so the layer repeats without a seam.
      for (let x = 0; x <= w; x += 6) {
        const t = (x / w) * Math.PI * 2;
        c.lineTo(x, h * 0.45 - (Math.sin(t * 3 + phase) + Math.sin(t * 7 + phase * 2) * 0.4) * unit * layer.rough);
      }
      c.lineTo(w, h);
      c.fill();
      for (let k = 0; layer.trees && k < 34; k += 1) {
        const x = random.range(1.5, 46.5) * unit;
        const t = (x / w) * Math.PI * 2;
        const ground = h * 0.45 - (Math.sin(t * 3 + phase) + Math.sin(t * 7 + phase * 2) * 0.4) * unit * layer.rough;
        const tall = random.range(1.6, 3.6) * unit;
        for (let tier = 0; tier < 3; tier += 1) {
          const wide = tall * (0.34 - tier * 0.08);
          c.beginPath();
          c.moveTo(x - wide, ground - tall * (tier * 0.26) + 4);
          c.lineTo(x, ground - tall * (0.5 + tier * 0.25));
          c.lineTo(x + wide, ground - tall * (tier * 0.26) + 4);
          c.fill();
        }
      }
      const fog = c.createLinearGradient(0, h * 0.35, 0, h);
      fog.addColorStop(0, "rgba(255,150,120,0)");
      fog.addColorStop(1, `rgba(255,150,130,${0.34 - n * 0.09})`);
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = fog;
      c.fillRect(0, 0, w, h);
    }, 40);
    const twin = hills.clone();
    const group = new THREE.Group();
    group.add(hills, twin);
    group.position.z = -30 + n * 4;
    // On the meshes: a renderOrder on a group sorts the whole group first.
    hills.renderOrder = twin.renderOrder = -10 + n;
    stage.scene.add(group);
    return { ...layer, group, twin };
  });
  const sky = paint(4, 4, (c, w, h) => {
    const fade = c.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "#2a2259");
    fade.addColorStop(0.55, "#a34f7d");
    fade.addColorStop(1, "#ff9d6c");
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
  }, 64);
  sky.position.z = -40;
  sky.renderOrder = -20;
  const moon = glow("#ffdcae", 9, 0.5);
  moon.add(paint(1.7, 1.7, (c, w) => {
    c.fillStyle = "#f6dfb9";
    c.beginPath();
    c.arc(w / 2, w / 2, w * 0.49, 0, 7);
    c.fill();
    c.fillStyle = "#e6c79c";
    for (const [x, y, r] of [[0.36, 0.38, 0.09], [0.6, 0.62, 0.13], [0.66, 0.3, 0.05]]) {
      c.beginPath();
      c.arc(x * w, y * w, r * w, 0, 7);
      c.fill();
    }
  }));
  moon.renderOrder = -15;
  moon.children[0].renderOrder = -14;
  stage.scene.add(sky, moon);
  return (x: number, y: number) => {
    const { width, height } = stage.world;
    sky.position.set(x, y, -40);
    sky.scale.set(width / 4 + 0.5, height / 4 + 0.5, 1);
    moon.position.set(x + width * 0.24, y + height * 0.24, -35);
    for (const layer of layers) {
      const shift = x * layer.depth;
      const at = shift + Math.round((x - shift) / 48) * 48;
      layer.group.position.x = at;
      layer.group.position.y = y * layer.depth + layer.y;
      layer.twin.position.x = x > at ? 48 : -48;
    }
  };
}

/** Ground from the map: a grassy top where there is air above, earth below. */
function ground(stage: Stage, map: TileMap) {
  const earth = (top: boolean) =>
    paint(1, 1, (c, w) => {
      c.fillStyle = "#3a2348";
      c.fillRect(0, 0, w, w);
      c.fillStyle = "#4b2e58";
      for (const [x, y, r] of [[0.2, 0.55, 0.07], [0.7, 0.4, 0.1], [0.5, 0.82, 0.06], [0.88, 0.8, 0.05]]) {
        c.beginPath();
        c.arc(x * w, y * w, r * w, 0, 7);
        c.fill();
      }
      if (!top) return;
      c.fillStyle = "#2f8f6b";
      c.fillRect(0, 0, w, w * 0.26);
      for (let n = 0; n < 4; n += 1) {
        c.beginPath();
        c.arc((n + 0.5) * (w / 4), w * 0.25, w * 0.13, 0, 7);
        c.fill();
      }
      c.fillStyle = "#6fe0a0";
      c.fillRect(0, 0, w, w * 0.09);
    });
  const ledge = paint(1, 1, (c, w) => {
    c.fillStyle = "#8a5a3c";
    c.beginPath();
    c.roundRect(0, 0, w, w * 0.3, w * 0.06);
    c.fill();
    c.fillStyle = "#c98d58";
    c.fillRect(0, 0, w, w * 0.1);
  });
  const spots: Record<string, { x: number; y: number; z: number }[]> = { top: [], fill: [], ledge: [] };
  map.each((tile, x, y) => {
    if (tile === "#") spots[map.solid(x, y + 1) ? "fill" : "top"].push({ x: x + 0.5, y: y + 0.5, z: 0 });
    if (tile === "-") spots.ledge.push({ x: x + 0.5, y: y + 0.5, z: 0 });
  });
  // Earth goes on below the level, so no camera ever sees its underside.
  for (let x = 0; x < map.width; x += 1) if (map.solid(x, 0)) for (let y = 1; y < 14; y += 1) spots.fill.push({ x: x + 0.5, y: 0.5 - y, z: 0 });
  for (const [kind, sprite] of [["top", earth(true)], ["fill", earth(false)], ["ledge", ledge]] as const) {
    if (spots[kind].length) stage.scene.add(scatter(new THREE.PlaneGeometry(1.004, 1.004), sprite.material, spots[kind]));
  }
}

function heroSprite() {
  const body = new THREE.Group();
  const skin = paint(1.1, 1.2, (c, w, h) => {
    c.fillStyle = "#ffcf4d";
    c.strokeStyle = "#1b1030";
    c.lineWidth = w * 0.06;
    c.beginPath();
    c.roundRect(w * 0.14, h * 0.1, w * 0.72, h * 0.86, w * 0.3);
    c.fill();
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.beginPath();
    c.ellipse(w * 0.36, h * 0.26, w * 0.1, h * 0.06, -0.5, 0, 7);
    c.fill();
    c.fillStyle = "#1b1030";
    for (const x of [0.52, 0.72]) {
      c.beginPath();
      c.ellipse(w * x, h * 0.42, w * 0.05, h * 0.095, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = "#ff8a5c";
    c.beginPath();
    c.ellipse(w * 0.42, h * 0.56, w * 0.07, h * 0.035, 0, 0, 7);
    c.fill();
  });
  skin.position.y = 0.55;
  body.add(skin);
  body.position.z = 2;
  return body;
}

const coinSprite = () =>
  paint(0.8, 0.8, (c, w) => {
    const glow = c.createRadialGradient(w / 2, w / 2, w * 0.1, w / 2, w / 2, w / 2);
    glow.addColorStop(0, "rgba(255,226,120,0.8)");
    glow.addColorStop(1, "rgba(255,200,80,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, w);
    c.fillStyle = "#ffe27a";
    c.beginPath();
    c.arc(w / 2, w / 2, w * 0.24, 0, 7);
    c.fill();
    c.fillStyle = "#fffbe0";
    c.beginPath();
    c.arc(w * 0.44, w * 0.44, w * 0.09, 0, 7);
    c.fill();
  });

const slimeSprite = () =>
  paint(1, 0.8, (c, w, h) => {
    c.fillStyle = "#ff5d8f";
    c.strokeStyle = "#1b1030";
    c.lineWidth = w * 0.06;
    c.beginPath();
    c.moveTo(w * 0.06, h * 0.95);
    c.bezierCurveTo(w * 0.05, -h * 0.05, w * 0.95, -h * 0.05, w * 0.94, h * 0.95);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#1b1030";
    for (const x of [0.38, 0.64]) {
      c.beginPath();
      c.arc(w * x, h * 0.55, w * 0.055, 0, 7);
      c.fill();
    }
  });

const spikeSprite = () =>
  paint(1, 0.6, (c, w, h) => {
    c.fillStyle = "#e9e3ff";
    for (let n = 0; n < 3; n += 1) {
      c.beginPath();
      c.moveTo((n / 3) * w, h);
      c.lineTo(((n + 0.5) / 3) * w, h * 0.08);
      c.lineTo(((n + 1) / 3) * w, h);
      c.fill();
    }
  });

const springSprite = () =>
  paint(1, 0.6, (c, w, h) => {
    c.fillStyle = "#1b1030";
    c.fillRect(w * 0.2, h * 0.5, w * 0.6, h * 0.5);
    c.fillStyle = "#4de1ff";
    c.beginPath();
    c.roundRect(w * 0.06, h * 0.16, w * 0.88, h * 0.36, h * 0.16);
    c.fill();
  });

const flagSprite = () =>
  paint(2, 3, (c, w, h) => {
    c.fillStyle = "#f4ecff";
    c.fillRect(w * 0.24, 0, w * 0.07, h);
    c.fillStyle = "#ffcf4d";
    c.beginPath();
    c.moveTo(w * 0.31, h * 0.03);
    c.lineTo(w * 0.95, h * 0.17);
    c.lineTo(w * 0.31, h * 0.33);
    c.fill();
  });

export function playPlatformer(stage: Stage, seed: number): Promise<{ points: number; won: boolean }> {
  light(stage, { ...looks.day, bloom: 0.42, vignette: 0.3, grain: 0.02, saturation: 1.08, contrast: 1.03 });
  const map = buildLevel(seed);
  const mood = sounds.tune({ seed: 5, tempo: 112, root: 110 });
  mood.energy = 0.5;
  const moveBackdrop = backdrop(stage, seed);
  ground(stage, map);

  const things: Record<"o" | "^" | "s" | "e" | "F", Thing[]> = { o: [], "^": [], s: [], e: [], F: [] };
  const make = { o: coinSprite, "^": spikeSprite, s: springSprite, e: slimeSprite, F: flagSprite };
  const lift = { o: 0.5, "^": 0.3, s: 0.3, e: 0.38, F: 1.5 };
  const models: Partial<Record<string, THREE.Mesh>> = {};
  map.each((tile, x, y) => {
    if (!(tile in things)) return;
    const kind = tile as keyof typeof things;
    const mesh = (models[kind] ??= make[kind]()).clone();
    mesh.position.set(x + 0.5, y + lift[kind], 1);
    stage.scene.add(mesh);
    things[kind].push({ x: x + 0.5, y, mesh, gone: false });
  });
  const slimes = things.e.map((slime) => Object.assign(slime, { vx: -1.6 })) as Slime[];

  const hero = new Runner(2, 2);
  const sprite = heroSprite();
  stage.scene.add(sprite);
  const camera = new Follow(hero.x, hero.y + 2);
  const safe = { x: 2, y: 2 };
  let points = 0;
  let chain = 0;
  let quiet = 9;
  let time = 0;
  let dead = 0;
  let stride = 0;
  let over = false;

  return new Promise((done) => {
    const die = () => {
      if (dead > 0) return;
      dead = 0.75;
      chain = 0;
      points = Math.max(0, points - 50);
      sounds.play("hurt");
      stage.freeze(0.1);
      stage.shake(0.6);
      stage.flash("#ff5d8f", 0.22);
      rumble(1, 180);
      stage.burst({ x: hero.x, y: hero.y + 0.5 }, { color: ["#ffcf4d", "#ffffff"], count: 34, speed: 9, gravity: 16, seconds: 0.8 });
      sprite.visible = false;
    };

    stage.run((seconds) => {
      time += over ? 0 : seconds;
      quiet += seconds;
      if (quiet > 1.6) chain = 0;

      if (dead > 0) {
        dead -= seconds;
        if (dead <= 0) {
          Object.assign(hero, { x: safe.x, y: safe.y, vx: 0, vy: 0 });
          sprite.visible = true;
          stage.squash(sprite, 0.6, 0.4);
          stage.burst({ x: hero.x, y: hero.y + 0.5 }, { color: "#ffffff", count: 18, speed: 5 });
        }
      } else {
        const was = { y: hero.y, vy: hero.vy };
        const events = hero.step(seconds, over ? still : input, map);
        if (events.jumped) {
          sounds.play("jump");
          stage.squash(sprite, -0.3);
          stage.burst({ x: hero.x, y: hero.y }, { count: 6, color: "#e9ddff", speed: 2.6, gravity: 2, drag: 5, size: 0.17, glow: false, toward: { x: 0, y: 1 }, spread: 0.9 });
        }
        if (events.landed > 6) {
          const force = clamp(events.landed / 20, 0.2, 1);
          sounds.play("land", { volume: force });
          stage.squash(sprite, 0.42 * force);
          if (force > 0.8) stage.shake(0.14);
          for (const way of [-1, 1]) {
            stage.burst({ x: hero.x, y: hero.y + 0.05 }, { count: 5, color: "#e9ddff", speed: 4 * force, gravity: 1, drag: 7, size: 0.2, glow: false, toward: { x: way, y: 0.25 }, spread: 0.2 });
          }
        }
        // Remember the last wide, calm ground: that is where a fall leads back to.
        const tx = Math.floor(hero.x);
        if (hero.grounded && [-1, 0, 1].every((n) => map.solid(tx + n, Math.floor(hero.y) - 1))) {
          if (!slimes.some((slime) => !slime.gone && Math.abs(slime.x - hero.x) < 4)) Object.assign(safe, { x: tx + 0.5, y: hero.y });
        }
        for (const coin of things.o) {
          if (coin.gone || !near(coin, { x: hero.x, y: hero.y + 0.1 }, 0.85)) continue;
          coin.gone = true;
          coin.mesh.visible = false;
          chain = Math.min(chain + 1, 8);
          quiet = 0;
          points += 40 + chain * 10;
          sounds.play("pickup", { pitch: 1 + (chain - 1) * 0.07, vary: 0 });
          stage.burst({ x: coin.x, y: coin.y + 0.5 }, { color: ["#ffe27a", "#ffffff"], count: 14, speed: 5, gravity: 5 });
          stage.float(`+${40 + chain * 10}`, { x: coin.x, y: coin.y + 1 }, "#ffe27a");
        }
        for (const spring of things.s) {
          if (hero.vy <= 0 && Math.abs(spring.x - hero.x) < 0.75 && hero.y - spring.y < 0.55 && hero.y >= spring.y) {
            hero.vy = 27;
            hero.grounded = false;
            sounds.play("power");
            stage.squash(spring.mesh, 0.6, 0.4);
            stage.squash(sprite, -0.45, 0.4);
            stage.punch(0.03);
          }
        }
        for (const slime of slimes) {
          if (slime.gone || Math.abs(slime.x - hero.x) > 0.78 || Math.abs(slime.y - hero.y) > 0.75) continue;
          // From above it is a stomp, even when the feet are already a little inside.
          if (was.vy < -1 && was.y > slime.y + 0.25) {
            slime.gone = true;
            slime.mesh.visible = false;
            hero.vy = input.held("jump") ? 17 : 11;
            points += 100;
            sounds.play("hit");
            stage.freeze(0.06);
            stage.shake(0.3);
            rumble(0.5, 70);
            stage.squash(sprite, -0.3);
            stage.burst({ x: slime.x, y: slime.y + 0.3 }, { color: "#ff5d8f", count: 26, speed: 8, gravity: 18, glow: false, size: 0.3, seconds: 0.7 });
            stage.float("+100", { x: slime.x, y: slime.y + 1.2 }, "#ff9dbd");
          } else die();
        }
        if (hero.y < -2 || things["^"].some((spike) => Math.abs(spike.x - hero.x) < 0.7 && hero.y - spike.y < 0.5 && hero.y >= spike.y - 0.6)) die();
        if (!over && things.F.some((flag) => Math.abs(flag.x - hero.x) < 0.8)) win();
      }

      for (const slime of slimes) {
        const front = slime.x + Math.sign(slime.vx) * 0.55;
        if (map.solid(Math.floor(front), slime.y) || !map.solid(Math.floor(front), slime.y - 1)) slime.vx *= -1;
        slime.x += slime.vx * seconds;
        slime.mesh.position.x = slime.x;
        const hop = Math.sin(time * 9 + slime.y);
        slime.mesh.scale.set((1 - hop * 0.07) * -Math.sign(slime.vx), 1 + hop * 0.09, 1);
      }
      things.o.forEach((coin, n) => {
        coin.mesh.position.y = coin.y + 0.5 + Math.sin(time * 3 + n * 0.7) * 0.09;
      });

      // The body leans into a run and bobs with every stride.
      stride += Math.abs(hero.vx) * seconds * 1.7;
      const skin = sprite.children[0];
      skin.scale.x = damp(skin.scale.x, hero.facing, 24, seconds);
      skin.position.y = 0.55 + (hero.grounded ? Math.abs(Math.sin(stride)) * 0.09 * Math.min(1, Math.abs(hero.vx) / 4) : 0);
      sprite.rotation.z = damp(sprite.rotation.z, hero.grounded ? -hero.vx * 0.018 : -hero.vx * 0.012 - Math.sign(hero.vx) * hero.vy * 0.006, 14, seconds);
      sprite.position.set(hero.x, hero.y, 2);

      if (dead <= 0) camera.step(seconds, { x: hero.x, y: hero.y, facing: hero.facing, grounded: hero.grounded }, stage.world, map);
      stage.camera.position.set(camera.x, camera.y, 50);
      moveBackdrop(camera.x, camera.y);
      hud({ Points: points, Chain: `×${Math.max(1, chain)}`, Time: Math.floor(time) });
    });

    function win() {
      over = true;
      const bonus = Math.max(0, Math.round(PAR - time)) * 10;
      points += bonus;
      sounds.silence();
      sounds.play("win");
      stage.slow(0.35, 0.8);
      stage.punch(0.12);
      if (bonus) stage.float(`Time +${bonus}`, { x: hero.x, y: hero.y + 2 }, "#ffe27a");
      for (let n = 0; n < 5; n += 1) {
        void stage.tween(0.12 + n * 0.16, () => undefined, ease.linear).then(() =>
          stage.burst({ x: hero.x + (n - 2) * 1.6, y: hero.y + 3 }, { color: ["#ffcf4d", "#ff5d8f", "#4de1ff", "#ffffff"], count: 36, speed: 9, seconds: 1.1, gravity: 9 }),
        );
      }
      setTimeout(() => {
        stage.run(() => undefined);
        done({ points, won: true });
      }, 2100);
    }
  });
}

const still = { move: { x: 0, y: 0 }, held: () => false, released: () => false, buffered: () => false };

