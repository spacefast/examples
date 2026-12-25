// Art: models, photographed surfaces and sprites from files, plus surfaces and
// shapes made in code, so a game looks finished before the first download.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { type GLTF, GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

import { rng } from "./arcade.ts";

const textures = new THREE.TextureLoader();
const models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

/** A picture. `pixelated` keeps pixel art sharp. */
export async function loadTexture(url: string, { pixelated = false, color = true } = {}) {
  const texture = await textures.loadAsync(url);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (pixelated) {
    texture.magFilter = texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
  }
  return texture;
}

/** A model with its animations. `spawn()` gives a fresh copy that shares the memory. */
export async function loadModel(url: string, { height }: { height?: number } = {}) {
  const file: GLTF = await models.loadAsync(url);
  file.scene.traverse((node) => {
    if (node instanceof THREE.Mesh) node.castShadow = node.receiveShadow = true;
  });
  if (height) {
    // Packs use every scale there is. Ask for a height and stand it on the ground.
    const box = new THREE.Box3().setFromObject(file.scene);
    const scale = height / Math.max(0.001, box.max.y - box.min.y);
    file.scene.scale.multiplyScalar(scale);
    file.scene.position.y -= box.min.y * scale;
  }
  return {
    clips: file.animations.map((clip) => clip.name),
    spawn() {
      const holder = new THREE.Group();
      holder.add(clone(file.scene));
      return new Actor(holder, file.animations);
    },
  };
}

/** A model that is playing: `actor.play("Run")`, then `actor.step(seconds)` every step. */
export class Actor {
  readonly mixer: THREE.AnimationMixer;
  #now: THREE.AnimationAction | null = null;
  constructor(readonly object: THREE.Object3D, readonly clips: THREE.AnimationClip[]) {
    this.mixer = new THREE.AnimationMixer(object);
  }
  /** Cross-fades from the clip before it. `once` plays an attack and holds its last frame. */
  play(name: string, { fade = 0.16, once = false, speed = 1 } = {}) {
    const clip = this.clips.find((item) => item.name.toLowerCase().includes(name.toLowerCase()));
    if (!clip) return;
    const next = this.mixer.clipAction(clip);
    next.timeScale = speed;
    if (next === this.#now && !once) return;
    next.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    next.fadeIn(fade).play();
    if (this.#now && this.#now !== next) this.#now.fadeOut(fade);
    this.#now = next;
  }
  step(seconds: number) {
    this.mixer.update(seconds);
  }
}

export type SurfaceFiles = {
  color: string;
  normal?: string;
  /** Poly Haven's packed file: occlusion, roughness and metalness in one. */
  arm?: string;
  roughness?: string;
  ao?: string;
  /** How many times it repeats across the mesh. Keep one tile about 2 meters wide. */
  repeat?: number;
};

/** A photographed material from Poly Haven or ambientCG. Use the OpenGL normal map. */
export async function loadSurface({ repeat = 1, ...files }: SurfaceFiles) {
  const load = async (url: string | undefined, color = false) => {
    if (!url) return null;
    const texture = await loadTexture(url, { color });
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.setScalar(repeat);
    return texture;
  };
  const [map, normalMap, arm, roughnessMap, aoMap] = await Promise.all([
    load(files.color, true), load(files.normal), load(files.arm), load(files.roughness), load(files.ao),
  ]);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    roughnessMap: arm ?? roughnessMap,
    metalnessMap: arm,
    aoMap: arm ?? aoMap,
    metalness: arm ? 1 : 0,
  });
}

/** One sheet of equal frames. `frame(sprite, n)` shows one. */
export async function loadSheet(url: string, columns: number, rows: number, pixelated = true) {
  const sheet = await loadTexture(url, { pixelated });
  return {
    sprite(width: number, height: number) {
      const map = sheet.clone();
      map.repeat.set(1 / columns, 1 / rows);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05 }),
      );
      return mesh;
    },
    frame(sprite: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, n: number) {
      sprite.material.map?.offset.set((n % columns) / columns, 1 - (Math.floor(n / columns) + 1) / rows);
    },
  };
}

/** Noise that repeats at the edges, from 0 to 1. */
function tileNoise(seed: number, cells: number) {
  const random = rng(seed);
  const grid = Float32Array.from({ length: cells * cells }, () => random.next());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (u: number, v: number) => {
    const x = u * cells;
    const y = v * cells;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const at = (i: number, j: number) => grid[(((j % cells) + cells) % cells) * cells + (((i % cells) + cells) % cells)];
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const low = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const high = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return low + (high - low) * fy;
  };
}

const kinds = {
  /** size of the largest shapes, streaks (1 is none), bump depth, roughness, metalness */
  stone: { cells: 4, stretch: 1, depth: 1.6, rough: 0.88, metal: 0, contrast: 0.26 },
  grass: { cells: 6, stretch: 1, depth: 0.7, rough: 0.96, metal: 0, contrast: 0.2 },
  sand: { cells: 8, stretch: 3, depth: 1.3, rough: 0.98, metal: 0, contrast: 0.14 },
  wood: { cells: 3, stretch: 12, depth: 1.5, rough: 0.72, metal: 0, contrast: 0.4 },
  metal: { cells: 4, stretch: 22, depth: 0.5, rough: 0.34, metal: 1, contrast: 0.12 },
  plaster: { cells: 7, stretch: 1, depth: 0.9, rough: 0.92, metal: 0, contrast: 0.1 },
};

/**
 * A surface made in code: color, bumps and roughness that agree with each
 * other and tile without a seam. Good for a first version and for stylized
 * games. For realism, use `loadSurface` with photographs.
 */
export function surface(kind: keyof typeof kinds, color: THREE.ColorRepresentation, { seed = 1, repeat = 1, size = 256 } = {}) {
  const { cells, stretch, depth, rough, metal, contrast } = kinds[kind];
  const layers = [1, 2, 4, 8, 16].map((n) => ({ noise: tileNoise(seed + n, cells * n), weight: 1 / n ** 0.8 }));
  const total = layers.reduce((sum, layer) => sum + layer.weight, 0);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let sum = 0;
      for (const { noise, weight } of layers) sum += noise((x / size) * 1, ((y / size) * stretch) % 1) * weight;
      height[y * size + x] = sum / total;
    }
  }
  const base = new THREE.Color(color).convertLinearToSRGB();
  const make = (paint: (n: number, x: number, y: number) => [number, number, number], srgb: boolean) => {
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const n = y * size + x;
        const [r, g, b] = paint(n, x, y);
        data.set([r * 255, g * 255, b * 255, 255].map((value) => Math.max(0, Math.min(255, value))), n * 4);
      }
    }
    const texture = new THREE.DataTexture(data, size, size);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.setScalar(repeat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 8;
    if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  return new THREE.MeshStandardMaterial({
    map: make((n) => {
      const light = 1 + (height[n] - 0.5) * contrast * 2.4;
      return [base.r * light, base.g * light, base.b * light];
    }, true),
    normalMap: make((_, x, y) => {
      const slope = new THREE.Vector3((at(x - 1, y) - at(x + 1, y)) * depth * 3, (at(x, y - 1) - at(x, y + 1)) * depth * 3, 1).normalize();
      return [slope.x * 0.5 + 0.5, slope.y * 0.5 + 0.5, slope.z * 0.5 + 0.5];
    }, false),
    // Green is roughness, blue is metalness, as in glTF.
    roughnessMap: make((n) => [1, rough + (0.5 - height[n]) * 0.35, metal], false),
    metalnessMap: null,
    roughness: 1,
    metalness: metal,
  });
}

let steps: THREE.DataTexture | null = null;

/** Flat bands of light, for a drawn look. Pair it with `outline`. */
export function toon(color: THREE.ColorRepresentation) {
  if (!steps) {
    steps = new THREE.DataTexture(new Uint8Array([110, 175, 255]), 3, 1, THREE.RedFormat);
    steps.needsUpdate = true;
  }
  // A little light of its own keeps a blue hero blue under an orange sun.
  return new THREE.MeshToonMaterial({ color, gradientMap: steps, emissive: color, emissiveIntensity: 0.28 });
}

/** An ink line around a mesh. */
export function outline(mesh: THREE.Mesh, thickness = 0.03, color: THREE.ColorRepresentation = "#1a1423") {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vec3 transformed = position + normalize(normal) * ${thickness.toFixed(4)};`,
    );
  };
  material.customProgramCacheKey = () => `outline${thickness}`;
  const line = new THREE.Mesh(mesh.geometry, material);
  mesh.add(line);
  return line;
}

/** A box with soft edges. Real edges catch light; a perfect cube looks like a placeholder. */
export const softBox = (width: number, height: number, depth: number, radius = 0.08) =>
  new RoundedBoxGeometry(width, height, depth, 3, Math.min(radius, width / 2, height / 2, depth / 2));

export type Placement = { x: number; y: number; z: number; scale?: number; turn?: number; color?: THREE.ColorRepresentation };

/** Hundreds of the same thing in one draw call: grass, rocks, trees, bricks. */
export function scatter(geometry: THREE.BufferGeometry, material: THREE.Material, places: Placement[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, places.length);
  const spot = new THREE.Object3D();
  places.forEach((place, n) => {
    spot.position.set(place.x, place.y, place.z);
    spot.rotation.y = place.turn ?? 0;
    spot.scale.setScalar(place.scale ?? 1);
    spot.updateMatrix();
    mesh.setMatrixAt(n, spot.matrix);
    if (place.color) mesh.setColorAt(n, new THREE.Color(place.color));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * Draw a sprite with canvas code: `paint(1, 1, (c, w, h) => { … })`. The
 * canvas is `sharp` pixels per world unit, y down as usual.
 */
export function paint(width: number, height: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, sharp = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * sharp);
  canvas.height = Math.ceil(height * sharp);
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  c.lineJoin = c.lineCap = "round";
  draw(c, canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
}

/** A round light or stain with no visible edge. `color` is six hex digits. */
export function glow(color: string, size: number, strength = 0.6) {
  return paint(size, size, (c, w) => {
    const fade = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (let n = 0; n <= 10; n += 1) {
      const left = (1 - n / 10) ** 2.6 * strength;
      fade.addColorStop(n / 10, color + Math.round(left * 255).toString(16).padStart(2, "0"));
    }
    c.fillStyle = fade;
    c.fillRect(0, 0, w, w);
  }, Math.min(64, 256 / size));
}

/** A soft round shadow under something. It says where a jump will land. */
export function blobShadow(radius = 0.6, strength = 0.6) {
  const mesh = glow("#000000", radius * 2.4, strength);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
