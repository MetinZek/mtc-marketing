import { productById, squashOf } from "../_data/products";
import { COMPARTMENT, FRONT_RIM_Y, project, scaleAt } from "./box-geometry";

/**
 * Where everything sits in the box. Each product in the order gets one spot
 * (a second Fish Burger only bumps its count): plates in the big
 * compartment, boxes, sides and sauces in the small one. Each compartment
 * is cut into a grid that shrinks as it fills; every photo stands on the
 * front edge of its cell and may reach back over the cell behind, the way
 * food is packed into a real box, and nothing drops below the front rim.
 * A little wobble keeps it looking packed by hand rather than printed.
 */

export type Line = {
  id: string;
  qty: number;
  /** How many have landed so far (the rest are still in the air). */
  shown: number;
  /** Stable key for the spot in the box. */
  uid: number;
};

export type Spot = {
  uid: number;
  id: string;
  side: "left" | "right";
  /** Art coordinates of the photo's box (see VIEW in box-geometry). */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Paint order: things nearer the front cover things behind them. */
  z: number;
  rot: number;
};

/** Gap kept from the walls, in world units. */
const PAD = 10;
/** How far back over the cell behind a photo may reach, in cell depths (taller for standing things). */
const REACH = 1.5;
const REACH_STAND = 2.6;

/** A repeatable 0..1 from a number, so the wobble doesn't change between renders. */
function rnd(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function split(lines: Line[]) {
  const left: Line[] = [];
  const right: Line[] = [];
  for (const l of lines) (productById[l.id]?.home === "left" ? left : right).push(l);
  // Even them out: a crowded compartment hands things over to the other one.
  while (right.length > left.length + 2) {
    const i = right.findIndex((l) => productById[l.id]?.movable);
    if (i < 0) break;
    left.push(...right.splice(i, 1));
  }
  while (left.length > right.length + 2) right.push(...left.splice(left.length - 1, 1));
  // Back to front: standing things at the back, sauce cups at the front
  // where nothing hides them, otherwise in the order they went in.
  const order = new Map(lines.map((l, i) => [l.uid, i]));
  const rank = (l: Line) => {
    const p = productById[l.id];
    return p?.pose === "stand" ? 0 : p?.bottle ? 2 : 1;
  };
  const byPlace = (a: Line, b: Line) => rank(a) - rank(b) || (order.get(a.uid) ?? 0) - (order.get(b.uid) ?? 0);
  return { left: left.sort(byPlace), right: right.sort(byPlace) };
}

type Fit = { x: number; bottom: number; w: number; h: number; depth: number };

/** The photo in a cell cw wide, from z0 to z1 (world units), centred on x. */
function fitIn(id: string, x: number, cw: number, z0: number, z1: number): Fit {
  const p = productById[id]!;
  const [px, front] = project(x, 0, z1);
  const back = project(x, 0, z0)[1];
  const depth = front - back;
  let w = Math.min(p.fit, cw * 1.04) * scaleAt((z0 + z1) / 2);
  let h = w * (p.h / p.w) * squashOf(p);
  const reach = depth * (p.pose === "stand" ? REACH_STAND : REACH);
  if (h > reach) {
    w *= reach / h;
    h = reach;
  }
  const bottom = Math.min(front - depth * 0.06, FRONT_RIM_Y + 10);
  return { x: px, bottom, w, h, depth };
}

function grid(n: number, cols: number) {
  return { cols, rows: Math.ceil(n / cols) };
}

/** Centre x of item i in a grid, with the last row centred when it isn't full. */
function cellX(i: number, n: number, cols: number, rows: number, x0: number, cw: number) {
  const row = Math.floor(i / cols);
  const inRow = row === rows - 1 ? n - row * cols : cols;
  return x0 + ((cols - inRow) * cw) / 2 + cw * ((i % cols) + 0.5);
}

function place(lines: Line[], side: "left" | "right"): Spot[] {
  const n = lines.length;
  if (n === 0) return [];
  const c = COMPARTMENT[side];
  const x0 = c.x0 + PAD;
  const z0 = c.z0 + PAD;
  const W = c.x1 - c.x0 - 2 * PAD;
  const D = c.z1 - c.z0 - 2 * PAD;

  // Pick the grid that shows the most food: what a photo shows is about one
  // cell deep, the rest is hidden behind the row in front.
  let best = { cols: 1, rows: n, score: -1 };
  for (let cols = 1; cols <= n; cols++) {
    const { rows } = grid(n, cols);
    if (rows > 4) continue;
    const cw = W / cols;
    const cd = D / rows;
    let score = 0;
    lines.forEach((l, i) => {
      const row = Math.floor(i / cols);
      const f = fitIn(l.id, cellX(i, n, cols, rows, x0, cw), cw, z0 + cd * row, z0 + cd * (row + 1));
      score += f.w * (row === rows - 1 ? f.h : Math.min(f.h, f.depth * 1.15));
    });
    // Side by side reads better than a tall stack when it's close.
    score *= 1 + 0.16 * (cols - 1);
    if (score > best.score) best = { cols, rows, score };
  }

  const { cols, rows } = best;
  const cw = W / cols;
  const cd = D / rows;
  return lines.map((l, i) => {
    const row = Math.floor(i / cols);
    const p = productById[l.id]!;
    const jx = (rnd(l.uid) - 0.5) * cw * 0.06;
    const f = fitIn(l.id, cellX(i, n, cols, rows, x0, cw) + jx, cw, z0 + cd * row, z0 + cd * (row + 1));
    const lift = (rnd(l.uid + 7) - 0.5) * f.depth * 0.08;
    const wobble = p.pose === "tray" ? 3 : p.pose === "stand" ? 2 : 7;
    return {
      uid: l.uid,
      id: l.id,
      side,
      left: f.x - f.w / 2,
      top: f.bottom - f.h + lift,
      width: f.w,
      height: f.h,
      z: Math.round(f.bottom * 10),
      rot: Math.round((rnd(l.uid + 3) - 0.5) * 2 * wobble * 10) / 10,
    };
  });
}

export function layoutBox(lines: Line[]) {
  const { left, right } = split(lines);
  return [...place(left, "left"), ...place(right, "right")];
}
