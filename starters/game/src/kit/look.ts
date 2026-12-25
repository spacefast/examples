// The look: sky, sun, shadows, fog, bloom and film grade, set together. A
// scene is lit first and decorated second.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

import type { Stage } from "./stage";

export type Look = {
  /** Straight up, at the horizon, and below it. */
  zenith: string;
  horizon: string;
  ground: string;
  sun: string;
  /** Degrees above the horizon and around it. Low suns make long shadows. */
  elevation: number;
  azimuth: number;
  sunPower: number;
  /** How strongly the sky itself lights things. */
  ambient: number;
  /** Fog per unit of distance. 0 is clear air. */
  haze: number;
  exposure: number;
  /** "vivid" keeps your colors as chosen. "film" rolls them off like a camera: use it with photographs. */
  tone: "vivid" | "film";
  /** Only colors brighter than 1 glow: raise `emissiveIntensity` on what should. */
  bloom: number;
  saturation: number;
  contrast: number;
  vignette: number;
  grain: number;
};

const base: Look = {
  zenith: "#3f7fd6", horizon: "#cfe4f2", ground: "#6d6a5c", sun: "#fff3dc",
  elevation: 48, azimuth: 35, sunPower: 3.4, ambient: 0.9, haze: 0.006, exposure: 1, tone: "vivid",
  bloom: 0.25, saturation: 1.06, contrast: 1.04, vignette: 0.22, grain: 0.02,
};

/** Ready moods. Start from one, then change single values. */
export const looks: Record<"day" | "golden" | "overcast" | "night" | "neon", Look> = {
  day: base,
  golden: {
    ...base, zenith: "#4a6fae", horizon: "#ffc58a", ground: "#5b4636", sun: "#ffb566",
    elevation: 13, sunPower: 4.6, ambient: 0.75, haze: 0.012, bloom: 0.4, saturation: 1.1,
  },
  overcast: {
    ...base, zenith: "#9fb0bd", horizon: "#dfe6ea", ground: "#77796f", sun: "#eef3f7",
    elevation: 62, sunPower: 1.1, ambient: 1.35, haze: 0.016, bloom: 0.12, saturation: 0.92,
  },
  night: {
    ...base, zenith: "#060b1d", horizon: "#22355f", ground: "#0b0d16", sun: "#9db8ff",
    elevation: 38, sunPower: 1.3, ambient: 0.65, haze: 0.012, exposure: 1.15, bloom: 0.75,
    saturation: 1.02, contrast: 1.08, vignette: 0.38, grain: 0.035,
  },
  neon: {
    ...base, zenith: "#0a0618", horizon: "#4a1766", ground: "#090411", sun: "#c89bff",
    elevation: 28, sunPower: 0.9, ambient: 0.8, haze: 0.014, exposure: 1.1, bloom: 1.05,
    saturation: 1.18, contrast: 1.1, vignette: 0.42, grain: 0.03,
  },
};

const Grade = {
  uniforms: {
    tDiffuse: { value: null }, time: { value: 0 }, aspect: { value: 1 }, saturation: { value: 1 },
    contrast: { value: 1 }, vignette: { value: 0 }, grain: { value: 0 }, fringe: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, aspect, saturation, contrast, vignette, grain, fringe;
    varying vec2 vUv;
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main() {
      vec2 off = (vUv - 0.5) * fringe;
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(grey), c, saturation);
      c = (c - 0.5) * contrast + 0.5;
      vec2 v = (vUv - 0.5) * vec2(min(1.0, aspect), min(1.0, 1.0 / aspect));
      c *= 1.0 - vignette * smoothstep(0.25, 0.85, length(v) * 1.35);
      c += (noise(vUv * 900.0) - 0.5) * grain;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

function skyDome(look: Look, toSun: THREE.Vector3, forLight: boolean) {
  const color = (value: string) => ({ value: new THREE.Color(value) });
  return new THREE.Mesh(
    new THREE.SphereGeometry(400, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        zenith: color(look.zenith), horizon: color(look.horizon), ground: color(look.ground),
        sun: color(look.sun), toSun: { value: toSun }, disc: { value: forLight ? 0 : 1 },
      },
      vertexShader: `varying vec3 way; void main() { way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 zenith, horizon, ground, sun, toSun; uniform float disc; varying vec3 way;
        void main() {
          vec3 d = normalize(way);
          vec3 c = d.y > 0.0 ? mix(horizon, zenith, pow(d.y, 0.55)) : mix(horizon, ground, min(1.0, -d.y * 6.0));
          float s = max(0.0, dot(d, toSun));
          c += sun * (pow(s, 6.0) * 0.18 + pow(s, 64.0) * 0.5) + sun * disc * smoothstep(0.9993, 0.9997, s) * 14.0;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
}

export type Lit = {
  look: Look;
  sun: THREE.DirectionalLight;
  /** Keep the sharp shadows around this point, usually the player. Call it every step. */
  follow(at: THREE.Vector3): void;
  /** Split the colors at the edges for a moment, on a heavy hit. */
  hurt(): void;
};

/**
 * Light a scene: `light(stage, "golden")`, or with your own values:
 * `light(stage, { ...looks.night, haze: 0.03 })`. In 2D it only adds the
 * bloom, grade and vignette.
 */
export function light(stage: Stage, chosen: keyof typeof looks | Look = "day", shadowReach = 26): Lit {
  const look = typeof chosen === "string" ? looks[chosen] : chosen;
  const { renderer, scene } = stage;
  const flat = stage.view === "2d";
  const toSun = new THREE.Vector3().setFromSphericalCoords(
    1,
    THREE.MathUtils.degToRad(90 - look.elevation),
    THREE.MathUtils.degToRad(look.azimuth),
  );
  const sun = new THREE.DirectionalLight(look.sun, look.sunPower);
  const film = look.tone === "film";
  renderer.toneMapping = flat ? THREE.NoToneMapping : film ? THREE.AgXToneMapping : THREE.NeutralToneMapping;
  renderer.toneMappingExposure = look.exposure * (film ? 1.3 : 0.85);

  if (!flat) {
    scene.add(skyDome(look, toSun, false));
    const lightRoom = new THREE.Scene();
    lightRoom.add(skyDome(look, toSun, true));
    const baker = new THREE.PMREMGenerator(renderer);
    scene.environment = baker.fromScene(lightRoom, 0, 0.1, 1000).texture;
    scene.environmentIntensity = look.ambient;
    baker.dispose();
    if (look.haze > 0) {
      // Haze takes the horizon's color, so far things melt into the sky.
      scene.fog = new THREE.FogExp2(new THREE.Color(look.horizon), look.haze);
    }
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(stage.quality === "high" ? 2048 : 1024);
    sun.shadow.normalBias = 0.04;
    sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, {
      left: -shadowReach, right: shadowReach, top: shadowReach, bottom: -shadowReach, near: 1, far: 160,
    });
    scene.add(sun, sun.target);
  }

  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(stage.width, stage.height, { type: THREE.HalfFloatType, samples: 4 }),
  );
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), look.bloom, 0.55, flat ? 0.82 : 1);
  const grade = new ShaderPass(Grade);
  const { uniforms } = grade;
  uniforms.saturation.value = look.saturation;
  uniforms.contrast.value = look.contrast;
  uniforms.vignette.value = look.vignette;
  uniforms.grain.value = look.grain;
  for (const pass of [new RenderPass(scene, stage.camera), bloom, new OutputPass(), grade]) composer.addPass(pass);
  const fit = () => {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(stage.width, stage.height);
    uniforms.aspect.value = stage.width / stage.height;
  };
  fit();
  stage.onResize = [fit];
  stage.render = (seconds) => {
    uniforms.time.value = (uniforms.time.value + seconds) % 10;
    uniforms.fringe.value *= Math.exp(-seconds * 7);
    if (stage.quality === "low") renderer.render(scene, stage.camera);
    else composer.render(seconds);
  };

  const texel = (shadowReach * 2) / 2048;
  const lit: Lit = {
    look,
    sun,
    follow(at) {
      // Whole texels only, so shadow edges do not crawl while the camera moves.
      sun.target.position.set(Math.round(at.x / texel) * texel, at.y, Math.round(at.z / texel) * texel);
      sun.position.copy(sun.target.position).addScaledVector(toSun, 70);
    },
    hurt() {
      uniforms.fringe.value = 0.03 * stage.motion;
    },
  };
  lit.follow(new THREE.Vector3());
  return lit;
}

/**
 * A photographed sky as the backdrop and the light: a 1K `.hdr` from Poly
 * Haven (`node tools/assets.mjs get polyhaven <name>`). Call it after `light`
 * with a look whose sun matches the photograph. A lower `strength` makes the sun's
 * shadows deeper.
 */
export async function photoSky(stage: Stage, url: string, { blur = 0.02, strength = 0.55 } = {}) {
  const sky = await new HDRLoader().loadAsync(url);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  stage.scene.background = sky;
  stage.scene.backgroundBlurriness = blur;
  stage.scene.environment = sky;
  stage.scene.environmentIntensity = strength;
  // The drawn dome would hide the photograph.
  for (const child of [...stage.scene.children]) {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.ShaderMaterial) stage.scene.remove(child);
  }
}
