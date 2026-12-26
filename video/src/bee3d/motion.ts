/*
 * How things move in this film, the same words as in the first one: a quick move that lands
 * long and soft, nothing bounces, and what leaves goes quicker than what comes.
 */
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A CSS-style curve through (x1, y1) and (x2, y2). */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const at = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 26; i++) {
      const m = (lo + hi) / 2;
      if (at(x1, x2, m) < x) lo = m;
      else hi = m;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
};
export const EZ = {
  inOut: bezier(0.42, 0, 0.58, 1),
  soft: bezier(0.35, 0, 0.35, 1),
  out: bezier(0.16, 1, 0.3, 1),
  go: bezier(0.6, 0, 0.9, 0.5),
  move: bezier(0.6, 0, 0.1, 1),
};
export const ease = (f: number, a: number, b: number, e: (t: number) => number = EZ.inOut) => e(cl((f - a) / (b - a)));

/** Where in the move it is quickest. */
const PEAK = 0.37;
/** A quick move that lands long and soft, quickest on frame `at`, 0 to 1. */
export const move = (f: number, at: number, d = 56) => ease(f, at - d * PEAK, at + d * (1 - PEAK), EZ.move);
/** Comes in from frame `at`, 0 to 1. */
export const land = (f: number, at: number, d = 40) => ease(f, at, at + d, EZ.out);
/** Zooms evenly for the eye: every moment the picture grows by the same share. */
export const zoom = (a: number, b: number, t: number) => a * Math.pow(b / a, t);
/** 0 to 1 and back to 0 between two frames. */
export const swell = (f: number, a: number, b: number) => Math.sin(Math.PI * ease(f, a, b, EZ.soft));
export const DEG = Math.PI / 180;
