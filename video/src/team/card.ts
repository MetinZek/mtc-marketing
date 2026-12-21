import { EASE } from "../theme";
import type { Geo } from "./geo";
import { cl, ease, lerp, sp, wave } from "./kit";

export const CARD_IN = 494;
export const CARD_OUT = 1022;

/** The MTC project card's transform at frame f (shared so pieces can fly into it). */
export const cardXform = (g: Geo, f: number) => {
  const a = sp(f, CARD_IN, 15, 120);
  const x = ease(f, CARD_OUT, CARD_OUT + 28, EASE.in);
  return {
    a,
    x: g.card.x,
    y: g.card.y + wave(f, 280, 3) + x * 30,
    s: lerp(0.55, 1, a) * (1 - 0.1 * x),
    o: cl(a * 2) * (1 - x),
    blur: (1 - cl(a)) * 12 + x * 10,
  };
};

/** Stage position of a point given in card-local coordinates. */
export const cardPoint = (g: Geo, f: number, lx: number, ly: number) => {
  const t = cardXform(g, f);
  return { x: t.x + lx * t.s, y: t.y + ly * t.s, s: t.s };
};
