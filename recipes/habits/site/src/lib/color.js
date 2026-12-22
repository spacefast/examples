// One ink per habit. `light` prints on white and carries white text; `dark` is for
// the dark theme and carries black text.
export const PALETTE = [
  { id: "green", label: "Green", light: "#157a3c", dark: "#4fd07f" },
  { id: "sunset", label: "Sunset", light: "#c8450c", dark: "#ff8f57" },
  { id: "ocean", label: "Ocean", light: "#0b6fb8", dark: "#56b6f7" },
  { id: "violet", label: "Violet", light: "#6b3fd1", dark: "#ac90ff" },
  { id: "rose", label: "Rose", light: "#c81e54", dark: "#ff7a9e" },
  { id: "amber", label: "Amber", light: "#8f6200", dark: "#f0bf45" },
];

const byId = (id) => PALETTE.find((p) => p.id === id) || PALETTE[0];

// Used as `style`, so the stylesheet picks the right one for the theme.
export const ink = (id) => ({ "--light": byId(id).light, "--dark": byId(id).dark });
