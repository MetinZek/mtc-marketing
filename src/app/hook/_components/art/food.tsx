import { useId } from "react";
import { isTray, type LayerKind, type PieceKind, type SauceId, type TrayId } from "../../_data/menu";
import { FLOOR_K, HEIGHT_K } from "../../_lib/box-geometry";
import { SAUCE_COLORS } from "./Defs";

/**
 * The food, every piece on its own: loose in the box the way HOOK packs it,
 * no plates. Everything is drawn in world units around the point where it
 * touches the floor (0, 0), seen by the box's camera: a length along the
 * floor towards the viewer shrinks by FLOOR_K, a height by HEIGHT_K.
 */

const FK = FLOOR_K;
const HK = HEIGHT_K;

type P = [number, number];

const f = (n: number) => Math.round(n * 10) / 10;

/** A repeatable 0..1 from a number. */
export function rnd(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** An open smooth path through points. */
function smoothOpen(pts: P[]) {
  const n = pts.length;
  const at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))]!;
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1),
      p1 = at(i),
      p2 = at(i + 1),
      p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0]!)} ${f(c1[1]!)} ${f(c2[0]!)} ${f(c2[1]!)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** A point on the floor (x, z) raised by e, as drawn. */
const at = (x: number, z: number, e = 0): P => [x, z * FK - e * HK];

/** A soft shadow on the floor under a thing. Flights leave it behind: it shows once the thing has landed. */
function Shadow({ rx, rz, x = 0, z = 0, o = 0.5 }: { rx: number; rz: number; x?: number; z?: number; o?: number }) {
  return (
    <ellipse
      cx={f(x)}
      cy={f(z * FK + 3)}
      rx={f(rx)}
      ry={f(rz * FK)}
      fill="url(#hk-shadow)"
      opacity={o}
      data-shadow=""
    />
  );
}

/* ------------------------------------------------------------------ */
/* The food itself: HOOK's own photos, every piece cut out on its own   */
/* ------------------------------------------------------------------ */

/** The cut-outs in /hook/pieces and their pixel sizes (for the aspect ratio). */
const PHOTOS = {
  "fillet-1": [520, 238],
  "fillet-2": [520, 237],
  fries: [520, 329],
  "fries-cup": [300, 443],
  lemon: [240, 242],
  "nugget-1": [220, 179],
  "nugget-2": [220, 236],
  "nugget-3": [220, 160],
  "nugget-4": [220, 182],
  "nugget-5": [220, 156],
  "nugget-6": [220, 188],
  "finger-1": [300, 168],
  "finger-2": [300, 96],
  "finger-3": [300, 146],
  "finger-4": [300, 75],
  "finger-5": [300, 87],
  "ring-1": [240, 150],
  "ring-2": [240, 165],
  "ring-3": [240, 160],
  "ring-4": [240, 156],
  "ring-5": [240, 150],
  "shrimp-1": [200, 392],
  "shrimp-2": [200, 317],
  "shrimp-3": [200, 384],
  "shrimp-4": [200, 381],
  "shrimp-5": [200, 351],
  "crispy-1": [260, 212],
  "crispy-2": [260, 222],
  "crispy-3": [260, 208],
  "crispy-4": [260, 141],
  "crispy-5": [260, 154],
  "burger-crown": [480, 180],
  "burger-fish": [480, 121],
  "burger-pickles": [480, 78],
  "burger-tomato": [480, 117],
  "burger-lettuce": [480, 104],
  "burger-heel": [480, 133],
  "tray-parmesan": [520, 355],
  "tray-spicy": [520, 386],
  "tray-ketchup": [520, 356],
  "tray-tartar": [520, 368],
  "tray-mayo": [520, 361],
  "cup-tartar": [240, 243],
  "cup-mayo": [240, 239],
  "cup-spicy": [240, 239],
  "cup-ketchup": [240, 241],
  "cup-chilli": [240, 241],
} as const;

type PhotoName = keyof typeof PHOTOS;

/** Every cut-out, for preloading. */
export const PHOTO_URLS = Object.keys(PHOTOS).map((n) => `/hook/pieces/${n}.webp`);

/**
 * A cut-out, w world units wide. (x, y) is where it rests, as drawn: that
 * point sits `anchor` of the way down the picture.
 */
function Pic({
  name,
  x = 0,
  y = 0,
  w,
  anchor = 0.6,
  flip = false,
  flipY = false,
  sy = 1,
  rot = 0,
}: {
  name: PhotoName;
  x?: number;
  y?: number;
  w: number;
  anchor?: number;
  flip?: boolean;
  flipY?: boolean;
  /** Squash (or stretch) it upright. */
  sy?: number;
  rot?: number;
}) {
  const [pw, ph] = PHOTOS[name];
  const h = ((w * ph) / pw) * sy;
  const t = [
    `translate(${f(x)} ${f(y)})`,
    rot ? `rotate(${f(rot)})` : "",
    flip || flipY ? `scale(${flip ? -1 : 1} ${flipY ? -1 : 1})` : "",
  ]
    .join(" ")
    .trim();
  return (
    <image
      href={`/hook/pieces/${name}.webp`}
      x={f(-w / 2)}
      y={f(-h * anchor)}
      width={f(w)}
      height={f(h)}
      transform={t}
      preserveAspectRatio="none"
    />
  );
}

/** A cut-out resting on the floor at (x, z), raised by e. */
function PicAt({
  x,
  z,
  e = 0,
  ...rest
}: { x: number; z: number; e?: number } & Omit<Parameters<typeof Pic>[0], "x" | "y">) {
  const [px, py] = at(x, z, e);
  return <Pic x={px} y={py} {...rest} />;
}

/** A black dip cup, filled: HOOK's own photo from above, laid back for the camera, on its wall. */
export function Dip({ sauce }: { sauce: SauceId }) {
  const rx = 48;
  const ry = rx * FK;
  const wall = 13 * HK;
  return (
    <g>
      <Shadow rx={rx + 6} rz={rx * 0.86} o={0.65} />
      <path
        d={`M${-rx} ${f(-wall)}L${-rx + 3} 0A${rx - 3} ${f(ry - 2)} 0 0 0 ${rx - 3} 0L${rx} ${f(-wall)}Z`}
        fill="url(#hk-cup-wall)"
      />
      <Pic name={`cup-${sauce}`} w={rx * 2} sy={FK} y={-wall} anchor={0.5} />
    </g>
  );
}

/** HOOK's fries cup, for the counter. */
export function FriesCupArt({ className, ...rest }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  const [w, h] = PHOTOS["fries-cup"];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" overflow="visible" {...rest}>
      <image href="/hook/pieces/fries-cup.webp" width={w} height={h} />
    </svg>
  );
}

/** The order the numbered cut-outs come in, shuffled by the seed so no two portions look the same. */
function order(seed: number, n: number) {
  return Array.from({ length: n }, (_, i) => i + 1).sort((a, b) => rnd(seed + a * 3.1) - rnd(seed + b * 3.1));
}

const named = (prefix: string, ns: number[]) => ns.map((k) => `${prefix}-${k}` as PhotoName);

/**
 * How a portion lies: in a heap, in a line, spread out, in two little
 * piles, or scattered over the fries. The seed picks one, so no two
 * portions are laid out the same.
 */
type Style = "heap" | "row" | "spread" | "split" | "scatter";

type Placed = { x: number; z: number; e: number; yaw: number; flip: boolean; i: number };

/** A kind of piece: its cut-outs, how big one is, and how a portion of them may lie. */
type PieceSpec = {
  names: (seed: number) => PhotoName[];
  /** Picture width (drawing units) and where it rests. */
  w: number;
  anchor: number;
  /** Size along its long side and across it, on the floor. */
  len: number;
  thick: number;
  /** Long side runs down the picture (the prawns), not across it. */
  upright?: boolean;
  /** Which way the long side lies, degrees. */
  turn?: (seed: number) => number;
  /** Long pieces lie head to tail: every other one turned round. */
  flipTurn?: boolean;
  styles: Style[];
};

type SpreadKind = "crispy" | "rings" | "grilled" | "nuggets" | "fingers";

// Sizes are HOOK's real ones in proportion (a crispy shrimp is longer than an onion ring is wide).
const PIECES: Record<SpreadKind, PieceSpec> = {
  // six panko shrimp (the sixth is one of the five turned over)
  crispy: {
    names: (seed) => named("crispy", [...order(seed, 5), order(seed + 9, 5)[0]!]),
    w: 132,
    anchor: 0.6,
    len: 112,
    thick: 92,
    styles: ["heap", "row", "spread", "split", "scatter"],
  },
  rings: {
    names: (seed) => named("ring", order(seed, 5)),
    w: 104,
    anchor: 0.6,
    len: 98,
    thick: 84,
    styles: ["heap", "row", "spread", "scatter"],
  },
  // head-on prawns, lying lengthwise, heads every which way
  grilled: {
    names: (seed) => named("shrimp", order(seed, 5)),
    w: 84,
    anchor: 0.55,
    len: 148,
    thick: 48,
    upright: true,
    turn: (seed) => (rnd(seed * 3.7) > 0.5 ? 80 : -80),
    flipTurn: true,
    styles: ["row", "heap", "spread", "split"],
  },
  nuggets: {
    names: (seed) => named("nugget", order(seed, 6)),
    w: 84,
    anchor: 0.62,
    len: 76,
    thick: 66,
    styles: ["heap", "spread", "row", "split", "scatter"],
  },
  fingers: {
    names: (seed) => named("finger", order(seed, 5)),
    w: 150,
    anchor: 0.58,
    len: 150,
    thick: 46,
    turn: (seed) => (rnd(seed * 4.4) - 0.5) * 30,
    styles: ["row", "heap", "spread", "split"],
  },
};

const isSpread = (k: PieceKind | "dip"): k is SpreadKind => k in PIECES;

/** How far a portion may reach from its middle (drawing units): most of the box's floor. */
const REACH = { x: 146, z: 84 };

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Half a piece's size across (x) and from back to front (z) when its long side lies at `deg`. */
function half(spec: PieceSpec, deg: number) {
  const a = rad(deg - (spec.upright ? 90 : 0));
  const c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  return { hx: 0.5 * (c * spec.len + s * spec.thick), hz: 0.5 * (s * spec.len + c * spec.thick) };
}

/** rx, rz: the floor it takes (pieces may overlap their neighbours a little); reach: how far it really goes. */
type Layout = { pieces: Placed[]; rx: number; rz: number; reach: number };

/**
 * Where each piece of a portion goes (floor units around the portion's
 * middle), and how much floor the portion takes. Long pieces are laid out
 * along their long side, then the lot is turned; everything is kept inside
 * REACH, so a spread-out portion still fits in the box.
 */
function arrange(seed: number, spec: PieceSpec, only?: Style): Layout {
  const n = spec.names(seed).length;
  const style = only ?? spec.styles[Math.floor(rnd(seed * 5.3) * spec.styles.length)]!;
  const turn = spec.turn?.(seed) ?? 0;
  const { len, thick } = spec;
  const r = (k: number) => rnd(seed * 1.37 + k * 7.13);
  const round = len / thick < 1.4;
  // How far a piece's middle may go, in the portion's own frame (u along the pieces, v across).
  const dir = rad(turn - (spec.upright ? 90 : 0));
  const h0 = half(spec, turn);
  const flat = Math.abs(Math.cos(dir)) > 0.7;
  const au = (flat ? REACH.x - h0.hx : REACH.z - h0.hz) * 0.94;
  const av = (flat ? REACH.z - h0.hz : REACH.x - h0.hx) * 0.94;
  const raw: Omit<Placed, "flip" | "i">[] = [];
  const add = (u: number, v: number, e: number, yaw: number) => raw.push({ x: u, z: v, e, yaw });
  if (style === "heap") {
    // a few at the bottom round the middle, the rest on top
    const base = Math.ceil(n * 0.6);
    for (let i = 0; i < n; i++) {
      const top = i >= base;
      const a = r(i) * Math.PI * 2;
      const d = (top ? 0.16 : 0.4 + 0.12 * r(i + 9)) * len;
      add(
        Math.cos(a) * d,
        Math.sin(a) * d * 0.7,
        top ? thick * 0.45 : 0,
        round ? r(i + 3) * 360 : (r(i + 3) - 0.5) * 70,
      );
    }
  } else if (style === "row") {
    if (round) {
      // a line across the box, each one leaning on the one before
      const step = Math.min(len * 0.82, (2 * au) / Math.max(1, n - 1));
      for (let i = 0; i < n; i++)
        add((i - (n - 1) / 2) * step, (i % 2 ? 1 : -1) * len * 0.12, i % 2 ? thick * 0.18 : 0, r(i + 3) * 360);
    } else {
      // side by side
      const step = Math.min(thick * 0.92, (2 * av) / Math.max(1, n - 1));
      for (let i = 0; i < n; i++)
        add((i % 2 ? 1 : -1) * len * 0.07 + (r(i) - 0.5) * 10, (i - (n - 1) / 2) * step, 0, (r(i + 3) - 0.5) * 12);
    }
  } else if (style === "spread") {
    // two rows, a little apart
    const cols = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const c = i % cols,
        row = Math.floor(i / cols);
      if (round) {
        const sx = Math.min(len * 1.05, (2 * au) / Math.max(1, cols - 1));
        add(
          (c - (cols - 1) / 2) * sx + (row ? sx * 0.3 : 0) + (r(i) - 0.5) * len * 0.12,
          (row ? 1 : -1) * Math.min(len * 0.5, av) + (r(i + 1) - 0.5) * len * 0.1,
          0,
          r(i + 3) * 360,
        );
      } else {
        // head to head, side by side
        const sv = Math.min(thick * 1.3, (2 * av) / Math.max(1, cols - 1));
        add((row ? 1 : -1) * len * 0.52, (c - (cols - 1) / 2) * sv + (row ? sv * 0.4 : 0), 0, (r(i + 3) - 0.5) * 24);
      }
    }
  } else if (style === "split") {
    // two little piles
    const left = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const g = i < left ? -1 : 1;
      const j = i < left ? i : i - left;
      if (round) {
        const a = r(i) * Math.PI * 2;
        const d = j === 0 ? 0 : 0.34 * len;
        add(
          g * Math.min(len * 0.95, au - len * 0.2) + Math.cos(a) * d,
          Math.sin(a) * d * 0.7,
          j ? thick * 0.2 : 0,
          r(i + 3) * 360,
        );
      } else {
        // two stacks, end to end
        add(g * len * 0.54, (j - (left - 1) / 2) * thick * 0.8 + g * thick * 0.25, 0, (r(i + 3) - 0.5) * 20);
      }
    }
  } else {
    // scattered over the fries, as far apart as there's room for
    let d = len * 1.05;
    for (let i = 0, tries = 0; i < n && tries < 2000; tries++) {
      if (tries % 60 === 59) d *= 0.92;
      const u = (r(tries * 2 + 50) * 2 - 1) * au;
      const v = (r(tries * 2 + 51) * 2 - 1) * av;
      if (raw.some((o) => Math.hypot(o.x - u, (o.z - v) * 1.2) < d)) continue;
      add(u, v, 0, round ? r(tries + 3) * 360 : (r(tries + 3) - 0.5) * 60);
      i++;
    }
  }
  // Turn the lot so the pieces lie the right way, then keep it in REACH.
  const t = flat ? (Math.cos(dir) > 0 ? 0 : Math.PI) : Math.sin(dir) > 0 ? Math.PI / 2 : -Math.PI / 2;
  const turned = raw.map((p, i) => {
    const x = p.x * Math.cos(t) - p.z * Math.sin(t);
    const z = p.x * Math.sin(t) + p.z * Math.cos(t);
    return { ...p, x, z, yaw: p.yaw + turn, flip: r(i + 40) > 0.5, i };
  });
  const box = (ps: Placed[]) => {
    let x0 = Infinity,
      x1 = -Infinity,
      z0 = Infinity,
      z1 = -Infinity;
    for (const p of ps) {
      const { hx, hz } = half(spec, p.yaw);
      x0 = Math.min(x0, p.x - hx);
      x1 = Math.max(x1, p.x + hx);
      z0 = Math.min(z0, p.z - hz);
      z1 = Math.max(z1, p.z + hz);
    }
    return { x0, x1, z0, z1 };
  };
  let b = box(turned);
  const cx = (b.x0 + b.x1) / 2,
    cz = (b.z0 + b.z1) / 2;
  const sx = Math.min(1, (REACH.x - h0.hx) / Math.max(1, (b.x1 - b.x0) / 2 - h0.hx));
  const sz = Math.min(1, (REACH.z - h0.hz) / Math.max(1, (b.z1 - b.z0) / 2 - h0.hz));
  const pieces = turned
    .map((p) => ({ ...p, x: (p.x - cx) * sx, z: (p.z - cz) * sz }))
    .sort((a, c) => a.z + a.e * 0.5 - (c.z + c.e * 0.5));
  b = box(pieces);
  return {
    pieces,
    rx: Math.max(-b.x0, b.x1) * 0.92,
    rz: Math.max(-b.z0, b.z1) * 0.85,
    reach: Math.max(-b.x0, b.x1),
  };
}

const layouts = new Map<string, Layout>();
function layoutOf(kind: SpreadKind, seed: number, only?: Style) {
  const key = `${kind}:${seed}:${only ?? ""}`;
  let l = layouts.get(key);
  if (!l) {
    l = arrange(seed, PIECES[kind], only);
    if (layouts.size > 400) layouts.clear();
    layouts.set(key, l);
  }
  return l;
}

/** The pieces of a portion, each in its own group so it can fly in on its own. */
function Pieces({ kind, seed, heap }: { kind: SpreadKind; seed: number; heap?: boolean }) {
  const spec = PIECES[kind];
  const names = spec.names(seed);
  const turn = spec.turn?.(seed) ?? 0;
  const { pieces, rx, rz } = layoutOf(kind, seed, heap ? "heap" : undefined);
  return (
    <>
      <Shadow rx={rx * 0.95} rz={rz} o={0.5} />
      {pieces.map((p) => (
        <g key={p.i} data-piece="">
          <PicAt
            name={names[p.i]!}
            x={p.x}
            z={p.z}
            e={p.e}
            w={spec.w}
            flip={p.flip}
            rot={spec.flipTurn && p.i % 2 ? p.yaw + 180 - 2 * turn : p.yaw}
            anchor={spec.anchor}
          />
        </g>
      ))}
    </>
  );
}

export const PIECE_COUNT: Partial<Record<PieceKind, number>> = {
  nuggets: 6,
  crispy: 6,
  rings: 5,
  grilled: 5,
  fingers: 5,
};

/** A loaded fries tray from HOOK, photographed from above: laid back for the camera, on its own paper wall. */
function Tray({ id, seed }: { id: TrayId; seed: number }) {
  const name = `tray-${id.replace("-box", "")}` as PhotoName;
  const [pw, ph] = PHOTOS[name];
  const w = RAW_FOOTPRINT[id].rx * 2;
  const h = ((w * ph) / pw) * FK;
  const wall = RAW_FOOTPRINT[id].h * HK;
  const top = h / 2 - wall - 12;
  const bot = h / 2 - 1;
  const a = w / 2 - 9,
    b = w / 2 - 17;
  return (
    <g transform={`rotate(${f((rnd(seed * 2.3) - 0.5) * 4)})`}>
      <Shadow rx={w / 2 + 6} rz={h / FK / 2 + 4} o={0.6} />
      <path
        d={`M${f(-a)} ${f(top)}L${f(a)} ${f(top)}L${f(b)} ${f(bot - 9)}Q${f(b - 1)} ${f(bot)} ${f(b - 12)} ${f(bot)}L${f(-b + 12)} ${f(bot)}Q${f(-b + 1)} ${f(bot)} ${f(-b)} ${f(bot - 9)}Z`}
        fill="url(#hk-tray-wall)"
      />
      <Pic name={name} w={w} sy={FK} y={-wall} anchor={0.5} />
    </g>
  );
}

function Portion({ kind, seed, heap }: { kind: PieceKind; seed: number; heap?: boolean }) {
  const flip = rnd(seed * 3.7) > 0.5;
  if (isTray(kind)) return <Tray id={kind} seed={seed} />;
  const fp = RAW_FOOTPRINT[kind];
  const shadow = <Shadow rx={fp.rx * 0.95} rz={fp.rz} o={0.5} />;
  // Sizes are HOOK's real ones in proportion (a crispy shrimp is longer than an onion ring is wide).
  switch (kind) {
    case "fries":
      return (
        <g>
          <Shadow rx={fp.rx * 1.02} rz={fp.rz} o={0.6} />
          <Pic name="fries" w={224} flip={flip} rot={(rnd(seed * 2.1) - 0.5) * 10} anchor={0.62} />
        </g>
      );
    case "lemon":
      return (
        <g>
          {shadow}
          <Pic name="lemon" w={100} flip={flip} rot={(rnd(seed * 2.1) - 0.5) * 40} anchor={0.6} />
        </g>
      );
    case "fillet":
      return (
        <g>
          {shadow}
          <Pic
            name={rnd(seed * 1.9) > 0.5 ? "fillet-2" : "fillet-1"}
            w={285}
            flip={flip}
            rot={(rnd(seed * 2.1) - 0.5) * 16}
            anchor={0.56}
          />
        </g>
      );
    default:
      return <Pieces kind={kind} seed={seed} heap={heap} />;
  }
}

/**
 * How big each portion is on the floor (world units: half width, half depth,
 * height), for packing; and the drawing's box around its floor point.
 */
/** World units per drawing unit: the portions fill the box the way HOOK packs it. */
export const FOOD_SCALE = 1.6;

const RAW_FOOTPRINT: Record<PieceKind | "dip", { rx: number; rz: number; h: number }> = {
  fries: { rx: 108, rz: 62, h: 40 },
  rings: { rx: 118, rz: 70, h: 22 },
  lemon: { rx: 48, rz: 30, h: 26 },
  fillet: { rx: 138, rz: 50, h: 24 },
  fingers: { rx: 115, rz: 72, h: 18 },
  nuggets: { rx: 105, rz: 66, h: 22 },
  crispy: { rx: 120, rz: 76, h: 20 },
  grilled: { rx: 118, rz: 76, h: 22 },
  "parmesan-box": { rx: 101, rz: 80, h: 16 },
  "spicy-box": { rx: 101, rz: 80, h: 16 },
  "ketchup-box": { rx: 101, rz: 80, h: 16 },
  "tartar-box": { rx: 101, rz: 80, h: 16 },
  "mayo-box": { rx: 101, rz: 80, h: 16 },
  dip: { rx: 50, rz: 42, h: 30 },
};

export const FOOTPRINT = Object.fromEntries(
  Object.entries(RAW_FOOTPRINT).map(([k, v]) => [
    k,
    { rx: v.rx * FOOD_SCALE, rz: v.rz * FOOD_SCALE, h: v.h * FOOD_SCALE },
  ]),
) as typeof RAW_FOOTPRINT;

/** How much floor this portion takes (world units): a spread-out portion takes more than a heap. */
export function footprintOf(kind: PieceKind | "dip", seed: number) {
  if (!isSpread(kind)) return { ...FOOTPRINT[kind], reach: FOOTPRINT[kind].rx * 0.92 };
  const l = layoutOf(kind, seed);
  return { rx: l.rx * FOOD_SCALE, rz: l.rz * FOOD_SCALE, h: FOOTPRINT[kind].h, reach: l.reach * FOOD_SCALE * 0.96 };
}

export type ArtBox = { x: number; y: number; w: number; h: number };

/** The drawing's box for a portion, in world units around its floor point. */
export function pieceBox(kind: PieceKind | "dip", heap = false): ArtBox {
  // A portion in the box may spread to its REACH; on the shelf it lies in a heap.
  const fp = isSpread(kind) && !heap ? { ...RAW_FOOTPRINT[kind], rx: REACH.x, rz: REACH.z } : RAW_FOOTPRINT[kind];
  const mx = 24;
  const top = fp.rz * FK + (fp.h + 22) * HK + 14;
  const k = FOOD_SCALE;
  return { x: (-fp.rx - mx) * k, y: -top * k, w: 2 * (fp.rx + mx) * k, h: (top + fp.rz * FK + 16) * k };
}

/** One portion (or a dip cup) as its own SVG. */
export function PieceArt({
  kind,
  seed,
  sauce,
  heap = false,
  className,
  ...rest
}: {
  kind: PieceKind | "dip";
  seed: number;
  sauce?: SauceId;
  /** Lie in a heap (the shelf), not however the seed says. */
  heap?: boolean;
  className?: string;
} & React.SVGProps<SVGSVGElement>) {
  const b = pieceBox(kind, heap);
  return (
    <svg
      viewBox={`${f(b.x)} ${f(b.y)} ${f(b.w)} ${f(b.h)}`}
      className={className}
      aria-hidden="true"
      overflow="visible"
      {...rest}
    >
      <g transform={`scale(${FOOD_SCALE})`}>
        {kind === "dip" ? <Dip sauce={sauce ?? "tartar"} /> : <Portion kind={kind} seed={seed} heap={heap} />}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* The burger, layer by layer                                           */
/* ------------------------------------------------------------------ */

/**
 * Every layer shares one coordinate system: (0, 0) is the middle of the
 * surface it rests on, y grows down. The layers are HOOK's own burger
 * taken apart in one photo, seen nearly from the side, so a round thing is
 * an ellipse squashed by K. A layer adds HEIGHT[kind] to the stack; the next
 * one sits that much higher. Drawn big and shown at BURGER_SCALE in the box.
 */
const K = 0.24;

export const LAYER_BOX = { x: -150, y: -150, w: 300, h: 220 } as const;
export const LAYER_VIEWBOX = `${LAYER_BOX.x} ${LAYER_BOX.y} ${LAYER_BOX.w} ${LAYER_BOX.h}`;
/** Just the layer, for the counter. */
const TIGHT_VIEWBOX = "-150 -82 300 116";

/** World units per drawing unit of a burger layer. */
export const BURGER_SCALE = 1.2;

export const HEIGHT: Record<LayerKind | "crown" | "sauce", number> = {
  bun: 40,
  fish: 24,
  cheese: 6,
  lettuce: 10,
  tomato: 12,
  pickles: 7,
  sauce: 2,
  crown: 0,
};

/** How tall the top bun stands over the stack. */
export const CROWN_TOP = 78;

/**
 * Each photo layer: how wide it's drawn (all from one photo, so in
 * proportion) and how far down the picture it rests on what's under it.
 */
const LAYER_PHOTO: Record<Exclude<LayerKind, "cheese"> | "crown", { name: PhotoName; w: number; anchor: number }> = {
  bun: { name: "burger-heel", w: 228, anchor: 0.86 },
  lettuce: { name: "burger-lettuce", w: 262, anchor: 0.6 },
  tomato: { name: "burger-tomato", w: 206, anchor: 0.64 },
  fish: { name: "burger-fish", w: 276, anchor: 0.66 },
  pickles: { name: "burger-pickles", w: 190, anchor: 0.62 },
  crown: { name: "burger-crown", w: 232, anchor: 0.9 },
};

/** Melted cheese slice with drips over the edges. */
const CY = -HEIGHT.cheese;
const CB = 112 * K;
const CHEESE = (() => {
  const y = CY;
  const a = 112,
    b = CB;
  return (
    `M0 ${f(y - b)}` +
    `C40 ${f(y - b * 0.8)} 86 ${f(y - b * 0.27)} ${a} ${f(y - 2)}` +
    `C${a + 5} ${f(y + 2)} ${a + 4} ${f(y + 20)} ${a - 3} ${f(y + 24)}` +
    `C${a - 9} ${f(y + 27)} ${a - 13} ${f(y + 16)} ${a - 18} ${f(y + 11)}` +
    `C64 ${f(y + b * 0.8)} 36 ${f(y + b * 0.95)} 14 ${f(y + b + 2)}` +
    `C11 ${f(y + b + 14)} 9 ${f(y + b + 27)} 1 ${f(y + b + 28)}` +
    `C-7 ${f(y + b + 28)} -8 ${f(y + b + 15)} -10 ${f(y + b + 5)}` +
    `C-38 ${f(y + b * 0.95)} -70 ${f(y + b * 0.8)} ${-a + 14} ${f(y + 12)}` +
    `C${-a + 9} ${f(y + 22)} ${-a + 1} ${f(y + 23)} ${-a - 2} ${f(y + 16)}` +
    `C${-a - 4} ${f(y + 8)} ${-a - 3} ${f(y + 1)} ${-a} ${f(y - 2)}` +
    `C-86 ${f(y - b * 0.27)} -40 ${f(y - b * 0.8)} 0 ${f(y - b)}Z`
  );
})();

function LayerShapes({ kind }: { kind: LayerKind | "crown" }) {
  if (kind === "cheese") {
    return (
      <g>
        <path d={CHEESE} fill="#d98a0f" transform="translate(0 3)" />
        <path d={CHEESE} fill="url(#hk-cheese)" />
        <path
          d={`M-86 ${f(CY - CB * 0.29)}C-56 ${f(CY - CB * 0.65)} -28 ${f(CY - CB * 0.85)} 0 ${f(CY - CB * 0.96)}`}
          fill="none"
          stroke="#fff6cf"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>
    );
  }
  const l = LAYER_PHOTO[kind];
  return (
    <g>
      {kind === "bun" && <ellipse cx="0" cy="4" rx="124" ry="44" fill="url(#hk-shadow)" opacity="0.6" />}
      <Pic name={l.name} w={l.w} anchor={l.anchor} />
    </g>
  );
}

/** One burger layer as its own SVG sprite. */
export function LayerArt({
  kind,
  tight = false,
  className,
  ...rest
}: { kind: LayerKind | "crown"; tight?: boolean; className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox={tight ? TIGHT_VIEWBOX : LAYER_VIEWBOX}
      className={className}
      aria-hidden="true"
      overflow="visible"
      {...rest}
    >
      <LayerShapes kind={kind} />
    </svg>
  );
}

/** The zigzag of sauce across the top of the stack, in layer coordinates. */
function zigzagPoints(seed: number): P[] {
  const pts: P[] = [];
  const rx = 92,
    ry = 92 * K;
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const x = -80 + (160 * i) / n + Math.sin(seed + i) * 4;
    const edge = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    const y = (i % 2 === 0 ? -1 : 1) * edge * 0.8 + Math.sin(seed * 2 + i) * 2 - 2;
    pts.push([x, y]);
  }
  return pts;
}

/** Sauce squeezed on the burger in a zigzag; the line draws itself in when it appears. */
export function SauceArt({
  sauce,
  seed,
  className,
  ...rest
}: { sauce: SauceId; seed: number; className?: string } & React.SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pts = zigzagPoints(seed);
  const d = smoothOpen(pts);
  const c = SAUCE_COLORS[sauce];
  const drips = pts.filter((p, i) => i % 2 === 1 && i > 1 && i < pts.length - 2 && (i + seed) % 3 !== 0).slice(0, 2);
  const flecks = sauce === "tartar" ? "#5f8f3a" : sauce === "chilli" ? "#7a1206" : null;
  return (
    <svg viewBox={LAYER_VIEWBOX} className={className} aria-hidden="true" overflow="visible" {...rest}>
      <defs>
        <mask
          id={`m${uid}`}
          maskUnits="userSpaceOnUse"
          x={LAYER_BOX.x}
          y={LAYER_BOX.y}
          width={LAYER_BOX.w}
          height={LAYER_BOX.h}
        >
          <path
            d={d}
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeWidth="40"
            strokeLinecap="round"
            className="hk-sauce-mask"
          />
        </mask>
      </defs>
      <g mask={`url(#m${uid})`}>
        <path
          d={d}
          fill="none"
          stroke={c.dark}
          strokeWidth="7.5"
          strokeLinecap="round"
          opacity="0.4"
          transform="translate(0 2.6)"
        />
        <path d={d} fill="none" stroke={c.sauce} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        {drips.map(([x, y], i) => (
          <path
            key={i}
            d={`M${f(x - 4.2)} ${f(y)}C${f(x - 4.2)} ${f(y + 8)} ${f(x - 3.4)} ${f(y + 13 + i * 3)} ${f(x)} ${f(y + 14 + i * 3)}C${f(x + 3.4)} ${f(y + 13 + i * 3)} ${f(x + 4.2)} ${f(y + 8)} ${f(x + 4.2)} ${f(y)}Z`}
            fill={c.sauce}
          />
        ))}
        {flecks && (
          <path
            d={d}
            fill="none"
            stroke={flecks}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="0.1 7"
            opacity="0.8"
          />
        )}
        <path
          d={d}
          fill="none"
          stroke={c.light}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.65"
          transform="translate(-0.8 -2)"
        />
      </g>
    </svg>
  );
}

/** A whole bun (top and bottom) for the counter. */
export function BunArt({ className, ...rest }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-150 -100 300 140" className={className} aria-hidden="true" overflow="visible" {...rest}>
      <g transform="translate(-30 26) scale(0.8)">
        <LayerShapes kind="bun" />
      </g>
      <g transform="translate(34 -4) scale(0.8)">
        <LayerShapes kind="crown" />
      </g>
    </svg>
  );
}
