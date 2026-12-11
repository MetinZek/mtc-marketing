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

const polyD = (pts: P[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;

/** Convex hull (monotone chain), for the silhouette of a little block seen from above. */
function hull(points: P[]) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: P[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: P[] = [];
  for (const p of pts.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** A point on the floor (x, z) raised by e, as drawn. */
const at = (x: number, z: number, e = 0): P => [x, z * FK - e * HK];

/** An outline drawn flat on the floor (local x, z around cx, cz, turned by yaw), raised by e. */
function onFloor(local: P[], cx: number, cz: number, yaw: number, e = 0): P[] {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return local.map(([x, z]) => at(cx + x * c - z * s, cz + x * s + z * c, e));
}

const shift = (pts: P[], dy: number): P[] => pts.map(([x, y]) => [x, y + dy]);

/** A soft shadow on the floor under a thing. */
function Shadow({ rx, rz, x = 0, z = 0, o = 0.5 }: { rx: number; rz: number; x?: number; z?: number; o?: number }) {
  return <ellipse cx={f(x)} cy={f(z * FK + 3)} rx={f(rx)} ry={f(rz * FK)} fill="url(#hk-shadow)" opacity={o} />;
}

/* ------------------------------------------------------------------ */
/* Fries                                                                */
/* ------------------------------------------------------------------ */

const FRY_TOPS = ["#f7d77a", "#f3c95e", "#efbd4c", "#f6d06c", "#e9b043"];

function Fries({ seed }: { seed: number }) {
  const rx = 92,
    rz = 62,
    H = 44;
  const fries = Array.from({ length: 40 }, (_, i) => {
    const a = rnd(seed + i * 3.1) * Math.PI * 2;
    const rr = Math.sqrt(rnd(seed + i * 5.7));
    const x = Math.cos(a) * rr * rx * 0.8;
    const z = Math.sin(a) * rr * rz * 0.8;
    const e = H * (1 - rr * rr) * (0.5 + 0.5 * rnd(seed + i * 7.3));
    return {
      x,
      z,
      e,
      yaw: rnd(seed + i * 11.1) * Math.PI,
      len: 58 + rnd(seed + i * 13.7) * 44,
      w: 9 + rnd(seed + i * 17.3) * 2.5,
      tone: Math.floor(rnd(seed + i * 19.9) * FRY_TOPS.length),
      brown: rnd(seed + i * 23.3) < 0.12,
    };
  }).sort((a, b) => a.e - b.e || a.z - b.z);
  return (
    <g>
      <Shadow rx={rx + 6} rz={rz + 6} o={0.55} />
      {fries.map((fr, i) => {
        const half = fr.len / 2,
          hw = fr.w / 2;
        const top = onFloor(
          [
            [half, hw],
            [half, -hw],
            [-half, -hw],
            [-half, hw],
          ],
          fr.x,
          fr.z,
          fr.yaw,
          fr.e + fr.w,
        );
        const body = hull([...top, ...shift(top, fr.w * 0.9 * HK)]);
        const shine = onFloor(
          [
            [half - 5, -hw * 0.45],
            [-half + 5, -hw * 0.45],
          ],
          fr.x,
          fr.z,
          fr.yaw,
          fr.e + fr.w,
        );
        return (
          <g key={i}>
            <path
              d={polyD(body)}
              fill={fr.brown ? "#bd7a22" : "#d6a03a"}
              stroke="#b98a3a"
              strokeWidth="0.6"
              strokeLinejoin="round"
            />
            <path d={polyD(top)} fill={fr.brown ? "#e3a23a" : FRY_TOPS[fr.tone]} />
            <path
              d={`M${f(shine[0]![0])} ${f(shine[0]![1])}L${f(shine[1]![0])} ${f(shine[1]![1])}`}
              stroke="#fff4c4"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Onion rings                                                          */
/* ------------------------------------------------------------------ */

const ellipseD = (cx: number, cy: number, rx: number, ry: number) =>
  `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;

function Ring({
  x,
  z,
  e,
  R = 31,
  r = 17,
  th = 11,
}: {
  x: number;
  z: number;
  e: number;
  R?: number;
  r?: number;
  th?: number;
}) {
  const [cx, cy] = at(x, z, e + th);
  const d = th * HK;
  return (
    <g>
      <path d={ellipseD(cx, cy + d, R, R * FK) + ellipseD(cx, cy + d, r, r * FK)} fill="#9a5216" fillRule="evenodd" />
      <path d={ellipseD(cx, cy, R, R * FK) + ellipseD(cx, cy, r, r * FK)} fill="url(#hk-ring)" fillRule="evenodd" />
      <path d={ellipseD(cx, cy, R, R * FK) + ellipseD(cx, cy, r, r * FK)} fill="url(#hk-crumbs)" fillRule="evenodd" />
      <path
        d={`M${f(cx - R * 0.78)} ${f(cy - R * FK * 0.45)}A${f(R * 0.9)} ${f(R * FK * 0.9)} 0 0 1 ${f(cx + R * 0.2)} ${f(cy - R * FK * 0.88)}`}
        fill="none"
        stroke="#ffe3a0"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  );
}

function Rings({ seed }: { seed: number }) {
  const rings = Array.from({ length: 5 }, (_, i) => ({
    x: -56 + i * 28 + (rnd(seed + i) - 0.5) * 10,
    z: (i % 2 ? 14 : -10) + (rnd(seed + i * 3) - 0.5) * 12,
    e: i === 2 ? 10 : 0,
  })).sort((a, b) => a.e - b.e || a.z - b.z);
  return (
    <g>
      <Shadow rx={94} rz={44} o={0.45} />
      {rings.map((g, i) => (
        <Ring key={i} {...g} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Lemon wedge                                                          */
/* ------------------------------------------------------------------ */

function Lemon({ seed }: { seed: number }) {
  const flip = rnd(seed) < 0.5 ? -1 : 1;
  const L = 44;
  // Lying on its rind: the cut face looks up at us, the rind curls underneath.
  const face = `M${-L} -8Q0 ${f(-46 * HK)} ${L} -8Q0 10 ${-L} -8Z`;
  const rind = `M${-L} -8Q0 10 ${L} -8Q${L + 2} 4 ${L - 8} 10Q0 30 ${-L + 8} 10Q${-L - 2} 4 ${-L} -8Z`;
  return (
    <g transform={`scale(${flip} 1)`}>
      <Shadow rx={46} rz={24} o={0.5} />
      <path d={rind} fill="url(#hk-rind)" />
      <path d={`M${-L + 10} 12Q0 26 ${L - 10} 12`} fill="none" stroke="#b48606" strokeWidth="2" opacity="0.35" />
      <path d={face} fill="#fffbe8" />
      <path d={`M${-L + 4} -8.5Q0 ${f(-41 * HK)} ${L - 4} -8.5Q0 6 ${-L + 4} -8.5Z`} fill="url(#hk-lemon)" />
      <g stroke="#fffbe8" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
        {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((k) => (
          <path key={k} d={`M0 2L${f(k * L * 0.92)} ${f(-8 - (1 - k * k) * 22 * HK * 0.9)}`} />
        ))}
      </g>
      <ellipse cx="-12" cy={f(-14 * HK - 6)} rx="10" ry="2.4" fill="#ffffff" opacity="0.5" />
      <circle cx="9" cy="-12" r="1.4" fill="#ffffff" opacity="0.8" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Dip cup                                                              */
/* ------------------------------------------------------------------ */

export function Dip({ sauce }: { sauce: SauceId }) {
  const c = SAUCE_COLORS[sauce];
  const rT = 32,
    rB = 25,
    H = 30;
  const yT = -H * HK;
  const flecks = sauce === "tartar" ? "#6f9a45" : sauce === "chilli" ? "#8d1a08" : null;
  const bodyD =
    `M${-rT} ${f(yT)}L${-rB} 0A${rB} ${f(rB * FK)} 0 0 0 ${rB} 0L${rT} ${f(yT)}` +
    `A${rT} ${f(rT * FK)} 0 0 1 ${-rT} ${f(yT)}Z`;
  const surfaceY = yT + 5;
  return (
    <g>
      <Shadow rx={36} rz={30} o={0.55} />
      <path d={bodyD} fill={c.sauce} />
      <path d={bodyD} fill={c.dark} opacity="0.25" />
      <ellipse cx="0" cy={f(yT)} rx={rT} ry={f(rT * FK)} fill="#ffffff" opacity="0.35" />
      <ellipse cx="0" cy={f(surfaceY)} rx={rT - 4} ry={f((rT - 4) * FK)} fill={c.sauce} />
      <ellipse cx="-7" cy={f(surfaceY - 4)} rx="12" ry="5" fill={c.light} opacity="0.55" />
      {flecks &&
        Array.from({ length: 9 }, (_, i) => (
          <circle
            key={i}
            cx={f((rnd(i * 2.3) - 0.5) * 40)}
            cy={f(surfaceY + (rnd(i * 4.1) - 0.5) * 22)}
            r="1.3"
            fill={flecks}
            opacity="0.75"
          />
        ))}
      <path d={bodyD} fill="url(#hk-tub-front)" />
      <ellipse
        cx="0"
        cy={f(yT)}
        rx={rT}
        ry={f(rT * FK)}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        opacity="0.85"
      />
      <ellipse
        cx="0"
        cy={f(yT + 1.5)}
        rx={rT}
        ry={f(rT * FK)}
        fill="none"
        stroke="#000000"
        strokeWidth="0.8"
        opacity="0.15"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Shrimp: grilled (shell on, head on) and crispy (breaded, tail out)   */
/* ------------------------------------------------------------------ */

/** A curled body along an arc: outline points (local floor units) and the spine. */
function curl(len: number, bend: number, width: (t: number) => number) {
  const R = len / bend;
  const N = 16;
  const spine: P[] = [];
  const normal: P[] = [];
  for (let i = 0; i <= N; i++) {
    const th = -bend / 2 + (bend * i) / N;
    spine.push([R * Math.sin(th), R - R * Math.cos(th)]);
    normal.push([-Math.sin(th), Math.cos(th)]);
  }
  const left = spine.map((p, i): P => {
    const w = width(i / N) / 2;
    return [p[0] + normal[i]![0] * w, p[1] + normal[i]![1] * w];
  });
  const right = spine.map((p, i): P => {
    const w = width(i / N) / 2;
    return [p[0] - normal[i]![0] * w, p[1] - normal[i]![1] * w];
  });
  return { spine, normal, left, right, N };
}

type Placed = { x: number; z: number; yaw: number; e: number; seed: number };

function GrilledShrimp({ x, z, yaw, e, seed }: Placed) {
  const len = 78;
  const c = curl(len, 1.9 + rnd(seed) * 0.5, (t) => (t < 0.32 ? 19 - t * 6 : t > 0.92 ? 5 : 17 - (t - 0.32) * 17));
  const tr = (pts: P[], lift = e + 12) => onFloor(pts, x, z, yaw, lift);
  const outline = tr([...c.left, ...[...c.right].reverse()]);
  const under = shift(outline, 7 * HK);
  const head = tr([...c.left.slice(0, 6), ...[...c.right.slice(0, 6)].reverse()]);
  const tail = c.spine[c.N]!;
  const tn = c.normal[c.N]!;
  const fan = tr([
    [tail[0] - tn[0] * 2, tail[1] - tn[1] * 2],
    [tail[0] + tn[1] * 14 + tn[0] * 9, tail[1] - tn[0] * 14 + tn[1] * 9],
    [tail[0] + tn[1] * 16, tail[1] - tn[0] * 16],
    [tail[0] + tn[1] * 14 - tn[0] * 9, tail[1] - tn[0] * 14 - tn[1] * 9],
  ]);
  const seg = [0.38, 0.48, 0.58, 0.68, 0.78, 0.87].map((t) => Math.round(t * c.N));
  const front = c.spine[0]!;
  const fnorm = c.normal[0]!;
  const ant = (k: number) =>
    tr([
      [front[0], front[1]],
      [front[0] - fnorm[1] * 20 + fnorm[0] * 8 * k, front[1] + fnorm[0] * 20 + fnorm[1] * 8 * k],
      [front[0] - fnorm[1] * 40 + fnorm[0] * 4 * k, front[1] + fnorm[0] * 40 + fnorm[1] * 20 * k],
    ]);
  const eye = tr([[front[0] - fnorm[1] * 2 + fnorm[0] * 6, front[1] + fnorm[0] * 2 + fnorm[1] * 6]])[0]!;
  return (
    <g>
      <path d={smoothClosed(under)} fill="#a8371a" />
      <path d={polyD(fan)} fill="#d9552c" stroke="#a8371a" strokeWidth="1" />
      <path d={smoothClosed(outline)} fill="url(#hk-shrimp)" />
      <path d={smoothClosed(head)} fill="#e2603a" opacity="0.85" />
      <g stroke="#b13a1c" strokeWidth="1.6" fill="none" opacity="0.6">
        {seg.map((i) => {
          const [a, b] = tr([c.left[i]!, c.right[i]!]);
          return <path key={i} d={`M${f(a![0])} ${f(a![1])}L${f(b![0])} ${f(b![1])}`} />;
        })}
      </g>
      <path d={smoothOpen(ant(1))} stroke="#c64a26" strokeWidth="1.2" fill="none" opacity="0.8" />
      <path d={smoothOpen(ant(-1))} stroke="#c64a26" strokeWidth="1" fill="none" opacity="0.7" />
      <path
        d={smoothOpen(
          tr(c.spine.slice(5, 14).map((p, i) => [p[0] + c.normal[i + 5]![0] * 3, p[1] + c.normal[i + 5]![1] * 3])),
        )}
        stroke="#ffd2a8"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity="0.55"
      />
      {[0.2, 0.5, 0.72].map((t, i) => {
        const p = tr([c.spine[Math.round(t * c.N)]!])[0]!;
        return (
          <ellipse
            key={i}
            cx={f(p[0] + (rnd(seed + i) - 0.5) * 6)}
            cy={f(p[1] + (rnd(seed + i * 2) - 0.5) * 4)}
            rx="5"
            ry="2.2"
            fill="#5a2410"
            opacity="0.45"
          />
        );
      })}
      <circle cx={f(eye[0])} cy={f(eye[1])} r="2.2" fill="#2a0e06" />
    </g>
  );
}

function CrispyShrimp({ x, z, yaw, e, seed }: Placed) {
  const c = curl(64, 2.5 + rnd(seed) * 0.4, (t) => (t > 0.9 ? 12 : 24 - t * 10));
  const tr = (pts: P[], lift = e + 14) => onFloor(pts, x, z, yaw, lift);
  const outline = tr([...c.left, ...[...c.right].reverse()]);
  const under = shift(outline, 9 * HK);
  const tail = c.spine[c.N]!;
  const tn = c.normal[c.N]!;
  const fan = tr([
    [tail[0] - tn[1] * 4, tail[1] + tn[0] * 4],
    [tail[0] + tn[1] * 16 + tn[0] * 10, tail[1] - tn[0] * 16 + tn[1] * 10],
    [tail[0] + tn[1] * 20, tail[1] - tn[0] * 20],
    [tail[0] + tn[1] * 16 - tn[0] * 10, tail[1] - tn[0] * 16 - tn[1] * 10],
  ]);
  const bumps = c.left.map((p, i): P => [p[0] + (rnd(seed + i) - 0.5) * 3, p[1] + (rnd(seed + i * 7) - 0.5) * 3]);
  const lumpy = tr([...bumps, ...[...c.right].reverse()]);
  return (
    <g>
      <path d={polyD(fan)} fill="#e0482a" stroke="#9a2a12" strokeWidth="1" />
      <path d={smoothClosed(under)} fill="#9c5016" />
      <path d={smoothClosed(lumpy)} fill="url(#hk-crumb-top)" />
      <path d={smoothClosed(lumpy)} fill="url(#hk-crumbs)" />
      <path
        d={smoothOpen(
          tr(c.spine.slice(2, 12).map((p, i) => [p[0] + c.normal[i + 2]![0] * 5, p[1] + c.normal[i + 2]![1] * 5])),
        )}
        stroke="#ffd08a"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Nuggets, fish fingers, the fillet                                    */
/* ------------------------------------------------------------------ */

function Nugget({ x, z, yaw, e, seed }: Placed) {
  const rx = 30 + rnd(seed) * 6,
    rz = 23 + rnd(seed + 1) * 5,
    th = 18;
  const local: P[] = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const k = 1 + 0.1 * Math.sin(3 * a + seed) + 0.06 * Math.sin(5 * a + seed * 2);
    return [Math.cos(a) * rx * k, Math.sin(a) * rz * k];
  });
  const top = onFloor(local, x, z, yaw, e + th);
  const under = shift(top, th * HK * 0.85);
  const [hx, hy] = at(x - 6, z - 6, e + th + 2);
  return (
    <g>
      <path d={smoothClosed(under)} fill="#9a4b15" />
      <path d={smoothClosed(top)} fill="url(#hk-crumb-top)" />
      <path d={smoothClosed(top)} fill="url(#hk-crumbs)" />
      <ellipse cx={f(hx)} cy={f(hy)} rx="13" ry="5" fill="#ffd9a0" opacity="0.35" />
    </g>
  );
}

function Finger({ x, z, yaw, e, seed }: Placed) {
  const L = 44 + rnd(seed) * 4,
    W = 12,
    th = 14,
    rc = 6;
  const local: P[] = [];
  for (const [cx, cz, a0] of [
    [L - rc, W - rc, 0],
    [-L + rc, W - rc, 90],
    [-L + rc, -W + rc, 180],
    [L - rc, -W + rc, 270],
  ] as const) {
    for (let k = 0; k <= 3; k++) {
      const a = ((a0 + k * 30) * Math.PI) / 180;
      local.push([cx + Math.cos(a) * rc, cz + Math.sin(a) * rc]);
    }
  }
  const top = onFloor(local, x, z, yaw, e + th);
  const body = hull([...top, ...shift(top, th * HK)]);
  const shine = onFloor(
    [
      [L - 8, -4],
      [-L + 8, -4],
    ],
    x,
    z,
    yaw,
    e + th,
  );
  return (
    <g>
      <path d={polyD(body)} fill="#a0561a" />
      <path d={smoothClosed(top)} fill="url(#hk-crumb-top)" />
      <path d={smoothClosed(top)} fill="url(#hk-crumbs)" />
      <path
        d={`M${f(shine[0]![0])} ${f(shine[0]![1])}L${f(shine[1]![0])} ${f(shine[1]![1])}`}
        stroke="#ffd59a"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
      />
    </g>
  );
}

function Fillet({ seed }: { seed: number }) {
  const th = 20;
  const yaw = (rnd(seed) - 0.5) * 0.35;
  const N = 18;
  // u from 0 (the thick, rounded head end) to 1 (the thin tail).
  const half = (u: number) => 4 + 44 * Math.pow(Math.sin(Math.PI * Math.min(0.985, u)), 0.5) * (1 - 0.5 * u);
  const top: P[] = [];
  const bot: P[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const xx = -96 + u * 196;
    const w = half(u);
    top.push([xx, -w - (rnd(seed + i) - 0.5) * 5]);
    bot.push([xx, w + (rnd(seed + i * 3) - 0.5) * 5]);
  }
  const local = [...top, ...bot.reverse()];
  const face = onFloor(local, 0, 0, yaw, th);
  const under = shift(face, th * HK);
  const bubbles = Array.from(
    { length: 9 },
    (_, i): P => [(rnd(seed + i * 2.2) - 0.5) * 150, (rnd(seed + i * 3.7) - 0.5) * 44],
  );
  return (
    <g>
      <Shadow rx={104} rz={48} o={0.5} />
      <path d={smoothClosed(under)} fill="#a65c1a" />
      <path d={smoothClosed(face)} fill="url(#hk-batter)" />
      <path d={smoothClosed(face)} fill="url(#hk-pores)" opacity="0.8" />
      {onFloor(bubbles, 0, 0, yaw, th).map(([bx, by], i) => (
        <ellipse
          key={i}
          cx={f(bx)}
          cy={f(by)}
          rx={f(4 + rnd(seed + i) * 5)}
          ry={f(2 + rnd(seed + i) * 2)}
          fill="#ffe2a6"
          opacity="0.55"
        />
      ))}
      <path
        d={smoothOpen(
          onFloor(
            top.slice(3, 15).map(([xx, zz]) => [xx, zz + 9]),
            0,
            0,
            yaw,
            th,
          ),
        )}
        stroke="#fff0c8"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Portions: a tap puts in a handful, laid out loosely                  */
/* ------------------------------------------------------------------ */

function cluster(seed: number, slots: [number, number][], yaw: number, jitter = 0.4) {
  return slots
    .map(
      ([x, z], i): Placed => ({
        x: x + (rnd(seed + i * 1.3) - 0.5) * 8,
        z: z + (rnd(seed + i * 2.9) - 0.5) * 6,
        yaw: yaw + (rnd(seed + i * 4.1) - 0.5) * jitter,
        e: 0,
        seed: seed + i * 17,
      }),
    )
    .sort((a, b) => a.z - b.z);
}

function Portion({ kind, seed }: { kind: PieceKind; seed: number }) {
  switch (kind) {
    case "fries":
      return <Fries seed={seed} />;
    case "rings":
      return <Rings seed={seed} />;
    case "lemon":
      return <Lemon seed={seed} />;
    case "fillet":
      return <Fillet seed={seed} />;
    case "grilled":
      return (
        <g>
          <Shadow rx={92} rz={56} o={0.45} />
          {cluster(
            seed,
            [
              [-60, -14],
              [-30, -6],
              [0, 2],
              [30, 8],
              [58, 16],
            ],
            1.25,
            0.3,
          ).map((s, i) => (
            <GrilledShrimp key={i} {...s} />
          ))}
          {Array.from({ length: 6 }, (_, i) => {
            const [px, py] = at((rnd(seed + i * 5) - 0.5) * 150, (rnd(seed + i * 9) - 0.5) * 70, 16);
            return (
              <g key={i}>
                <circle cx={f(px)} cy={f(py)} r="3.2" fill="#1d1712" />
                <circle cx={f(px - 1)} cy={f(py - 1)} r="1" fill="#8d8378" />
              </g>
            );
          })}
        </g>
      );
    case "crispy":
      return (
        <g>
          <Shadow rx={90} rz={58} o={0.45} />
          {cluster(
            seed,
            [
              [-50, -22],
              [0, -24],
              [50, -20],
              [-52, 20],
              [0, 22],
              [52, 22],
            ],
            0.3,
            1.4,
          ).map((s, i) => (
            <CrispyShrimp key={i} {...s} />
          ))}
        </g>
      );
    case "nuggets":
      return (
        <g>
          <Shadow rx={90} rz={56} o={0.45} />
          {cluster(
            seed,
            [
              [-56, -22],
              [0, -26],
              [56, -20],
              [-54, 22],
              [2, 20],
              [58, 24],
            ],
            0,
            1.2,
          ).map((s, i) => (
            <Nugget key={i} {...s} />
          ))}
        </g>
      );
    case "fingers":
      return (
        <g>
          <Shadow rx={84} rz={60} o={0.45} />
          {cluster(
            seed,
            [
              [-10, -44],
              [-4, -22],
              [2, 0],
              [8, 22],
              [14, 44],
            ],
            -0.32,
            0.2,
          ).map((s, i) => (
            <Finger key={i} {...s} />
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
export const FOOD_SCALE = 1.22;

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

/** A wobbly superellipse outline, for the breaded fish patty. */
function patty(a: number, b: number, y: number, seed: number) {
  const pts: P[] = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t),
      s = Math.sin(t);
    const n = 3.2;
    const rr =
      1 + 0.03 * Math.sin(t * 5 + seed) + 0.018 * Math.sin(t * 11 + seed * 2) + 0.01 * Math.sin(t * 23 + seed * 3);
    pts.push([
      a * rr * Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
      y + b * rr * Math.sign(s) * Math.pow(Math.abs(s), 2 / n),
    ]);
  }
  return pts;
}

/** Front half of an outline (points below its centre), left to right. */
function frontHalf(pts: P[], cy: number) {
  return pts.filter((p) => p[1] >= cy - 0.01).sort((p, q) => p[0] - q[0]);
}

const FISH_TOP = patty(122, 122 * K, -HEIGHT.fish, 1.3);
const FISH_BOT = patty(117, 117 * K, 0, 2.1);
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
        opacity="0.55"
      />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => (
          <g key={`${sx}${sy}`} transform={`translate(${sx * 21} ${-th + sy * 8})`}>
            <ellipse rx="13" ry="6" fill="#ffb59b" opacity="0.85" />
            <ellipse cx={-3.4} cy={-0.4} rx="2.4" ry="1.5" fill="#ffe7a8" />
            <ellipse cx={3.2} cy={0.6} rx="2.2" ry="1.4" fill="#ffe7a8" />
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

function Crown() {
  return (
    <g>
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

function BunHeel() {
  const rxT = 113,
    ryT = 113 * K,
    yT = -HEIGHT.bun;
  return (
    <g>
      <ellipse cx="0" cy="6" rx="128" ry={f(128 * K)} fill="url(#hk-shadow)" opacity="0.6" />
      <path d={band(rxT, ryT, yT, 104, 104 * K, 0)} fill="url(#hk-bun-side)" />
      <path d={band(rxT, ryT, yT, 104, 104 * K, 0)} fill="url(#hk-bun-side-shine)" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={f(ryT)} fill="url(#hk-bun-cut)" />
      <ellipse cx="0" cy={yT} rx={rxT - 4} ry={f(ryT - 2)} fill="url(#hk-pores)" />
      <ellipse cx="0" cy={yT} rx={rxT} ry={f(ryT)} fill="none" stroke="#c98a3d" strokeWidth="2.4" />
    </g>
  );
}

function LayerShapes({ kind }: { kind: LayerKind | "crown" }) {
  switch (kind) {
    case "bun":
      return <BunHeel />;
    case "fish":
      return (
        <g>
          <path d={FISH_SIDE} fill="url(#hk-fish-side)" />
          <path d={FISH_SIDE} fill="url(#hk-crumbs)" />
          <path d={FISH_SIDE} fill="url(#hk-fish-side-shade)" />
          <path d={smoothClosed(FISH_TOP)} fill="url(#hk-fish-top)" />
          <path d={smoothClosed(FISH_TOP)} fill="url(#hk-crumbs)" />
          <path d={smoothClosed(FISH_TOP)} fill="none" stroke="#f7c062" strokeWidth="2" opacity="0.7" />
          <ellipse cx="-34" cy={-HEIGHT.fish - 18} rx="48" ry="11" fill="#fff3cf" opacity="0.3" />
        </g>
      );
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
