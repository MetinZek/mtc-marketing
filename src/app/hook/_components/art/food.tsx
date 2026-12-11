import { useId } from "react";
import type { LayerKind, SauceId } from "../../_data/box";
import { SAUCE_COLORS } from "./Defs";

/**
 * The burger, drawn layer by layer. Every layer shares one coordinate
 * system: (0, 0) is the middle of the surface it rests on, y grows down
 * and round things are ellipses squashed by K (seen from a little above).
 * A layer adds HEIGHT[kind] to the stack; the next one sits that much higher.
 */

const K = 0.3;

/** The sprite box every layer is drawn in (same for all, so stacking is just a y offset). */
export const LAYER_BOX = { x: -150, y: -150, w: 300, h: 220 } as const;
export const LAYER_VIEWBOX = `${LAYER_BOX.x} ${LAYER_BOX.y} ${LAYER_BOX.w} ${LAYER_BOX.h}`;

/** The burger is drawn big and shown smaller in the box: stage px per drawing unit. */
export const LAYER_SCALE = 0.76;

/** How much each layer adds to the stack, in drawing units. Thick layers make a tall burger, not a pizza. */
export const HEIGHT: Record<LayerKind | "crown" | "sauce", number> = {
  bun: 40,
  fish: 36,
  cheese: 9,
  lettuce: 15,
  tomato: 17,
  pickles: 11,
  onion: 10,
  sauce: 3,
  crown: 0,
};

const f = (n: number) => Math.round(n * 10) / 10;

/** A closed smooth path through points (Catmull-Rom turned into cubic Béziers). */
function smoothClosed(pts: [number, number][]) {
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
export function smoothOpen(pts: [number, number][]) {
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

/** Side band of a "puck" (bun, patty, slice): from the top outline's front half down to the bottom's. */
function band(rxTop: number, ryTop: number, yTop: number, rxBot: number, ryBot: number, yBot: number) {
  return (
    `M${-rxTop} ${yTop}` +
    `C${-rxTop} ${f(yTop + (yBot - yTop) * 0.55)} ${f(-rxBot - (rxTop - rxBot) * 0.3)} ${yBot} ${-rxBot} ${yBot}` +
    `A${rxBot} ${ryBot} 0 0 0 ${rxBot} ${yBot}` +
    `C${f(rxBot + (rxTop - rxBot) * 0.3)} ${yBot} ${rxTop} ${f(yTop + (yBot - yTop) * 0.55)} ${rxTop} ${yTop}` +
    `A${rxTop} ${ryTop} 0 0 1 ${-rxTop} ${yTop}Z`
  );
}

/** A wobbly superellipse outline, for the breaded fillet. */
function fillet(a: number, b: number, y: number, seed: number) {
  const pts: [number, number][] = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t),
      s = Math.sin(t);
    const n = 3.2;
    const rr =
      1 + 0.03 * Math.sin(t * 5 + seed) + 0.018 * Math.sin(t * 11 + seed * 2) + 0.01 * Math.sin(t * 23 + seed * 3);
    const x = a * rr * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const yy = b * rr * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    pts.push([x, y + yy]);
  }
  return pts;
}

/** Front half of an outline (points with y below its centre), left to right. */
function frontHalf(pts: [number, number][], cy: number) {
  const front = pts.filter((p) => p[1] >= cy - 0.01);
  return front.sort((p, q) => p[0] - q[0]);
}

const FISH_TOP = fillet(122, 122 * K, -HEIGHT.fish, 1.3);
const FISH_BOT = fillet(117, 117 * K, 0, 2.1);
const FISH_SIDE = (() => {
  const top = frontHalf(FISH_TOP, -HEIGHT.fish);
  const bot = frontHalf(FISH_BOT, 0);
  const left = top[0]!,
    right = top[top.length - 1]!;
  return (
    smoothOpen([left, ...bot, right]) +
    `L${f(right[0])} ${f(right[1])}` +
    smoothOpen([...top].reverse()).replace(/^M[^C]*/, "") +
    "Z"
  );
})();

function lettuceOutline(rx: number, ry: number, y: number, seed: number, droop: number) {
  const pts: [number, number][] = [];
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
    [`M-6 ${L + 2}C-30 ${L + 10} -62 ${L + 14} -98 ${L + 14}`, 2.4],
    [`M4 ${L + 2}C30 ${L + 11} 62 ${L + 16} 100 ${L + 13}`, 2.4],
    [`M-40 ${L + 9}C-46 ${L + 17} -50 ${L + 24} -48 ${L + 30}`, 1.4],
    [`M44 ${L + 10}C50 ${L + 19} 52 ${L + 24} 50 ${L + 31}`, 1.4],
    [`M-70 ${L + 13}C-80 ${L + 4} -88 ${L - 7} -90 ${L - 14}`, 1.2],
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

const CROWN_W = 116;
const CROWN_H = 98;
const CROWN =
  `M${-CROWN_W} 0` +
  `C${-CROWN_W} ${-CROWN_H * 0.58} ${-CROWN_W * 0.6} ${-CROWN_H} 0 ${-CROWN_H}` +
  `C${CROWN_W * 0.6} ${-CROWN_H} ${CROWN_W} ${-CROWN_H * 0.58} ${CROWN_W} 0` +
  `A${CROWN_W} ${f(CROWN_W * K)} 0 0 1 ${-CROWN_W} 0Z`;
/** Seeds on the crown: x, height as a share of the dome, tilt. */
const SESAME = [
  [-62, -0.42, -20],
  [-30, -0.77, -6],
  [6, -0.87, 4],
  [40, -0.75, 14],
  [70, -0.46, 24],
  [-6, -0.58, 0],
  [28, -0.46, 10],
  [-44, -0.19, -14],
  [-86, -0.29, -24],
  [88, -0.27, 26],
  [-16, -0.33, -6],
].map(([x, h, r]) => [x!, f(h! * CROWN_H), r!] as const);
const CROWN_BASE_ARC = `M${-CROWN_W + 3} 2A${CROWN_W - 3} ${f((CROWN_W - 3) * K)} 0 0 0 ${CROWN_W - 3} 2`;

/* ------------------------------------------------------------------ */
/* Pieces (also used, smaller, in the tubs)                             */
/* ------------------------------------------------------------------ */

export function TomatoSlice({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  const rx = 54,
    ry = 54 * K,
    th = 11;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={band(rx, ry, -th, rx - 1, ry - 0.5, 0)} fill="url(#hk-tomato-side)" />
      <ellipse cx="0" cy={-th} rx={rx} ry={ry} fill="url(#hk-tomato-top)" />
      <ellipse cx="0" cy={-th} rx={rx - 7} ry={ry - 2.2} fill="none" stroke="#ff9b7d" strokeWidth="3" opacity="0.55" />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => (
          <g key={`${sx}${sy}`} transform={`translate(${sx * 21} ${-th + sy * 5})`}>
            <ellipse rx="13" ry="4.2" fill="#ffb59b" opacity="0.85" />
            <ellipse cx={-3.4} cy={-0.4} rx="2.4" ry="1.1" fill="#ffe7a8" />
            <ellipse cx={3.2} cy={0.6} rx="2.2" ry="1" fill="#ffe7a8" />
          </g>
        )),
      )}
      <ellipse cx="0" cy={-th} rx="8" ry="2.6" fill="#ff9a80" />
      <ellipse cx={-17} cy={-th - 7} rx="15" ry="2.4" fill="#ffffff" opacity="0.25" />
    </g>
  );
}

export function PickleSlice({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  const rx = 31,
    ry = 31 * K,
    th = 6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={band(rx, ry, -th, rx, ry, 0)} fill="#557a1b" />
      <ellipse
        cx="0"
        cy={-th}
        rx={rx}
        ry={ry}
        fill="url(#hk-pickle)"
        stroke="#4e7419"
        strokeWidth="2.4"
        strokeDasharray="2.6 2"
      />
      <ellipse cx="0" cy={-th} rx={rx - 9} ry={ry - 2.8} fill="none" stroke="#f0f4c2" strokeWidth="1.4" opacity="0.7" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <ellipse
            key={i}
            cx={f(Math.cos(a) * 13)}
            cy={f(-th + Math.sin(a) * 3.8)}
            rx="2.1"
            ry="1"
            fill="#fbfbe0"
            opacity="0.85"
          />
        );
      })}
      <ellipse cx={-8} cy={-th - 3} rx="10" ry="1.6" fill="#ffffff" opacity="0.3" />
    </g>
  );
}

export function OnionRing({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="35" ry={35 * K} fill="none" stroke="#5e2258" strokeWidth="8" />
      <ellipse cx="0" cy="-3" rx="35" ry={35 * K} fill="none" stroke="url(#hk-onion)" strokeWidth="8" />
      <ellipse cx="0" cy="-3" rx="35" ry={35 * K} fill="none" stroke="#f6e4f2" strokeWidth="2.2" opacity="0.9" />
      <ellipse cx="0" cy="-3" rx="24" ry={24 * K} fill="none" stroke="url(#hk-onion)" strokeWidth="5" />
      <ellipse cx="0" cy="-3" rx="24" ry={24 * K} fill="none" stroke="#f6e4f2" strokeWidth="1.4" opacity="0.8" />
    </g>
  );
}

export function CrownShape({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={CROWN} fill="url(#hk-crown)" />
      <path d={CROWN} fill="url(#hk-crown-base)" />
      <path d={CROWN_BASE_ARC} fill="none" stroke="#f5d9a3" strokeWidth="3" opacity="0.9" />
      <ellipse cx="-38" cy="-68" rx="46" ry="17" fill="url(#hk-gloss)" transform="rotate(-14 -38 -68)" />
      <ellipse cx="44" cy="-60" rx="17" ry="6" fill="url(#hk-gloss)" opacity="0.5" transform="rotate(18 44 -60)" />
      {SESAME.map(([sx, sy, r], i) => (
        <ellipse
          key={i}
          cx={sx}
          cy={sy}
          rx="2.2"
          ry="1"
          fill="#fff1d2"
          opacity="0.55"
          transform={`rotate(${r} ${sx} ${sy})`}
        />
      ))}
    </g>
  );
}

export function FishShape({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={FISH_SIDE} fill="url(#hk-fish-side)" />
      <path d={FISH_SIDE} fill="url(#hk-crumbs)" />
      <path d={FISH_SIDE} fill="url(#hk-fish-side-shade)" />
      <path d={smoothClosed(FISH_TOP)} fill="url(#hk-fish-top)" />
      <path d={smoothClosed(FISH_TOP)} fill="url(#hk-crumbs)" />
      <path d={smoothClosed(FISH_TOP)} fill="none" stroke="#f7c062" strokeWidth="2" opacity="0.7" />
      <ellipse cx="-34" cy={-HEIGHT.fish - 11} rx="48" ry="8" fill="#fff3cf" opacity="0.3" />
    </g>
  );
}

export function LettuceShape({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={LETTUCE_UNDER} fill="url(#hk-lettuce-under)" />
      <path d={LETTUCE_TOP} fill="url(#hk-lettuce)" />
      <g fill="none" stroke="#e4f7b4" strokeLinecap="round" opacity="0.55">
        {LETTUCE_VEINS.map(([d, w], i) => (
          <path key={i} d={d} strokeWidth={w} />
        ))}
      </g>
    </g>
  );
}

export function CheeseShape({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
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
      <ellipse cx="22" cy={CY - 6} rx="5" ry="1.8" fill="#f0a417" opacity="0.6" />
      <ellipse cx="-36" cy={CY + 4} rx="3.4" ry="1.3" fill="#f0a417" opacity="0.55" />
    </g>
  );
}

export function BunHeel({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  const rxT = 113,
    ryT = 113 * K,
    yT = -HEIGHT.bun;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={band(rxT, ryT, yT, 104, 104 * K, 0)} fill="url(#hk-bun-side)" />
      <path d={band(rxT, ryT, yT, 104, 104 * K, 0)} fill="url(#hk-bun-side-shine)" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={ryT} fill="url(#hk-bun-cut)" />
      <ellipse cx="0" cy={yT} rx={rxT - 4} ry={ryT - 2} fill="url(#hk-pores)" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={ryT} fill="none" stroke="#c98a3d" strokeWidth="2.4" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Layers as they sit in the stack                                      */
/* ------------------------------------------------------------------ */

export function LayerShapes({ kind }: { kind: LayerKind | "crown" }) {
  switch (kind) {
    case "bun":
      return <BunHeel />;
    case "fish":
      return <FishShape />;
    case "cheese":
      return <CheeseShape />;
    case "lettuce":
      return <LettuceShape />;
    case "tomato":
      return (
        <>
          <TomatoSlice x={-34} y={-16} rot={-4} />
          <TomatoSlice x={40} y={-14} rot={5} />
          <TomatoSlice x={-58} y={6} rot={-3} />
          <TomatoSlice x={58} y={8} rot={4} />
          <TomatoSlice x={0} y={14} rot={1} />
        </>
      );
    case "pickles":
      return (
        <>
          <PickleSlice x={-40} y={-14} rot={-6} />
          <PickleSlice x={34} y={-16} rot={5} />
          <PickleSlice x={-88} y={0} rot={-8} />
          <PickleSlice x={90} y={2} rot={7} />
          <PickleSlice x={-50} y={17} rot={3} />
          <PickleSlice x={58} y={18} rot={-5} />
          <PickleSlice x={4} y={23} rot={-2} />
        </>
      );
    case "onion":
      return (
        <>
          <OnionRing x={2} y={-16} rot={4} />
          <OnionRing x={-68} y={-3} rot={-6} />
          <OnionRing x={68} y={-1} rot={8} />
          <OnionRing x={-36} y={22} rot={-3} />
          <OnionRing x={38} y={24} rot={5} s={0.94} />
        </>
      );
    case "crown":
      return <CrownShape />;
  }
}

/** One layer as its own SVG sprite. */
export function LayerArt({ kind, className }: { kind: LayerKind | "crown"; className?: string }) {
  return (
    <svg viewBox={LAYER_VIEWBOX} className={className} aria-hidden="true" overflow="visible">
      <LayerShapes kind={kind} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Sauce                                                                */
/* ------------------------------------------------------------------ */

/** The zigzag a bottle squeezes across the top of the stack, in layer coordinates. */
export function zigzagPoints(seed: number): [number, number][] {
  const pts: [number, number][] = [];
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

export function SauceArt({ sauce, seed, className }: { sauce: SauceId; seed: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pts = zigzagPoints(seed);
  const d = smoothOpen(pts);
  const c = SAUCE_COLORS[sauce];
  const drips = pts.filter((p, i) => i % 2 === 1 && i > 1 && i < pts.length - 2 && (i + seed) % 3 !== 0).slice(0, 2);
  const flecks = sauce === "tartar" ? "#5f8f3a" : sauce === "chilli" ? "#7a1206" : null;
  return (
    <svg viewBox={LAYER_VIEWBOX} className={className} aria-hidden="true" overflow="visible">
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
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.4"
          transform="translate(0 2.6)"
        />
        <path d={d} fill="none" stroke={c.sauce} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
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
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.65"
          transform="translate(-0.8 -2)"
        />
      </g>
    </svg>
  );
}
