import {
  BURGER_SCALE,
  CROWN_TOP,
  FOOTPRINT,
  footprintOf,
  HEIGHT,
  LAYER_BOX,
  pieceBox,
  rnd,
} from "../_components/art/food";
import { isTray, type LayerKind, type PieceKind, type SauceId, type TrayId } from "../_data/menu";
import { BED, FLOOR, project, scaleAt, type Pt } from "./box-geometry";

/**
 * Where things go in the box, the way HOOK packs it (their photos on Wolt):
 * the fries always go at the back, the fish lies in front of them, the dip
 * cup and the lemon wedge go in the left corner, a burger stands at one
 * end. HOOK's loaded fries come in their own tray, so they don't go in the
 * box at all: they stand beside it, at a front corner. A tap finds that spot (or the nearest free
 * one), a drop puts it where it was let go. Loose food may land on loose
 * food (a fillet on the fries) and then sits a little higher; nothing goes
 * into a burger, a dip cup or a tray. A box holds one plate's worth, give or
 * take: ROOM says how much of it each thing takes.
 */

export type Layer = { uid: number; kind: LayerKind | "crown" | "sauce"; sauce?: SauceId };

export type ItemKind = PieceKind | "dip" | "burger";

export type Item = {
  uid: number;
  kind: ItemKind;
  /** Point on the paper bed, world units. */
  x: number;
  z: number;
  /** How high it sits on what's under it. */
  lift: number;
  seed: number;
  sauce?: SauceId;
  layers?: Layer[];
  /** A fries tray beside the box: which corner (0 right, 1 left). */
  side?: number;
};

/** Burger footprint: the bun is round, drawn a little flatter than the floor. */
const BURGER_FP = { rx: 150, rz: 100 };

/** How much of the box each thing takes, in quarters of a plate: a box holds CAPACITY (a plate and a half). */
const ROOM: Record<Exclude<ItemKind, TrayId>, number> = {
  fries: 4,
  fillet: 4,
  fingers: 4,
  nuggets: 4,
  crispy: 4,
  grilled: 4,
  rings: 3,
  lemon: 1,
  dip: 1,
  burger: 6,
};
export const CAPACITY = 24;

/** A fries tray stands beside the box, so it takes none of it. */
export const roomOf = (kind: ItemKind) => (isTray(kind) ? 0 : ROOM[kind]);
export const roomUsed = (items: Item[]) => items.reduce((s, it) => s + roomOf(it.kind), 0);

export function stackHeight(layers: Layer[]) {
  return layers.reduce((s, l) => s + HEIGHT[l.kind], 0);
}

function footprint(it: Pick<Item, "kind" | "layers" | "seed">) {
  if (it.kind === "burger") {
    const top = it.layers?.some((l) => l.kind === "crown") ? CROWN_TOP : 0;
    return { ...BURGER_FP, h: (stackHeight(it.layers ?? []) + top) * BURGER_SCALE };
  }
  return footprintOf(it.kind, it.seed);
}

/** Things nothing is put on or into. */
const solid = (k: ItemKind) => k === "burger" || k === "dip";

/** Food lies on the fries without minding them, and sinks in a little. */
const bed = (k: ItemKind) => k === "fries";

/** Where each kind likes to go when tapped in (world units: x across, z from the back). */
const PREFER: Record<Exclude<ItemKind, TrayId>, [number, number]> = {
  fries: [10, -150],
  burger: [130, 10],
  lemon: [-200, -10],
  dip: [-226, -112],
  fillet: [50, 14],
  fingers: [60, 14],
  nuggets: [60, 14],
  crispy: [60, 14],
  grilled: [60, 14],
  rings: [-90, 34],
};

/** How far apart two things are, 1 when their footprints just touch. */
function apart(
  a: { x: number; z: number; rx: number; rz: number },
  b: { x: number; z: number; rx: number; rz: number },
) {
  return Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.z - b.z) / (a.rz + b.rz));
}

/**
 * A spot on the floor for a new `kind`, given what's in the box. With a
 * target (where it was dropped) the spot stays as close to it as it can.
 * `plan` (one per box) turns HOOK's layout round and nudges it, so no two
 * boxes are packed quite the same.
 */
export function placeNew(items: Item[], kind: ItemKind, seed: number, target?: { x: number; z: number }, plan = 0) {
  const fp = kind === "burger" ? { ...BURGER_FP, h: 60, reach: BURGER_FP.rx * 0.92 } : footprintOf(kind, seed);
  // Keep it inside the walls; tall things may lean back over the back wall's paper a little.
  const mx = Math.min(fp.reach, (FLOOR.x1 - FLOOR.x0) / 2 - 1);
  const x0 = FLOOR.x0 + mx,
    x1 = FLOOR.x1 - mx;
  const z0 = FLOOR.z0 + fp.rz * 0.7;
  // The fries always stand along the back wall, wherever they're dropped.
  const z1 = bed(kind) ? z0 + 14 : FLOOR.z1 - fp.rz * 0.85 - (kind === "burger" ? 0 : 16);
  const others = items.map((it) => ({ ...footprint(it), x: it.x, z: it.z, it }));
  const [bx, bz] = isTray(kind) ? [0, 0] : PREFER[kind];
  const mirror = plan % 2 === 1 ? -1 : 1;
  const px = bx * mirror + (rnd(plan * 3.1 + items.length * 1.7) - 0.5) * 80;
  const pz = bz + (rnd(plan * 5.3 + items.length * 2.3) - 0.5) * 50;
  let best = { x: 0, z: 0, score: -Infinity };
  for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 24) {
    for (let z = z0; z <= z1 + 0.1; z += (z1 - z0) / 14) {
      const me = { x, z, rx: fp.rx, rz: fp.rz };
      let clear = 2;
      let blocked = 0;
      for (const o of others) {
        const a = apart(me, o);
        const loose = !solid(kind) && !solid(o.it.kind);
        const onBed = bed(o.it.kind) || bed(kind);
        // Food lies on the fries as it likes, and a little over other food: HOOK fills the box.
        // A burger, cup or tray only needs to stand at the edge of the fries.
        if (!(loose && bed(o.it.kind) && !bed(kind)))
          clear = Math.min(clear, loose ? Math.min(a, 0.85) : onBed ? Math.min(a, 0.62) : a);
        // A burger or a cup keeps clear of the rest; the fries may tuck under its edge.
        const keep = onBed ? 0.55 : solid(o.it.kind) && solid(kind) ? 0.92 : 0.82;
        if ((solid(o.it.kind) || solid(kind)) && a < keep) blocked += keep - a;
      }
      let score = Math.min(clear, 1.15) * 10 - blocked * 40;
      // Things at the very front hide behind the wall (low food most).
      score -= Math.max(0, z - 40) / (kind === "burger" ? 24 : 12);
      if (target) score -= Math.hypot(x - target.x, (z - target.z) * 1.3) / 9;
      else score -= (((x - px) / 260) ** 2 + ((z - pz) / 160) ** 2) * 2.5;
      if (score > best.score) best = { x, z, score };
    }
  }
  // Sitting on loose food underneath?
  let lift = 0;
  for (const o of others) {
    if (solid(o.it.kind) || solid(kind)) continue;
    const a = apart({ x: best.x, z: best.z, rx: fp.rx, rz: fp.rz }, o);
    const sink = bed(o.it.kind) ? 0.4 : 0.75;
    if (a < 0.9) lift = Math.max(lift, (o.h * sink + o.it.lift) * Math.sqrt(1 - a / 0.9));
  }
  return { x: Math.round(best.x), z: Math.round(best.z), lift: Math.round(lift) };
}

/* ------------------------------------------------------------------ */
/* Beside the box                                                       */
/* ------------------------------------------------------------------ */

/**
 * Where a fries tray stands beside the box (art units: the middle of its
 * base), drawn at SIDE_SCALE: at the box's front corners, clear of the logo.
 */
const SIDE_SPOTS: readonly Pt[] = [
  [548, 602],
  [72, 602],
];
const SIDE_SCALE = 0.56;
export const MAX_SIDES = SIDE_SPOTS.length;

/** A free corner for a fries tray (the one nearer the drop, if it was dropped), or undefined. */
export function placeSide(items: Item[], target?: { x: number; z: number }) {
  const taken = new Set(items.map((it) => it.side).filter((n) => n !== undefined));
  const order = target && target.x < 0 ? [1, 0] : [0, 1];
  const side = order.find((n) => !taken.has(n));
  return side === undefined ? undefined : { x: 0, z: 0, lift: 0, side };
}

/* ------------------------------------------------------------------ */
/* Where things are drawn                                               */
/* ------------------------------------------------------------------ */

/** A rectangle in box art coordinates. */
export type Rect = { left: number; top: number; width: number; height: number };

export type LayerSprite = { uid: number; kind: Layer["kind"]; sauce?: SauceId; rect: Rect };

export type Sprite = {
  item: Item;
  rect: Rect;
  /** Paint order: nearer and higher things cover the rest. */
  z: number;
  /** Burgers: each layer, placed inside `rect`. */
  layers?: LayerSprite[];
};

/** A burger layer at height `y` (drawing units above the bun's base), relative to the base point. */
function layerRect(y: number, s: number): Rect {
  const k = BURGER_SCALE * s;
  return { left: LAYER_BOX.x * k, top: (LAYER_BOX.y - y) * k, width: LAYER_BOX.w * k, height: LAYER_BOX.h * k };
}

export function sprite(item: Item): Sprite {
  if (item.side !== undefined) {
    const [px, py] = SIDE_SPOTS[item.side]!;
    const b = pieceBox(item.kind as TrayId);
    const s = SIDE_SCALE;
    return {
      item,
      z: 1e6 + item.side,
      rect: { left: px + b.x * s, top: py + b.y * s, width: b.w * s, height: b.h * s },
    };
  }
  const [px, py] = project(item.x, BED + item.lift, item.z);
  const s = scaleAt(item.z, BED + item.lift);
  // The fries are the bed: what lies on them is drawn over them.
  const z = Math.round((item.z + item.lift * 0.8 - (bed(item.kind) ? FOOTPRINT.fries.rz * 0.7 : 0)) * 10);
  if (item.kind !== "burger") {
    const b = pieceBox(item.kind);
    return { item, z, rect: { left: px + b.x * s, top: py + b.y * s, width: b.w * s, height: b.h * s } };
  }
  const layers = item.layers ?? [];
  let y = 0;
  const raw = layers.map((l) => {
    const r = layerRect(y, s);
    y += HEIGHT[l.kind];
    return { uid: l.uid, kind: l.kind, sauce: l.sauce, r };
  });
  // The box around all the layers (at least one layer's worth, so an empty burger still has a size).
  const first = layerRect(0, s);
  const top = Math.min(first.top, ...raw.map((l) => l.r.top));
  const rect = { left: px + first.left, top: py + top, width: first.width, height: first.top + first.height - top };
  return {
    item,
    z,
    rect,
    layers: raw.map((l) => ({
      uid: l.uid,
      kind: l.kind,
      sauce: l.sauce,
      rect: { left: l.r.left - first.left, top: l.r.top - top, width: l.r.width, height: l.r.height },
    })),
  };
}

export function layoutItems(items: Item[]) {
  return items.map(sprite).sort((a, b) => a.z - b.z);
}

/** The burger still being built (no top bun yet), if any. */
export function openBurger(items: Item[]) {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]!;
    if (it.kind === "burger" && !it.layers?.some((l) => l.kind === "crown")) return it;
  }
  return undefined;
}
