// Sound: designed effects that need no files, recorded sounds when you have
// them, and music that starts with the first press and stops with the tab.

type Voice = {
  wave?: OscillatorType | "noise";
  /** Pitch in Hz at the start and at the end. */
  from: number;
  to?: number;
  seconds: number;
  volume?: number;
  /** Seconds before this voice starts. */
  at?: number;
  /** Low-pass filter, start and end, in Hz. */
  cutoff?: [number, number];
};

/** Layered effects: a hit is a thump, a crack and a tail, never one beep. */
export const effects = {
  click: [{ wave: "triangle", from: 900, to: 600, seconds: 0.05, volume: 0.35 }],
  jump: [{ wave: "square", from: 220, to: 520, seconds: 0.16, volume: 0.22, cutoff: [2600, 900] }],
  land: [
    { wave: "noise", from: 0, seconds: 0.08, volume: 0.3, cutoff: [900, 200] },
    { wave: "sine", from: 140, to: 60, seconds: 0.1, volume: 0.5 },
  ],
  pickup: [
    { wave: "triangle", from: 880, seconds: 0.07, volume: 0.4 },
    { wave: "triangle", from: 1318, seconds: 0.22, volume: 0.4, at: 0.06 },
  ],
  hit: [
    { wave: "noise", from: 0, seconds: 0.12, volume: 0.55, cutoff: [5200, 500] },
    { wave: "sine", from: 190, to: 48, seconds: 0.18, volume: 0.9 },
  ],
  shoot: [
    { wave: "sawtooth", from: 980, to: 130, seconds: 0.13, volume: 0.24, cutoff: [5000, 700] },
    { wave: "noise", from: 0, seconds: 0.05, volume: 0.22, cutoff: [7000, 2000] },
  ],
  dash: [{ wave: "noise", from: 0, seconds: 0.24, volume: 0.35, cutoff: [600, 4200] }],
  explode: [
    { wave: "noise", from: 0, seconds: 0.7, volume: 0.8, cutoff: [3800, 90] },
    { wave: "sine", from: 120, to: 28, seconds: 0.55, volume: 1 },
    { wave: "square", from: 70, to: 30, seconds: 0.3, volume: 0.25, cutoff: [600, 100] },
  ],
  hurt: [
    { wave: "sawtooth", from: 320, to: 90, seconds: 0.26, volume: 0.34, cutoff: [2200, 300] },
    { wave: "noise", from: 0, seconds: 0.1, volume: 0.35, cutoff: [3000, 600] },
  ],
  power: [392, 523, 659, 784].map((from, n) => ({ wave: "triangle" as const, from, seconds: 0.2, volume: 0.32, at: n * 0.06 })),
  win: [523, 659, 784, 1047, 1319].map((from, n) => ({ wave: "triangle" as const, from, seconds: 0.4, volume: 0.32, at: n * 0.1 })),
  lose: [392, 330, 262, 196].map((from, n) => ({ wave: "triangle" as const, from, seconds: 0.42, volume: 0.34, at: n * 0.16 })),
} satisfies Record<string, Voice[]>;

export type PlayOptions = {
  volume?: number;
  /** 1 is as recorded, 2 an octave up. Raise it step by step for a combo. */
  pitch?: number;
  /** Random pitch, so a repeated sound does not drill. */
  vary?: number;
  /** -1 left to 1 right. */
  pan?: number;
};

const SCALE = [0, 3, 5, 7, 10]; // minor pentatonic: any two notes agree

class Sounds {
  #context: AudioContext | null = null;
  #out!: GainNode;
  #musicOut!: GainNode;
  #noise!: AudioBuffer;
  #files = new Map<string, AudioBuffer>();
  #waiting = new Map<string, ArrayBuffer>();
  #last = new Map<string, number>();
  #tune: { stop: () => void } | null = null;
  #muted = localStorage.getItem("muted") === "1";

  get muted() {
    return this.#muted;
  }

  set muted(value: boolean) {
    this.#muted = value;
    localStorage.setItem("muted", value ? "1" : "0");
    if (this.#context) this.#out.gain.setTargetAtTime(value ? 0 : 0.8, this.#context.currentTime, 0.02);
  }

  /** Browsers allow sound only after a press. Call it from the Play button. */
  async start() {
    if (this.#context) return void this.#context.resume();
    const context = (this.#context = new AudioContext());
    // A limiter, so ten explosions at once stay loud and never crackle.
    const limiter = new DynamicsCompressorNode(context, { threshold: -10, ratio: 12, attack: 0.002, release: 0.12 });
    this.#out = new GainNode(context, { gain: this.#muted ? 0 : 0.8 });
    this.#musicOut = new GainNode(context, { gain: 0.5 });
    this.#musicOut.connect(this.#out);
    this.#out.connect(limiter).connect(context.destination);
    this.#noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = this.#noise.getChannelData(0);
    for (let n = 0; n < samples.length; n += 1) samples[n] = Math.random() * 2 - 1;
    document.addEventListener("visibilitychange", () => void (document.hidden ? context.suspend() : context.resume()));
    for (const [name, bytes] of this.#waiting) this.#files.set(name, await context.decodeAudioData(bytes));
    this.#waiting.clear();
  }

  /** `await sounds.load({ jump: "/assets/jump.mp3" })`. A file replaces the effect with its name. */
  async load(files: Record<string, string>) {
    await Promise.all(
      Object.entries(files).map(async ([name, url]) => {
        const answer = await fetch(url);
        if (!answer.ok) throw new Error(`No sound at ${url}`);
        const bytes = await answer.arrayBuffer();
        if (this.#context) this.#files.set(name, await this.#context.decodeAudioData(bytes));
        else this.#waiting.set(name, bytes);
      }),
    );
  }

  play(name: string, { volume = 1, pitch = 1, vary = 0.06, pan = 0 }: PlayOptions = {}) {
    const context = this.#context;
    if (!context || context.state !== "running") return;
    const now = context.currentTime;
    // Twenty coins in one frame sound like one coin, not like a crash.
    if (now - (this.#last.get(name) ?? -1) < 0.025) return;
    this.#last.set(name, now);
    const rate = pitch * (1 + (Math.random() * 2 - 1) * vary);
    const out = new GainNode(context, { gain: volume });
    out.connect(new StereoPannerNode(context, { pan: Math.max(-1, Math.min(1, pan)) })).connect(this.#out);
    const file = this.#files.get(name);
    if (file) {
      const source = new AudioBufferSourceNode(context, { buffer: file, playbackRate: rate });
      source.connect(out);
      source.start();
      return;
    }
    const voices: Voice[] | undefined = effects[name as keyof typeof effects];
    for (const voice of voices ?? []) this.#voice(voice, out, rate);
  }

  /** Loop a recorded track, fading over the last one. */
  music(name: string, volume = 0.6) {
    const context = this.#context;
    const buffer = this.#files.get(name);
    if (!context || !buffer) return;
    const gain = new GainNode(context, { gain: 0 });
    const source = new AudioBufferSourceNode(context, { buffer, loop: true });
    source.connect(gain).connect(this.#musicOut);
    source.start();
    this.#swap(gain, volume, () => source.stop(context.currentTime + 1.2));
  }

  /**
   * A generated tune, until you have a recorded one. The seed picks the
   * melody. Raise `energy` from 0 to 1 as the game heats up.
   */
  tune({ seed = 1, tempo = 104, root = 110, volume = 0.5 } = {}) {
    const context = this.#context;
    if (!context) return { energy: 0 };
    const mood = { energy: 0 };
    const gain = new GainNode(context, { gain: 0 });
    gain.connect(this.#musicOut);
    let state = seed;
    const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
    const melody = Array.from({ length: 32 }, () => (random() < 0.6 ? Math.floor(random() * 10) : -1));
    const bass = Array.from({ length: 4 }, () => SCALE[Math.floor(random() * 4)]);
    const note = (step: number) => root * 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5)) / 12);
    const beat = 60 / tempo / 4;
    let step = 0;
    let next = context.currentTime + 0.1;
    const timer = setInterval(() => {
      while (next < context.currentTime + 0.25) {
        const at = next - context.currentTime;
        const bar = Math.floor(step / 16) % 4;
        const play = (voice: Voice) => this.#voice({ ...voice, at }, gain, 1);
        if (step % 8 === 0) play({ wave: "triangle", from: (root / 2) * 2 ** (bass[bar] / 12), seconds: beat * 7, volume: 0.5 });
        if (melody[step % 32] >= 0) {
          play({ wave: "triangle", from: note(melody[step % 32]) * 2, seconds: beat * 3, volume: 0.16, cutoff: [2400, 700] });
        }
        if (mood.energy > 0.25 && step % 8 === 0) play({ wave: "sine", from: 120, to: 40, seconds: 0.16, volume: 0.6 });
        if (mood.energy > 0.45 && step % 4 === 2) play({ wave: "noise", from: 0, seconds: 0.04, volume: 0.12, cutoff: [9000, 6000] });
        if (mood.energy > 0.65 && step % 16 === 8) play({ wave: "noise", from: 0, seconds: 0.14, volume: 0.26, cutoff: [5200, 900] });
        next += beat;
        step += 1;
      }
    }, 80);
    this.#swap(gain, volume, () => clearInterval(timer));
    return mood;
  }

  silence() {
    this.#tune?.stop();
    this.#tune = null;
  }

  /** Dip the music for a moment, so a big sound has room. */
  duck(seconds = 0.5) {
    if (!this.#context) return;
    const { gain } = this.#musicOut;
    const now = this.#context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.12, now, 0.02);
    gain.setTargetAtTime(0.5, now + seconds, 0.25);
  }

  #swap(gain: GainNode, volume: number, end: () => void) {
    const context = this.#context as AudioContext;
    this.#tune?.stop();
    gain.gain.setTargetAtTime(volume, context.currentTime, 0.5);
    this.#tune = {
      stop: () => {
        gain.gain.setTargetAtTime(0, context.currentTime, 0.3);
        end();
      },
    };
  }

  #voice(voice: Voice, out: AudioNode, rate: number) {
    const context = this.#context as AudioContext;
    const start = context.currentTime + (voice.at ?? 0);
    const end = start + voice.seconds;
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(voice.volume ?? 0.4, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, end);
    let tail: AudioNode = gain;
    if (voice.cutoff) {
      const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: voice.cutoff[0] });
      filter.frequency.setValueAtTime(voice.cutoff[0], start);
      filter.frequency.exponentialRampToValueAtTime(voice.cutoff[1], end);
      gain.connect(filter);
      tail = filter;
    }
    tail.connect(out);
    const source =
      voice.wave === "noise"
        ? new AudioBufferSourceNode(context, { buffer: this.#noise, loop: true, playbackRate: rate })
        : new OscillatorNode(context, { type: voice.wave ?? "square", frequency: voice.from * rate });
    if (source instanceof OscillatorNode) {
      source.frequency.setValueAtTime(voice.from * rate, start);
      if (voice.to) source.frequency.exponentialRampToValueAtTime(voice.to * rate, end);
    }
    source.connect(gain);
    source.start(start);
    source.stop(end + 0.02);
  }
}

export const sounds = new Sounds();
