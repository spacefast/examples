// Crystal Rush: 3D, for one to eight players. Grab crystals, dash through the
// shadows. The host's browser runs `Rules`; every screen draws with `Scene`.
import * as THREE from "three";

import { blobShadow, outline, scatter, softBox, surface, toon } from "../kit/art";
import { clamp, damp, dampAngle, lerp, near, pressure, type Random, rng } from "../kit/arcade";
import { rumble } from "../kit/input";
import { light, looks, type Lit } from "../kit/look";
import type { Guest, Host } from "../kit/net";
import { sounds } from "../kit/sound";
import { ease, type Stage } from "../kit/stage";
import { hud } from "../kit/ui";

export const COLORS = ["#ff5d5d", "#4da3ff", "#ffc93c", "#5bd66f", "#c07bff", "#ff8fc4", "#3fd9d0", "#ff944d"];
const ROUND = 75;
const REACH = 15; // radius of the island
const RUN = 7.5;
const DASH = 21;

type Hero = { id: string; name: string; color: number; x: number; y: number; vx: number; vy: number; turn: number; dash: number; rest: number; out: number; points: number; chain: number; since: number };
type Foe = { id: number; x: number; y: number; vx: number; vy: number; born: number };
type Gem = { id: number; x: number; y: number };
type State = { left: number; heroes: Hero[]; foes: Foe[]; gems: Gem[] };
type Happening = { k: "gem" | "smash" | "hurt" | "dash" | "land"; x: number; y: number; id?: string; n?: number };

/** The whole game, with no drawing. It sees players only as controls. */
class Rules {
  readonly state: State = { left: ROUND, heroes: [], foes: [], gems: [] };
  happened: Happening[] = [];
  #random: Random;
  #ids = 0;
  #nextFoe = 5;
  constructor(seed: number) {
    this.#random = rng(seed);
    for (let n = 0; n < 9; n += 1) this.#grow();
  }

  add(id: string, name: string) {
    const used = this.state.heroes.map((hero) => hero.color);
    const color = COLORS.findIndex((_, n) => !used.includes(n));
    const angle = (this.state.heroes.length / 8) * Math.PI * 2;
    this.state.heroes.push({
      id, name, color: Math.max(0, color), x: Math.cos(angle) * 4, y: Math.sin(angle) * 4,
      vx: 0, vy: 0, turn: 0, dash: 0, rest: 0, out: 0, points: 0, chain: 0, since: 9,
    });
  }

  remove(id: string) {
    this.state.heroes = this.state.heroes.filter((hero) => hero.id !== id);
  }

  step(seconds: number, controls: (id: string) => { move: { x: number; y: number }; buffered(action: string, s?: number): boolean } | undefined) {
    const { state } = this;
    state.left = Math.max(0, state.left - seconds);
    const heat = pressure(ROUND - state.left, 1.2);
    for (const hero of state.heroes) this.#hero(hero, controls(hero.id), seconds);
    this.#nextFoe -= seconds;
    if (this.#nextFoe <= 0 && state.foes.length < 4 + heat * 12 + state.heroes.length) {
      this.#nextFoe = lerp(2.6, 0.7, heat);
      const angle = this.#random.range(0, Math.PI * 2);
      state.foes.push({ id: ++this.#ids, x: Math.cos(angle) * REACH, y: Math.sin(angle) * REACH, vx: 0, vy: 0, born: 0 });
    }
    for (const foe of state.foes) this.#foe(foe, heat, seconds);
    state.foes = state.foes.filter((foe) => foe.born >= 0);
    while (state.gems.length < 9 + state.heroes.length * 2) this.#grow();
  }

  #hero(hero: Hero, controls: ReturnType<Parameters<Rules["step"]>[1]>, seconds: number) {
    hero.since += seconds;
    hero.rest -= seconds;
    hero.dash -= seconds;
    hero.out -= seconds;
    if (hero.since > 2.2) hero.chain = 0;
    const move = hero.out > 0 || !controls ? { x: 0, y: 0 } : controls.move;
    const pushing = Math.hypot(move.x, move.y);
    if (hero.out <= 0 && hero.rest <= 0 && controls?.buffered("jump", 0.15)) {
      // The dash goes where the stick points, or where the hero looks.
      const way = pushing > 0.2 ? Math.atan2(move.y, move.x) : hero.turn;
      hero.vx = Math.cos(way) * DASH;
      hero.vy = Math.sin(way) * DASH;
      hero.dash = 0.2;
      hero.rest = 0.62;
      this.happened.push({ k: "dash", x: hero.x, y: hero.y, id: hero.id });
    }
    if (hero.dash <= 0) {
      hero.vx = damp(hero.vx, move.x * RUN, pushing > 0.1 ? 13 : 9, seconds);
      hero.vy = damp(hero.vy, move.y * RUN, pushing > 0.1 ? 13 : 9, seconds);
    }
    if (Math.hypot(hero.vx, hero.vy) > 0.6) hero.turn = dampAngle(hero.turn, Math.atan2(hero.vy, hero.vx), 16, seconds);
    hero.x += hero.vx * seconds;
    hero.y += hero.vy * seconds;
    const out = Math.hypot(hero.x, hero.y);
    if (out > REACH - 0.8) {
      hero.x *= (REACH - 0.8) / out;
      hero.y *= (REACH - 0.8) / out;
    }
    for (const gem of this.state.gems) {
      if (hero.out > 0 || !near(hero, gem, 1.05)) continue;
      hero.chain = Math.min(5, hero.chain + 1);
      hero.since = 0;
      hero.points += 10 * hero.chain;
      this.happened.push({ k: "gem", x: gem.x, y: gem.y, id: hero.id, n: 10 * hero.chain });
      gem.id = -1;
    }
    this.state.gems = this.state.gems.filter((gem) => gem.id !== -1);
  }

  #foe(foe: Foe, heat: number, seconds: number) {
    foe.born += seconds;
    const awake = this.state.heroes.filter((hero) => hero.out <= 0);
    const target = awake.sort((a, b) => Math.hypot(a.x - foe.x, a.y - foe.y) - Math.hypot(b.x - foe.x, b.y - foe.y))[0];
    if (target && foe.born > 0.7) {
      const way = Math.atan2(target.y - foe.y, target.x - foe.x) + Math.sin(foe.born * 2 + foe.id) * 0.5;
      const speed = lerp(3, 5.7, heat);
      foe.vx = damp(foe.vx, Math.cos(way) * speed, 2.6, seconds);
      foe.vy = damp(foe.vy, Math.sin(way) * speed, 2.6, seconds);
    }
    foe.x += foe.vx * seconds;
    foe.y += foe.vy * seconds;
    for (const hero of this.state.heroes) {
      if (foe.born < 0.7 || !near(hero, foe, hero.dash > -0.08 ? 1.5 : 0.95)) continue;
      if (hero.dash > -0.08) {
        hero.points += 25;
        foe.born = -1;
        this.happened.push({ k: "smash", x: foe.x, y: foe.y, id: hero.id, n: 25 });
        return;
      }
      if (hero.out > -1.2) continue; // just got up: a moment of mercy
      hero.out = 0.9;
      hero.chain = 0;
      hero.points = Math.max(0, hero.points - 20);
      const away = Math.atan2(hero.y - foe.y, hero.x - foe.x);
      hero.vx = Math.cos(away) * 12;
      hero.vy = Math.sin(away) * 12;
      this.happened.push({ k: "hurt", x: hero.x, y: hero.y, id: hero.id });
    }
  }

  #grow() {
    const angle = this.#random.range(0, Math.PI * 2);
    const out = Math.sqrt(this.#random.next()) * (REACH - 1.8);
    this.state.gems.push({ id: ++this.#ids, x: Math.cos(angle) * out, y: Math.sin(angle) * out });
  }
}

/** Draws a state. It never changes one, so a guest and the host look the same. */
class Scene {
  readonly lit: Lit;
  #heroes = new Map<string, { body: THREE.Group; skin: THREE.Mesh; shown: number; stride: number }>();
  #foes = new Map<number, THREE.Group>();
  #gems = new Map<number, THREE.Mesh>();
  #gemShape = new THREE.OctahedronGeometry(0.42, 0).scale(0.8, 1.25, 0.8);
  #gemSkin = new THREE.MeshPhysicalMaterial({ color: "#7df3ff", emissive: "#22c8ff", emissiveIntensity: 1.9, roughness: 0.12, metalness: 0, clearcoat: 1 });
  #foeShape = new THREE.IcosahedronGeometry(0.62, 1);
  #look = new THREE.Vector3();
  #far = 19;
  #time = 0;

  constructor(readonly stage: Stage, seed: number) {
    // Below a floating island there is only more sky.
    this.lit = light(stage, { ...looks.golden, zenith: "#3b7fd4", horizon: "#ffd2a1", ground: "#ffc793", elevation: 32, azimuth: 60, haze: 0.007, vignette: 0.16 }, 24);
    this.#island(rng(seed + 7));
    stage.camera.position.set(0, 16, 15);
  }

  #island(random: Random) {
    const { scene } = this.stage;
    const grass = surface("grass", "#6fb53f", { seed: 3, repeat: 3 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(REACH + 0.6, REACH - 0.4, 1, 72), grass);
    top.position.y = -0.5;
    const rock = surface("stone", "#a08468", { seed: 5, repeat: 3 });
    const under = new THREE.ConeGeometry(REACH - 0.2, 15, 36, 7).rotateX(Math.PI);
    const spots = under.attributes.position as THREE.BufferAttribute;
    const wobble = new Map<string, number>();
    for (let n = 0; n < spots.count; n += 1) {
      const key = `${spots.getX(n).toFixed(2)},${spots.getY(n).toFixed(2)},${spots.getZ(n).toFixed(2)}`;
      if (!wobble.has(key)) wobble.set(key, random.range(0.84, 1.14));
      if (spots.getY(n) < 7) spots.setXYZ(n, spots.getX(n) * wobble.get(key)!, spots.getY(n), spots.getZ(n) * wobble.get(key)!);
    }
    under.computeVertexNormals();
    const cliff = new THREE.Mesh(under, rock);
    cliff.position.y = -8.4;
    top.receiveShadow = cliff.receiveShadow = true;
    scene.add(top, cliff);

    const ring = (count: number, from: number, to: number) =>
      Array.from({ length: count }, () => {
        const angle = random.range(0, Math.PI * 2);
        const out = random.range(from, to);
        return { x: Math.cos(angle) * out, y: 0, z: Math.sin(angle) * out, scale: random.range(0.6, 1.4), turn: random.range(0, 6) };
      });
    // Tufts in clumps read as grass. An even spread reads as noise.
    const clumps = ring(70, 1, REACH - 0.6);
    const blade = new THREE.ConeGeometry(0.07, 0.4, 4).translate(0, 0.17, 0);
    const tufts = clumps.flatMap((spot) => ring(16, 0, 0.75).map((one) => ({ ...one, x: spot.x + one.x, z: spot.z + one.z, scale: one.scale * 0.85 })));
    const blades = scatter(blade, new THREE.MeshStandardMaterial({ color: "#8fd152", roughness: 0.95 }), tufts);
    blades.castShadow = false;
    scene.add(blades);
    const petals = clumps.slice(0, 24).flatMap((spot) => ring(3, 0.2, 0.8).map((one) => ({ ...one, x: spot.x + one.x, z: spot.z + one.z, y: 0.22, scale: 0.9, color: random.pick(["#ffffff", "#ffd84d", "#ff9ec4"]) })));
    scene.add(scatter(new THREE.SphereGeometry(0.09, 8, 6).scale(1, 0.5, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), petals));
    scene.add(scatter(new THREE.DodecahedronGeometry(0.45, 0), rock, ring(26, REACH - 1.2, REACH + 0.1)));
    const trees = ring(15, REACH - 0.6, REACH - 0.1).map((tree) => ({ ...tree, scale: 0.8 + tree.scale * 0.4 }));
    scene.add(scatter(new THREE.CylinderGeometry(0.13, 0.2, 1.5, 7).translate(0, 0.7, 0), surface("wood", "#7a5236"), trees));
    const leaves = new THREE.IcosahedronGeometry(0.95, 2).scale(1, 1.1, 1).translate(0, 2.1, 0);
    scene.add(scatter(leaves, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }), trees.map((tree) => ({ ...tree, color: random.pick(["#e8833a", "#f0a63c", "#c9582f", "#8fae45"]) }))));
    // Clouds below say how high up this is.
    const puffs = Array.from({ length: 26 }, () => {
      const angle = random.range(0, Math.PI * 2);
      const out = random.range(19, 62);
      return { x: Math.cos(angle) * out, z: Math.sin(angle) * out, y: random.range(-22, -9), scale: random.range(2.4, 5.5) };
    }).flatMap((cloud) => Array.from({ length: 5 }, (_, n) => ({
      ...cloud, x: cloud.x + (n - 2) * cloud.scale * 0.8, z: cloud.z + random.range(-0.5, 0.5) * cloud.scale, scale: cloud.scale * random.range(0.55, 1) * (1 - Math.abs(n - 2) * 0.2),
    })));
    const cloud = scatter(new THREE.SphereGeometry(1, 18, 12).scale(1.2, 0.62, 1), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffd9bd", emissiveIntensity: 0.42, roughness: 1 }), puffs);
    cloud.castShadow = cloud.receiveShadow = false;
    scene.add(cloud);
    // Small far islands give the sky a scale.
    const far = Array.from({ length: 9 }, () => {
      const angle = random.range(0, Math.PI * 2);
      const out = random.range(45, 95);
      return { x: Math.cos(angle) * out, y: random.range(-22, 3), z: Math.sin(angle) * out, scale: random.range(3, 8), turn: random.range(0, 6) };
    });
    scene.add(scatter(new THREE.ConeGeometry(1, 1.7, 9).rotateX(Math.PI), rock, far));
    scene.add(scatter(new THREE.CylinderGeometry(1.02, 1, 0.24, 9).translate(0, 0.85, 0), grass, far));
  }

  #hero(hero: Hero) {
    const body = new THREE.Group();
    const skin = new THREE.Mesh(softBox(0.95, 1.05, 0.8, 0.32), toon(COLORS[hero.color]));
    skin.position.y = 0.72;
    skin.castShadow = true;
    outline(skin, 0.035);
    const face = new THREE.Mesh(softBox(0.12, 0.42, 0.6, 0.06), toon("#1a1423"));
    face.position.set(0.44, 0.1, 0);
    const eyes = [-0.14, 0.14].map((z) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8).scale(0.5, 1.3, 1), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      eye.position.set(0.51, 0.1, z);
      return eye;
    });
    const feet = [-0.22, 0.22].map((z) => {
      const foot = new THREE.Mesh(softBox(0.4, 0.22, 0.28, 0.1), toon("#3a2f45"));
      foot.position.set(0, -0.6, z);
      foot.castShadow = true;
      return foot;
    });
    skin.add(face, ...eyes, ...feet);
    const shade = blobShadow(0.75, 0.35);
    shade.position.y = 0.02;
    body.add(skin, shade);
    this.stage.scene.add(body);
    const made = { body, skin, shown: 0, stride: 0 };
    this.#heroes.set(hero.id, made);
    this.stage.burst({ x: hero.x, y: 1, z: -hero.y }, { color: COLORS[hero.color], count: 24, speed: 6 });
    return made;
  }

  /** World x and y become three.js x and -z. */
  draw(state: State, seconds: number, focus: string[]) {
    this.#time += seconds;
    const seen = new Set<unknown>();
    for (const hero of state.heroes) {
      seen.add(hero.id);
      const made = this.#heroes.get(hero.id) ?? this.#hero(hero);
      const pace = Math.hypot(hero.vx, hero.vy) / RUN;
      made.stride += seconds * 13 * Math.min(1.3, pace);
      made.shown = Math.min(1, made.shown + seconds * 3);
      made.body.position.set(hero.x, 0, -hero.y);
      made.body.scale.setScalar(ease.back(made.shown));
      made.skin.rotation.set(0, hero.turn, 0);
      const spin = hero.out > 0 ? hero.out * 14 : 0;
      made.skin.rotateZ(-Math.min(0.32, pace * 0.17) + (hero.dash > 0 ? -0.35 : 0));
      made.skin.rotateY(spin);
      made.skin.position.y = 0.72 + Math.abs(Math.sin(made.stride)) * 0.15 * Math.min(1, pace);
      const stretch = hero.dash > 0 ? 1.45 : 1 + Math.sin(made.stride * 2) * 0.04 * Math.min(1, pace);
      made.skin.scale.set(stretch, 1 / Math.sqrt(stretch), 1 / Math.sqrt(stretch));
      made.skin.children.slice(-2).forEach((foot, n) => (foot.position.x = Math.sin(made.stride + n * Math.PI) * 0.26 * Math.min(1, pace)));
      made.skin.visible = hero.out > 0 || hero.out < -1.2 || Math.floor(hero.out * 12) % 2 === 0;
      if (hero.dash > 0) this.stage.burst({ x: hero.x, y: 0.7, z: -hero.y }, { count: 2, color: COLORS[hero.color], speed: 1, gravity: 0, size: 0.5, seconds: 0.28 });
    }
    for (const foe of state.foes) {
      seen.add(foe.id);
      const made = this.#foes.get(foe.id) ?? this.#foe(foe);
      const rise = clamp(foe.born / 0.7, 0, 1);
      made.position.set(foe.x, lerp(-1.4, 0.95, ease.back(rise)) + Math.sin(this.#time * 4 + foe.id) * 0.12, -foe.y);
      made.rotation.y = Math.atan2(foe.vy, foe.vx);
      const pulse = 1 + Math.sin(this.#time * 9 + foe.id) * 0.06;
      made.scale.set(pulse, 2 - pulse, pulse);
    }
    for (const gem of state.gems) {
      seen.add(gem.id);
      let made = this.#gems.get(gem.id);
      if (!made) {
        made = new THREE.Mesh(this.#gemShape, this.#gemSkin);
        made.castShadow = true;
        made.userData.shown = 0;
        this.#gems.set(gem.id, made);
        this.stage.scene.add(made);
      }
      made.userData.shown = Math.min(1, made.userData.shown + seconds * 2.6);
      made.scale.setScalar(ease.back(made.userData.shown));
      made.position.set(gem.x, 0.85 + Math.sin(this.#time * 2.4 + gem.id) * 0.13, -gem.y);
      made.rotation.y = this.#time * 1.6 + gem.id;
    }
    for (const map of [this.#heroes, this.#foes, this.#gems] as Map<unknown, unknown>[]) {
      for (const [id, made] of map) {
        if (seen.has(id)) continue;
        this.stage.scene.remove(made instanceof THREE.Object3D ? made : (made as { body: THREE.Group }).body);
        map.delete(id);
      }
    }
    this.#camera(state.heroes.filter((hero) => focus.includes(hero.id)), seconds);
  }

  // Frame everyone who plays on this screen, and lead the way they run.
  #camera(heroes: Hero[], seconds: number) {
    if (!heroes.length) return;
    const xs = heroes.map((hero) => hero.x + hero.vx * 0.22);
    const ys = heroes.map((hero) => hero.y + hero.vy * 0.22);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2;
    const y = (Math.min(...ys) + Math.max(...ys)) / 2;
    const { camera, width, height } = this.stage;
    const spread = Math.max((Math.max(...xs) - Math.min(...xs)) / Math.max(0.7, width / height), Math.max(...ys) - Math.min(...ys));
    this.#far = damp(this.#far, 14 + spread * 0.85, 2.4, seconds);
    this.#look.x = damp(this.#look.x, x, 5, seconds);
    this.#look.z = damp(this.#look.z, -y, 5, seconds);
    camera.position.set(this.#look.x * 0.92, this.#far * 0.86, this.#look.z + this.#far * 0.72);
    camera.lookAt(this.#look.x, 0.4, this.#look.z);
    this.lit.follow(this.#look);
  }

  #foe(foe: Foe) {
    const made = new THREE.Group();
    const body = new THREE.Mesh(this.#foeShape, toon("#3b2a55"));
    body.castShadow = true;
    outline(body, 0.03, "#120a1f");
    const spikes = scatter(new THREE.ConeGeometry(0.13, 0.42, 5).translate(0, 0.72, 0), toon("#5b3f86"), []);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), new THREE.MeshStandardMaterial({ color: "#ff3b5c", emissive: "#ff2a4d", emissiveIntensity: 3 }));
    eye.position.set(0.48, 0.1, 0);
    for (let n = 0; n < 7; n += 1) {
      const spike = new THREE.Mesh(spikes.geometry, spikes.material);
      spike.rotation.set((n / 7) * Math.PI * 2, 0, 0.5 + (n % 2) * 0.6);
      body.add(spike);
    }
    const shade = blobShadow(0.7, 0.35);
    shade.position.y = -0.9;
    made.add(body, eye, shade);
    this.stage.scene.add(made);
    this.#foes.set(foe.id, made);
    return made;
  }

  /** Effects, scaled to how much it matters to whoever watches this screen. */
  show(happening: Happening, mine: boolean) {
    const at = { x: happening.x, y: 0.9, z: -happening.y };
    const pan = clamp((happening.x - this.#look.x) / 12, -1, 1);
    const volume = mine ? 1 : 0.45;
    if (happening.k === "gem") {
      const chain = (happening.n ?? 10) / 10;
      sounds.play("pickup", { pitch: 1 + (chain - 1) * 0.12, pan, volume, vary: 0 });
      this.stage.burst(at, { color: ["#7df3ff", "#ffffff"], count: 12 + chain * 4, speed: 5, gravity: 4 });
      if (mine) this.stage.float(`+${happening.n}`, { ...at, y: 1.8 }, chain > 2 ? "#ffd23f" : "#ffffff");
    } else if (happening.k === "dash") sounds.play("dash", { pan, volume: volume * 0.8 });
    else if (happening.k === "smash") {
      sounds.play("explode", { pitch: 1.35, volume: volume * 0.8, pan });
      this.stage.burst(at, { color: ["#ff3b5c", "#c07bff", "#ffd23f"], count: 40, speed: 9, size: 0.3 });
      this.stage.burst(at, { color: "#3b2a55", count: 14, speed: 7, size: 0.34, glow: false, gravity: 16, seconds: 0.8 });
      if (!mine) return;
      this.stage.freeze(0.05);
      this.stage.shake(0.34);
      this.stage.punch(0.035);
      this.stage.float(`+${happening.n}`, { ...at, y: 2 }, "#ffd23f");
      rumble(0.5, 80);
    } else if (happening.k === "hurt") {
      sounds.play("hurt", { pan, volume });
      this.stage.burst(at, { color: "#ffffff", count: 16, speed: 6 });
      if (!mine) return;
      this.stage.freeze(0.09);
      this.stage.shake(0.55);
      this.stage.flash("#ff3b5c", 0.2);
      this.lit.hurt();
      rumble(1, 160);
    }
  }
}

const clock = (left: number) => `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, "0")}`;

export type Result = { points: number; table: { name: string; color: string; points: number }[] };
const results = (state: State, id: string): Result => ({
  points: state.heroes.find((hero) => hero.id === id)?.points ?? 0,
  table: [...state.heroes].sort((a, b) => b.points - a.points).map(({ name, color, points }) => ({ name, color: COLORS[color], points })),
});

type Solo = { name: string; controls: Parameters<Rules["step"]>[1] };

/** Play here. With a host, everyone who joined plays too, and late players drop in. */
export function playArena(stage: Stage, seed: number, solo: Solo, host?: Host): Promise<Result> {
  const rules = new Rules(seed);
  const scene = new Scene(stage, seed);
  const mood = sounds.tune({ seed: 11, tempo: 126, root: 98 });
  // Phones have no picture of their own, so this screen follows them as well.
  const here = () => (host ? [...host.players.values()].filter((one) => one.id === "host" || one.pad).map((one) => one.id) : ["host"]);
  rules.add("host", solo.name);
  for (const one of host?.players.values() ?? []) if (one.id !== "host") rules.add(one.id, one.name);
  if (host) {
    host.onJoin = (one) => {
      rules.add(one.id, one.name);
      one.tell({ t: "start", seed });
    };
    host.onLeave = (one) => rules.remove(one.id);
    host.tell({ t: "start", seed });
  }
  return new Promise((done) => {
    let sent = 0;
    stage.run((seconds) => {
      host?.beginStep();
      rules.step(seconds, host ? (id) => host.players.get(id)?.controls : solo.controls);
      const { state } = rules;
      for (const happening of rules.happened) {
        scene.show(happening, here().includes(happening.id ?? ""));
        if (happening.k === "hurt") host?.players.get(happening.id ?? "")?.buzz(120);
      }
      if (rules.happened.length) host?.tell({ t: "happened", list: rules.happened });
      rules.happened = [];
      scene.draw(state, seconds, here());
      sent += seconds;
      if (host && sent > 1 / 20) {
        sent = 0;
        host.broadcast(slim(state));
      }
      mood.energy = 1 - state.left / ROUND;
      const me = state.heroes.find((hero) => hero.id === "host");
      hud({ Points: me?.points ?? 0, Chain: `×${Math.max(1, me?.chain ?? 1)}`, Time: clock(state.left) });
      host?.endStep(seconds);
      if (state.left > 0) return;
      stage.run(() => undefined);
      const result = results(state, "host");
      host?.tell({ t: "over", state: slim(state) });
      done(result);
    });
  });
}

// Two decimals are a centimeter. Shorter packets arrive sooner.
const slim = (state: State): State => JSON.parse(JSON.stringify(state, (_, value) => (typeof value === "number" ? Math.round(value * 100) / 100 : value)));

/** Watch and play a round that runs in the host's browser. */
export function joinArena(stage: Stage, seed: number, guest: Guest): Promise<Result> {
  const scene = new Scene(stage, seed);
  const mood = sounds.tune({ seed: 11, tempo: 126, root: 98 });
  return new Promise((done, fail) => {
    guest.onEnd = (why) => fail(new Error(why));
    guest.onMessage = (message) => {
      if (message.t === "happened") for (const happening of message.list as Happening[]) scene.show(happening, happening.id === guest.id);
      if (message.t !== "over") return;
      stage.run(() => undefined);
      done(results(message.state, guest.id));
    };
    stage.run((seconds) => {
      const view = guest.snapshots.view();
      if (!view) return;
      scene.draw(between(view.from, view.to, view.t), seconds, [guest.id]);
      const me = (view.to as State).heroes.find((hero) => hero.id === guest.id);
      mood.energy = 1 - view.to.left / ROUND;
      hud({ Points: me?.points ?? 0, Chain: `×${Math.max(1, me?.chain ?? 1)}`, Time: clock(view.to.left) });
    });
  });
}

/** The state part of the way between two from the host. */
function between(from: State, to: State, t: number): State {
  const mix = <T extends { id: string | number; x: number; y: number }>(a: T[], b: T[]) =>
    b.map((item) => {
      const last = a.find((other) => other.id === item.id);
      return last ? { ...item, x: lerp(last.x, item.x, t), y: lerp(last.y, item.y, t) } : item;
    });
  return { left: to.left, heroes: mix(from.heroes, to.heroes), foes: mix(from.foes, to.foes), gems: to.gems };
}
