import { Easing, interpolate, spring } from "remotion";
import { staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

// Self-hosted fonts. loadFont() wraps delayRender, so no frame renders
// before every face is ready: a fallback font is a bug.
export const INTER = "Inter";
export const PLAYFAIR = "Playfair Display";
export const PACIFICO = "Pacifico";

for (const w of ["400", "500", "600", "700", "800", "900"]) {
  loadFont({ family: INTER, url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: w });
}
loadFont({ family: PLAYFAIR, url: staticFile("fonts/playfair-display-latin-700-normal.woff2"), weight: "700" });

// Display face for headlines and a mono for small labels (the "team" video).
export const DISPLAY = "Inter Tight";
export const MONO = "JetBrains Mono";
for (const w of ["700", "800", "900"]) {
  loadFont({ family: DISPLAY, url: staticFile(`fonts/inter-tight-latin-${w}-normal.woff2`), weight: w });
}
loadFont({ family: MONO, url: staticFile("fonts/jetbrains-mono-latin-500-normal.woff2"), weight: "500" });
loadFont({ family: PACIFICO, url: staticFile("fonts/pacifico-latin-400-normal.woff2"), weight: "400" });

export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.55, 0, 0.75, 0.2),
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 → 1 entrance with slight overshoot (~0.5 s). */
export const enter = (frame: number, fps: number, delay = 0, damping = 14) =>
  spring({ frame: frame - delay, fps, config: { damping, stiffness: 140, mass: 0.9 } });

/** 0 → 1 eased progress between two frames. */
export const prog = (frame: number, a: number, b: number, easing = EASE.inOut) =>
  interpolate(frame, [a, b], [0, 1], { ...clamp, easing });

/** 0 → 1 exit progress, ease-in, ~60% of an entrance (18 frames). */
export const exitP = (frame: number, start: number, dur = 18) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: EASE.in });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Slow idle drift so nothing ever fully stops. */
export const drift = (frame: number, amp = 4, period = 180, phase = 0) =>
  Math.sin(((frame + phase) / period) * Math.PI * 2) * amp;

/** Click press: scale 1 → 0.96 → 1 over 8 frames. */
export const press = (frame: number, at: number) =>
  interpolate(frame, [at, at + 3, at + 8], [1, 0.96, 1], { ...clamp, easing: EASE.inOut });

export const SHADOW = "0 30px 60px -20px rgba(16,24,40,0.18), 0 8px 24px -8px rgba(16,24,40,0.10)";
