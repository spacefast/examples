// The colour of the sky and the height of the sun at any minute of the day.
export const START = 8 * 60 + 30;
export const END = 19 * 60 + 30;
const SUNRISE = 7 * 60 + 45;
const SUNSET = 18 * 60 + 55;

const STOPS: [number, string][] = [
  [510, '#123f8c'], [620, '#2a66b6'], [760, '#6ba4d8'], [900, '#a9cbe6'], [1000, '#ffdcae'], [1100, '#ffa870'], [1170, '#ee7650'],
];

const mix = (a: string, b: string, share: number) =>
  `#${[1, 3, 5].map((at) => Math.round(parseInt(a.slice(at, at + 2), 16) * (1 - share) + parseInt(b.slice(at, at + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`;

export function sky(minute: number) {
  const next = Math.max(1, STOPS.findIndex(([at]) => at >= minute));
  const [from, a] = STOPS[next - 1];
  const [to, b] = STOPS[next];
  return mix(a, b, Math.min(1, Math.max(0, (minute - from) / (to - from))));
}

export const gradient = (angle: string) =>
  `linear-gradient(${angle}, ${STOPS.map(([at, colour]) => `${colour} ${(across(at) * 100).toFixed(1)}%`).join(', ')})`;

export const across = (minute: number) => (minute - START) / (END - START);
export const sunHeight = (minute: number) => Math.sin((Math.PI * (minute - SUNRISE)) / (SUNSET - SUNRISE));
export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
