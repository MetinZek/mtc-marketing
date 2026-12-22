import React from "react";
import { EmojiSticker } from "../design/parts";
import { cl, ease, EZ, lerp, wave } from "./kit";

export type Spot = { x: number; y: number };

/**
 * The rocket's smoke: soft puffs left behind along the path it really flew.
 * `at(f)` is the rocket's centre in the frame; `air(f)` is how far the world has
 * slid past the frame, so each puff stays where it was let go.
 */
export const Smoke: React.FC<{ f: number; from: number; to?: number; lit?: number; size: number; at: (f: number) => Spot; air: (f: number) => Spot; life?: number }> = ({
  f,
  from,
  to = 1e9,
  lit = from,
  size,
  at,
  air,
  life = 54,
}) => {
  const w = size * 0.27;
  const now = air(f);
  // Where the smoke let go at frame `b` is now. The older it is the more the wind has rounded the line off, so a turn of the rocket never shows as a corner.
  const drift = (b: number) => {
    const reach = Math.min(16, (f - b) * 0.6);
    let x = 0;
    let y = 0;
    let sum = 0;
    for (let k = -4; k <= 4; k++) {
      const m = 1 - (k / 5) ** 2;
      const t = b + (reach * k) / 4;
      const p = at(t);
      const q = air(t);
      x += m * (p.x + now.x - q.x);
      y += m * (p.y + now.y - q.y);
      sum += m;
    }
    return { x: x / sum, y: y / sum };
  };
  const puffs: React.ReactNode[] = [];
  // Two puffs a frame while it burns, more when it is quick, so the line never breaks.
  const S = 8;
  for (let i = Math.max(from, Math.ceil(f - life)) * S; i <= Math.min(f, to) * S; i++) {
    const b = i / S;
    const a = f - b;
    if (a > life) continue;
    const p = at(b);
    const p1 = at(b + 0.5);
    const gap = Math.hypot(p1.x - p.x - (air(b + 0.5).x - air(b).x), p1.y - p.y - (air(b + 0.5).y - air(b).y)) / (w * 0.55);
    const skip = gap > 2 ? 1 : gap > 1 ? 2 : S / 2;
    if (i % skip) continue;
    const d = drift(b);
    const n = i;
    // On the pad it billows out sideways; in flight it trails in a line.
    const pad = 1 - ease(b, lit - 2, lit + 5, (t) => t);
    const puff = EZ.out(cl(a / 26)) * w * 3.4 * pad;
    const turn = n * 0.6;
    const side = Math.sin(turn) * w * (0.1 + 0.5 * (a / life)) * (1 - pad);
    const x = d.x - size * 0.33 - side * 0.7 + Math.cos(turn) * puff * 1.2;
    const y = d.y + size * 0.33 - side * 0.7 + (0.35 + Math.sin(turn) * 0.6) * puff;
    const r = w * (0.42 + 1.15 * EZ.out(cl(a / life)));
    const o = 0.6 * Math.pow(1 - a / life, 1.6) * ease(b, from - 1, from + 5, (t) => t);
    puffs.push(<circle key={n} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={`url(#puff${n % 3})`} opacity={o.toFixed(3)} />);
  }
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      <defs>
        {["#ffffff", "#fff0e4", "#f1eaff"].map((c, i) => (
          <radialGradient key={c} id={`puff${i}`}>
            <stop offset="0" stopColor={c} stopOpacity="1" />
            <stop offset="0.5" stopColor={c} stopOpacity="0.75" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {puffs}
    </svg>
  );
};

/** The rocket itself, with a flame that flickers and grows with `burn` (0–1). */
export const Rocket: React.FC<{ f: number; x: number; y: number; size: number; burn: number; rot?: number; sx?: number; sy?: number; o?: number }> = ({ f, x, y, size, burn, rot = 0, sx = 1, sy = 1, o = 1 }) => {
  const len = size * lerp(0.16, 0.62, burn) * (1 + wave(f, 5, 0.1) + wave(f, 3.3, 0.07));
  const wid = size * lerp(0.1, 0.17, burn);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o, transform: `rotate(${rot}deg)` }}>
      {/* Squash and stretch run along the flight axis, 45° up and right. */}
      <div style={{ position: "absolute", transform: `rotate(-45deg) scale(${sx}, ${sy}) rotate(45deg)` }}>
        {burn > 0.01 && (
          <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>
            <defs>
              <radialGradient id="flame" cx="0.72" cy="0.5" r="0.72">
                <stop offset="0" stopColor="#fffbe6" />
                <stop offset="0.4" stopColor="#ffc861" />
                <stop offset="0.8" stopColor="#ff7a45" stopOpacity="0.75" />
                <stop offset="1" stopColor="#ff5b47" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform={`translate(${-size * 0.3} ${size * 0.3}) rotate(-45)`}>
              <ellipse cx={-len * 0.62} cy={0} rx={len} ry={wid} fill="url(#flame)" opacity={ease(burn, 0, 0.2, (t) => t)} />
            </g>
          </svg>
        )}
        <div style={{ position: "absolute", left: -size / 2, top: -size / 2 }}>
          <EmojiSticker name="rocket" size={size} edge={Math.max(4, Math.round(size / 26))} />
        </div>
      </div>
    </div>
  );
};
