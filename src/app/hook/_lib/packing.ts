import { BURGER_SCALE, FOOTPRINT, HEIGHT, LAYER_BOX, pieceBox } from "../_components/art/food";
import type { LayerKind, PieceKind, SauceId } from "../_data/menu";
import { FLOOR, flap, project, scaleAt } from "./box-geometry";

/**
 * Where things go in the box. Every portion is put down at a spot on the
 * floor and stays there: a tap finds a free spot (fries to the back, the
 * burger in the middle, dips to the front), a drop puts it where it was let
 * go. Loose food may land on loose food (a lemon on the fries) and then
 * sits a little higher; nothing goes into a burger or a dip cup.
 */

export type Layer = { uid: number; kind: LayerKind | "crown" | "sauce"; sauce?: SauceId };

export type ItemKind = PieceKind | "dip" | "burger";

export type Item = {
  uid: number;
  kind: ItemKind;
  /** Floor point, world units. */
  x: number;
  z: number;
  /** How high it sits on what's under it. */
  lift: number;
  seed: number;
  sauce?: SauceId;
  layers?: Layer[];
};

/** Burger footprint: the bun is round, drawn a little flatter than the floor. */
const BURGER_FP = { rx: 98, rz: 72 };

export function stackHeight(layers: Layer[]) {
  return layers.reduce((s, l) => s + HEIGHT[l.kind], 0);
}

function footprint(it: Pick<Item, "kind" | "layers">) {
  if (it.kind === "burger") {
    const top = it.layers?.some((l) => l.kind === "crown") ? 70 : 0;
    return { ...BURGER_FP, h: (stackHeight(it.layers ?? []) + top) * BURGER_SCALE };
  }
  return FOOTPRINT[it.kind];
}

/** Things nothing is put on or into. */
const solid = (k: ItemKind) => k === "burger" || k === "dip";

/** Where each kind likes to go when tapped in (world units). */
const PREFER: Record<ItemKind, [number, number]> = {
  fries: [-120, -60],
  burger: [70, -50],
  lemon: [-40, -90],
  dip: [-40, 50],
  fillet: [110, 40],
  fingers: [110, 30],
  nuggets: [120, 40],
  crispy: [110, 40],
  grilled: [110, 40],
  rings: [-60, 30],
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
 */
export function placeNew(items: Item[], kind: ItemKind, target?: { x: number; z: number }) {
  const fp = kind === "burger" ? { ...BURGER_FP, h: 60 } : FOOTPRINT[kind];
  // Keep it inside the walls; tall things may lean back over the back wall's paper a little.
  const mx = Math.min(fp.rx * 0.92, (FLOOR.x1 - FLOOR.x0) / 2 - 1);
  const x0 = FLOOR.x0 + mx,
    x1 = FLOOR.x1 - mx;
  const z0 = FLOOR.z0 + fp.rz * 0.7,
    z1 = FLOOR.z1 - fp.rz * 0.85 - (kind === "burger" ? 0 : 16);
  const others = items.map((it) => ({ ...footprint(it), x: it.x, z: it.z, it }));
  const [px, pz] = PREFER[kind];
  let best = { x: 0, z: 0, score: -Infinity };
  for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 24) {
    for (let z = z0; z <= z1 + 0.1; z += (z1 - z0) / 14) {
      const me = { x, z, rx: fp.rx, rz: fp.rz };
      let clear = 2;
      let blocked = 0;
      for (const o of others) {
        const a = apart(me, o);
        clear = Math.min(clear, a);
        if ((solid(o.it.kind) || solid(kind)) && a < 0.82) blocked += 0.82 - a;
      }
      let score = Math.min(clear, 1.15) * 10 - blocked * 40;
      // Low food at the very front hides behind the wall; the paper flap covers the front left.
      if (kind !== "burger") score -= Math.max(0, z - 40) / 12;
      const under = x - fp.rx * 0.5 < flap.hides.x1 && z + fp.rz * 0.3 > flap.hides.z0;
      if (under) score -= 7;
      if (target) score -= Math.hypot(x - target.x, (z - target.z) * 1.3) / 9;
      else score -= (((x - px) / 260) ** 2 + ((z - pz) / 160) ** 2) * 2.5;
      if (score > best.score) best = { x, z, score };
    }
  }
  // Sitting on loose food underneath?
  let lift = 0;
  for (const o of others) {
    if (solid(o.it.kind)) continue;
    const a = apart({ x: best.x, z: best.z, rx: fp.rx, rz: fp.rz }, o);
    if (a < 0.9) lift = Math.max(lift, (o.h * 0.75 + o.it.lift) * Math.sqrt(1 - a / 0.9));
  }
  return { x: Math.round(best.x), z: Math.round(best.z), lift: Math.round(lift) };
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
  const [px, py] = project(item.x, item.lift, item.z);
  const s = scaleAt(item.z, item.lift);
  const z = Math.round((item.z + item.lift * 0.8) * 10);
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

/** Where the next layer of a burger goes, in box art coordinates (for the bottle to aim at). */
export function nextLayerRect(item: Item): Rect {
  const [px, py] = project(item.x, item.lift, item.z);
  const s = scaleAt(item.z, item.lift);
  const r = layerRect(stackHeight(item.layers ?? []), s);
  return { left: px + r.left, top: py + r.top, width: r.width, height: r.height };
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
