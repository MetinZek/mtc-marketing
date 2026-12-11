import { useId } from "react";
import type { LayerKind, PieceKind, SauceId } from "../../_data/menu";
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

/** A closed smooth path through points (Catmull-Rom turned into cubic Béziers). */
function smoothClosed(pts: P[]) {
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n]!;
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1),
      p1 = at(i),
      p2 = at(i + 1),
      p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0]!)} ${f(c1[1]!)} ${f(c2[0]!)} ${f(c2[1]!)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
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

/** A soft shadow on the floor under a thing. */
function Shadow({ rx, rz, x = 0, z = 0, o = 0.5 }: { rx: number; rz: number; x?: number; z?: number; o?: number }) {
  return <ellipse cx={f(x)} cy={f(z * FK + 3)} rx={f(rx)} ry={f(rz * FK)} fill="url(#hk-shadow)" opacity={o} />;
}

/* ------------------------------------------------------------------ */
/* The food itself: HOOK's own photos, every piece cut out on its own   */
/* ------------------------------------------------------------------ */

/** The cut-outs in /hook/pieces and their pixel sizes (for the aspect ratio). */
const PHOTOS = {
  fillet: [520, 299],
  fries: [560, 205],
  lemon: [240, 242],
  "nugget-1": [180, 127],
  "nugget-2": [180, 169],
  "finger-1": [150, 265],
  "finger-2": [150, 253],
  rings: [520, 170],
  crispy: [520, 248],
  grilled: [520, 221],
  crown: [489, 276],
  lettuce: [510, 162],
  "dip-tartar": [200, 149],
  "dip-mayo": [200, 149],
  "dip-spicy": [200, 149],
  "dip-ketchup": [200, 149],
  "dip-chilli": [200, 149],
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

const DIP_PHOTO: Record<SauceId, PhotoName> = {
  tartar: "dip-tartar",
  mayo: "dip-mayo",
  spicy: "dip-spicy",
  ketchup: "dip-ketchup",
  chilli: "dip-chilli",
};

/** A little black dip cup, filled. */
export function Dip({ sauce }: { sauce: SauceId }) {
  return (
    <g>
      <Shadow rx={38} rz={30} o={0.6} />
      <Pic name={DIP_PHOTO[sauce]} w={78} anchor={0.74} />
    </g>
  );
}

type Placed = { x: number; z: number; yaw: number; e: number; seed: number };

/** A handful laid out loosely: slots jittered by the seed, back to front. */
function cluster(seed: number, slots: [number, number][], jitter = 1) {
  return slots
    .map(
      ([x, z], i): Placed => ({
        x: x + (rnd(seed + i * 1.3) - 0.5) * 8 * jitter,
        z: z + (rnd(seed + i * 2.9) - 0.5) * 6 * jitter,
        yaw: (rnd(seed + i * 4.1) - 0.5) * 10 * jitter,
        e: 0,
        seed: seed + i * 17,
      }),
    )
    .sort((a, b) => a.z - b.z);
}

function Portion({ kind, seed }: { kind: PieceKind; seed: number }) {
  const flip = rnd(seed * 3.7) > 0.5;
  switch (kind) {
    case "fries":
      // handfuls heaped back to front make the mound
      return (
        <g>
          <Shadow rx={104} rz={70} o={0.6} />
          <PicAt name="fries" x={-10} z={-40} w={196} flip={!flip} rot={-2} anchor={0.6} />
          <PicAt name="fries" x={12} z={-18} e={12} w={206} flip={flip} rot={3} anchor={0.6} />
          <PicAt name="fries" x={-8} z={6} e={16} w={210} flip={!flip} rot={-4} anchor={0.6} />
          <PicAt name="fries" x={6} z={30} e={6} w={200} flip={flip} rot={2} anchor={0.6} />
        </g>
      );
    case "rings":
      return (
        <g>
          <Shadow rx={94} rz={44} o={0.5} />
          <Pic name="rings" w={194} flip={flip} anchor={0.56} />
        </g>
      );
    case "lemon":
      return (
        <g>
          <Shadow rx={42} rz={24} o={0.5} />
          <Pic name="lemon" w={90} flip={flip} anchor={0.6} />
        </g>
      );
    case "fillet":
      return (
        <g>
          <Shadow rx={104} rz={46} o={0.55} />
          <Pic name="fillet" w={226} flip={flip} anchor={0.56} />
        </g>
      );
    case "grilled":
      return (
        <g>
          <Shadow rx={94} rz={54} o={0.5} />
          <Pic name="grilled" w={212} flip={flip} anchor={0.55} />
        </g>
      );
    case "crispy":
      return (
        <g>
          <Shadow rx={90} rz={56} o={0.5} />
          <Pic name="crispy" w={206} flip={flip} anchor={0.55} />
        </g>
      );
    case "nuggets":
      return (
        <g>
          <Shadow rx={90} rz={56} o={0.5} />
          {cluster(seed, [
            [-56, -22],
            [0, -26],
            [56, -20],
            [-54, 22],
            [2, 20],
            [58, 24],
          ]).map((s, i) => (
            <PicAt
              key={i}
              name={i % 2 ? "nugget-2" : "nugget-1"}
              x={s.x}
              z={s.z}
              w={i % 2 ? 62 : 70}
              flip={rnd(s.seed) > 0.5}
              rot={s.yaw * 0.6}
              anchor={0.62}
            />
          ))}
        </g>
      );
    case "fingers":
      // five fingers side by side, leaning together like on HOOK's plate
      return (
        <g>
          <Shadow rx={82} rz={56} o={0.55} />
          {cluster(
            seed,
            [
              [-52, -4],
              [-26, 4],
              [0, -2],
              [26, 6],
              [52, 0],
            ],
            0.6,
          ).map((s, i) => (
            <PicAt
              key={i}
              name={i % 2 ? "finger-2" : "finger-1"}
              x={s.x}
              z={s.z}
              w={i % 2 ? 50 : 52}
              flip={flip}
              rot={s.yaw * 0.8 + (i - 2) * 3}
              anchor={0.55}
            />
          ))}
        </g>
      );
  }
}

/**
 * How big each portion is on the floor (world units: half width, half depth,
 * height), for packing; and the drawing's box around its floor point.
 */
/** The portions are drawn at this size in the box, so they fill it the way HOOK packs it. */
export const FOOD_SCALE = 1.36;

const RAW_FOOTPRINT: Record<PieceKind | "dip", { rx: number; rz: number; h: number }> = {
  fries: { rx: 96, rz: 66, h: 44 },
  rings: { rx: 90, rz: 46, h: 24 },
  lemon: { rx: 44, rz: 26, h: 24 },
  fillet: { rx: 100, rz: 46, h: 22 },
  fingers: { rx: 76, rz: 60, h: 16 },
  nuggets: { rx: 88, rz: 54, h: 20 },
  crispy: { rx: 86, rz: 56, h: 18 },
  grilled: { rx: 92, rz: 52, h: 20 },
  dip: { rx: 34, rz: 34, h: 30 },
};

export const FOOTPRINT = Object.fromEntries(
  Object.entries(RAW_FOOTPRINT).map(([k, v]) => [
    k,
    { rx: v.rx * FOOD_SCALE, rz: v.rz * FOOD_SCALE, h: v.h * FOOD_SCALE },
  ]),
) as typeof RAW_FOOTPRINT;

export type ArtBox = { x: number; y: number; w: number; h: number };

/** The drawing's box for a portion, in world units around its floor point. */
export function pieceBox(kind: PieceKind | "dip"): ArtBox {
  const fp = RAW_FOOTPRINT[kind];
  const mx = kind === "grilled" ? 30 : 16;
  const top = fp.rz * FK + (fp.h + 22) * HK + 14;
  const k = FOOD_SCALE;
  return { x: (-fp.rx - mx) * k, y: -top * k, w: 2 * (fp.rx + mx) * k, h: (top + fp.rz * FK + 16) * k };
}

/** One portion (or a dip cup) as its own SVG. */
export function PieceArt({
  kind,
  seed,
  sauce,
  className,
  ...rest
}: {
  kind: PieceKind | "dip";
  seed: number;
  sauce?: SauceId;
  className?: string;
} & React.SVGProps<SVGSVGElement>) {
  const b = pieceBox(kind);
  return (
    <svg
      viewBox={`${f(b.x)} ${f(b.y)} ${f(b.w)} ${f(b.h)}`}
      className={className}
      aria-hidden="true"
      overflow="visible"
      {...rest}
    >
      <g transform={`scale(${FOOD_SCALE})`}>
        {kind === "dip" ? <Dip sauce={sauce ?? "tartar"} /> : <Portion kind={kind} seed={seed} />}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* The burger, layer by layer                                           */
/* ------------------------------------------------------------------ */

/**
 * Every layer shares one coordinate system: (0, 0) is the middle of the
 * surface it rests on, y grows down, round things are ellipses squashed by
 * K. A layer adds HEIGHT[kind] to the stack; the next one sits that much
 * higher. Drawn big and shown at BURGER_SCALE in the box.
 */
const K = 0.5;

export const LAYER_BOX = { x: -150, y: -150, w: 300, h: 220 } as const;
export const LAYER_VIEWBOX = `${LAYER_BOX.x} ${LAYER_BOX.y} ${LAYER_BOX.w} ${LAYER_BOX.h}`;

/** World units per drawing unit of a burger layer. */
export const BURGER_SCALE = 0.84;

export const HEIGHT: Record<LayerKind | "crown" | "sauce", number> = {
  bun: 40,
  fish: 36,
  cheese: 9,
  lettuce: 15,
  tomato: 17,
  pickles: 11,
  sauce: 3,
  crown: 0,
};

/** Side band of a "puck" (bun, patty, slice): from the top outline's front half down to the bottom's. */
function band(rxTop: number, ryTop: number, yTop: number, rxBot: number, ryBot: number, yBot: number) {
  return (
    `M${-rxTop} ${yTop}` +
    `C${-rxTop} ${f(yTop + (yBot - yTop) * 0.55)} ${f(-rxBot - (rxTop - rxBot) * 0.3)} ${yBot} ${-rxBot} ${yBot}` +
    `A${rxBot} ${f(ryBot)} 0 0 0 ${rxBot} ${yBot}` +
    `C${f(rxBot + (rxTop - rxBot) * 0.3)} ${yBot} ${rxTop} ${f(yTop + (yBot - yTop) * 0.55)} ${rxTop} ${yTop}` +
    `A${rxTop} ${f(ryTop)} 0 0 1 ${-rxTop} ${yTop}Z`
  );
}

function lettuceOutline(rx: number, ry: number, y: number, seed: number, droop: number) {
  const pts: P[] = [];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const rr =
      1 + 0.06 * Math.sin(9 * t + seed) + 0.035 * Math.sin(17 * t + seed * 1.7) + 0.02 * Math.sin(31 * t + seed * 0.4);
    const s = Math.sin(t);
    const hang = s > 0 ? droop * s * (1 + 0.5 * Math.sin(13 * t + seed)) : 0;
    pts.push([rx * rr * Math.cos(t), y + ry * rr * s + hang]);
  }
  return smoothClosed(pts);
}

const LETTUCE_UNDER = lettuceOutline(130, 130 * K, -2, 0.7, 12);
const LETTUCE_TOP = lettuceOutline(127, 127 * K, -HEIGHT.lettuce, 0.7, 4);
const LETTUCE_VEINS: [string, number][] = (() => {
  const L = -HEIGHT.lettuce;
  return [
    [`M-6 ${L + 2}C-30 ${L + 14} -62 ${L + 22} -98 ${L + 22}`, 2.4],
    [`M4 ${L + 2}C30 ${L + 15} 62 ${L + 24} 100 ${L + 20}`, 2.4],
    [`M-40 ${L + 13}C-46 ${L + 25} -50 ${L + 34} -48 ${L + 42}`, 1.4],
    [`M44 ${L + 14}C50 ${L + 27} 52 ${L + 34} 50 ${L + 43}`, 1.4],
    [`M-70 ${L + 19}C-80 ${L + 6} -88 ${L - 9} -90 ${L - 18}`, 1.2],
  ];
})();

/** Melted cheese slice with drips over the front corners. */
const CY = -HEIGHT.cheese;
const CB = 126 * K;
const CHEESE = (() => {
  const y = CY;
  const a = 126,
    b = CB;
  return (
    `M0 ${f(y - b)}` +
    `C40 ${f(y - b * 0.8)} 96 ${f(y - b * 0.27)} ${a} ${f(y - 3)}` +
    `C${a + 5} ${f(y + 2)} ${a + 4} ${f(y + 24)} ${a - 3} ${f(y + 29)}` +
    `C${a - 9} ${f(y + 32)} ${a - 13} ${f(y + 20)} ${a - 18} ${f(y + 14)}` +
    `C72 ${f(y + b * 0.5)} 40 ${f(y + b * 0.77)} 14 ${f(y + b + 2)}` +
    `C11 ${f(y + b + 16)} 9 ${f(y + b + 32)} 1 ${f(y + b + 33)}` +
    `C-7 ${f(y + b + 33)} -8 ${f(y + b + 18)} -10 ${f(y + b + 6)}` +
    `C-38 ${f(y + b * 0.77)} -78 ${f(y + b * 0.5)} ${-a + 14} ${f(y + 15)}` +
    `C${-a + 9} ${f(y + 26)} ${-a + 1} ${f(y + 27)} ${-a - 2} ${f(y + 19)}` +
    `C${-a - 4} ${f(y + 9)} ${-a - 3} ${f(y + 1)} ${-a} ${f(y - 3)}` +
    `C-96 ${f(y - b * 0.27)} -40 ${f(y - b * 0.8)} 0 ${f(y - b)}Z`
  );
})();

function TomatoSlice({ x = 0, y = 0, rot = 0 }: { x?: number; y?: number; rot?: number }) {
  const rx = 54,
    ry = 54 * K,
    th = 11;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={band(rx, ry, -th, rx - 1, ry - 0.5, 0)} fill="url(#hk-tomato-side)" />
      <ellipse cx="0" cy={-th} rx={rx} ry={f(ry)} fill="url(#hk-tomato-top)" />
      <ellipse
        cx="0"
        cy={-th}
        rx={rx - 7}
        ry={f(ry - 3.5)}
        fill="none"
        stroke="#ff9b7d"
        strokeWidth="3"
        opacity="0.3"
      />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => (
          <g key={`${sx}${sy}`} transform={`translate(${sx * 21} ${-th + sy * 8})`}>
            <ellipse rx="13" ry="6" fill="#f0826a" opacity="0.6" />
            <ellipse cx={-3.4} cy={-0.4} rx="2.2" ry="1.3" fill="#f6d79a" opacity="0.7" />
            <ellipse cx={3.2} cy={0.6} rx="2" ry="1.2" fill="#f6d79a" opacity="0.7" />
          </g>
        )),
      )}
      <ellipse cx="0" cy={-th} rx="8" ry="4" fill="#ff9a80" />
    </g>
  );
}

function PickleSlice({ x = 0, y = 0, rot = 0 }: { x?: number; y?: number; rot?: number }) {
  const rx = 31,
    ry = 31 * K,
    th = 6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={band(rx, ry, -th, rx, ry, 0)} fill="#557a1b" />
      <ellipse
        cx="0"
        cy={-th}
        rx={rx}
        ry={f(ry)}
        fill="url(#hk-pickle)"
        stroke="#4e7419"
        strokeWidth="2.4"
        strokeDasharray="2.6 2"
      />
      <ellipse
        cx="0"
        cy={-th}
        rx={rx - 9}
        ry={f(ry - 4.5)}
        fill="none"
        stroke="#f0f4c2"
        strokeWidth="1.4"
        opacity="0.7"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <ellipse
            key={i}
            cx={f(Math.cos(a) * 13)}
            cy={f(-th + Math.sin(a) * 6)}
            rx="2.1"
            ry="1.2"
            fill="#fbfbe0"
            opacity="0.85"
          />
        );
      })}
    </g>
  );
}

/** The top bun: HOOK's own brioche, from the photo. */
function Crown() {
  return <Pic name="crown" w={246} y={22} anchor={1} />;
}

/** The bottom bun: a toasted cut face over the brioche's own crust, taken from the photo. */
function BunHeel() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rxT = 113,
    ryT = 113 * K,
    yT = -HEIGHT.bun;
  const side = band(rxT, ryT, yT, 104, 104 * K, 0);
  return (
    <g>
      <defs>
        <clipPath id={`h${uid}`}>
          <path d={side} />
        </clipPath>
      </defs>
      <ellipse cx="0" cy="6" rx="128" ry={f(128 * K)} fill="url(#hk-shadow)" opacity="0.6" />
      <path d={side} fill="url(#hk-bun-side)" />
      <g clipPath={`url(#h${uid})`}>
        <Pic name="crown" w={250} y={60} sy={0.9} anchor={1} />
      </g>
      <path d={side} fill="url(#hk-bun-side-shine)" opacity="0.5" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={f(ryT)} fill="url(#hk-bun-cut)" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={f(ryT)} fill="#000" filter="url(#hk-grain-photo)" opacity="0.5" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={f(ryT)} fill="none" stroke="#b9772f" strokeWidth="3" opacity="0.8" />
    </g>
  );
}

function LayerShapes({ kind }: { kind: LayerKind | "crown" }) {
  switch (kind) {
    case "bun":
      return <BunHeel />;
    case "fish":
      // the battered fillet, sticking out past the bun the way HOOK makes it
      return <Pic name="fillet" w={268} y={-HEIGHT.fish * 0.5} rot={-17} anchor={0.5} />;
    case "cheese":
      return (
        <g>
          <path d={CHEESE} fill="#d98a0f" transform="translate(0 4)" />
          <path d={CHEESE} fill="url(#hk-cheese)" />
          <path
            d={`M-96 ${f(CY - CB * 0.29)}C-60 ${f(CY - CB * 0.65)} -30 ${f(CY - CB * 0.85)} 0 ${f(CY - CB * 0.96)}`}
            fill="none"
            stroke="#fff6cf"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>
      );
    case "lettuce":
      return (
        <g>
          <path d={LETTUCE_UNDER} fill="url(#hk-lettuce-under)" />
          <path d={LETTUCE_TOP} fill="url(#hk-lettuce)" />
          <path d={LETTUCE_TOP} fill="#000" filter="url(#hk-grain-photo)" opacity="0.45" />
          <Pic name="lettuce" w={270} y={30} anchor={0.5} />
          <g fill="none" stroke="#e4f7b4" strokeLinecap="round" opacity="0.55">
            {LETTUCE_VEINS.map(([d, w], i) => (
              <path key={i} d={d} strokeWidth={w} />
            ))}
          </g>
        </g>
      );
    case "tomato":
      return (
        <>
          <TomatoSlice x={-34} y={-22} rot={-4} />
          <TomatoSlice x={40} y={-20} rot={5} />
          <TomatoSlice x={-58} y={8} rot={-3} />
          <TomatoSlice x={58} y={10} rot={4} />
          <TomatoSlice x={0} y={20} rot={1} />
        </>
      );
    case "pickles":
      return (
        <>
          <PickleSlice x={-40} y={-20} rot={-6} />
          <PickleSlice x={34} y={-22} rot={5} />
          <PickleSlice x={-88} y={0} rot={-8} />
          <PickleSlice x={90} y={2} rot={7} />
          <PickleSlice x={-50} y={24} rot={3} />
          <PickleSlice x={58} y={26} rot={-5} />
          <PickleSlice x={4} y={32} rot={-2} />
        </>
      );
    case "crown":
      return <Crown />;
  }
}

/** One burger layer as its own SVG sprite. */
export function LayerArt({
  kind,
  className,
  ...rest
}: { kind: LayerKind | "crown"; className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={LAYER_VIEWBOX} className={className} aria-hidden="true" overflow="visible" {...rest}>
      <LayerShapes kind={kind} />
    </svg>
  );
}

/** The zigzag a bottle squeezes across the top of the stack, in layer coordinates. */
function zigzagPoints(seed: number): P[] {
  const pts: P[] = [];
  const rx = 98,
    ry = 98 * K;
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const x = -86 + (172 * i) / n + Math.sin(seed + i) * 4;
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
    <svg viewBox="-150 -150 300 200" className={className} aria-hidden="true" overflow="visible" {...rest}>
      <g transform="translate(-36 26) scale(0.78)">
        <BunHeel />
      </g>
      <g transform="translate(40 -6) scale(0.78)">
        <Crown />
      </g>
    </svg>
  );
}
