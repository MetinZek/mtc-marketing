import React from "react";
import { Img, staticFile } from "remotion";
import { whiteEdge } from "../design/parts";
import { cl, ease, EZ, lerp, Put, wave } from "./kit";

export type Spot = { x: number; y: number };

/*
 * The rocket is painted leaning over to the right, by 45°. The way it leans is the line it
 * flies on: the nose always leads. Along that line the tip of the nose lies 0.58 sizes ahead
 * of the sprite's middle, the nozzle 0.37 behind it. The little flame painted on behind that
 * is cut off: it has its own.
 */
const NOZZLE = 0.37;
const CORNER = 100 * NOZZLE * Math.SQRT2;
/** The point `d` ahead of `p`, or behind it, for a nose that leans over by `lean` degrees. */
export const ahead = (p: Spot, d: number, lean = 45): Spot => {
  const a = (lean * Math.PI) / 180;
  return { x: p.x + d * Math.sin(a), y: p.y - d * Math.cos(a) };
};
/** The sprite down to its nozzle: the cut runs across its lower left corner. */
const CUT = `polygon(0 0, 100% 0, 100% 100%, ${100 - CORNER}% 100%, 0 ${CORNER}%)`;

/**
 * Its smoke: soft puffs that stay behind in the air it flew through. `at(f)` is the rocket's
 * middle in the frame, `lean(f)` how it leans, `air(f)` how far the air has slid past the
 * frame. As long as all of it runs along its nose, the trail is one straight line.
 */
export const Smoke: React.FC<{
  f: number;
  from: number;
  to?: number;
  lit?: number;
  size: number;
  at: (f: number) => Spot;
  lean: (f: number) => number;
  air: (f: number) => Spot;
  life?: number;
}> = ({
  f,
  from,
  to = 1e9,
  lit = from,
  size,
  at,
  lean,
  air,
  life = 54,
}) => {
  const w = size * 0.23;
  const now = air(f);
  /** Where in the air, not in the frame, it is. */
  const inAir = (t: number): Spot => ({ x: at(t).x - air(t).x, y: at(t).y - air(t).y });
  const puffs: React.ReactNode[] = [];
  // Two puffs a frame while it burns, more when it is quick, so the line never breaks.
  const S = 8;
  for (let i = Math.max(from, Math.ceil(f - life)) * S; i <= Math.min(f, to) * S; i++) {
    const b = i / S;
    const a = f - b;
    if (a > life) continue;
    const p = inAir(b);
    const next = inAir(b + 0.5);
    const gap = Math.hypot(next.x - p.x, next.y - p.y) / (w * 0.55);
    const skip = gap > 2 ? 1 : gap > 1 ? 2 : S / 2;
    if (i % skip) continue;
    // On the desk it billows out to both sides; in flight it trails in a line.
    const pad = 1 - ease(b, lit - 2, lit + 7, (t) => t);
    const puff = EZ.out(cl(a / 30)) * w * 4.4 * pad;
    const turn = i * 0.6;
    const side = (((i * 0.618034) % 1) * 2 - 1) * w * (0.1 + 0.5 * (a / life)) * (1 - pad);
    const nozzle = ahead({ x: p.x + now.x, y: p.y + now.y }, -size * lerp(0.44, 0.52, pad), lean(b));
    const out = ahead(nozzle, side, lean(b) + 90);
    const x = out.x + Math.cos(turn) * puff * 1.3;
    const y = out.y + Math.sin(turn) * 0.26 * puff;
    const r = w * (0.42 + 1.15 * EZ.out(cl(a / life)));
    const o = 0.6 * Math.pow(1 - a / life, 1.6) * ease(b, from - 1, from + 5, (t) => t);
    puffs.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={`url(#puff${i % 3})`} opacity={o.toFixed(3)} />);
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

/** A flame that comes out of the nozzle `w` wide to each side and ends in a point `len` below it. */
const flame = (w: number, len: number) =>
  `M${-w} 0C${-w * 1.9} ${len * 0.32} ${-w * 0.75} ${len * 0.74} 0 ${len}C${w * 0.75} ${len * 0.74} ${w * 1.9} ${len * 0.32} ${w} 0Z`;

/** The rocket itself. Its flame flickers and grows with `burn` (0–1); `long` and `wide` stretch it along and across its flight; `white` is a filter that draws another edge around it. */
export const Rocket: React.FC<{ f: number; x: number; y: number; lean?: number; size: number; burn: number; long?: number; wide?: number; white?: string }> = ({ f, x, y, lean = 45, size, burn, long = 1, wide = 1, white }) => {
  const len = size * lerp(0.2, 1.08, burn) * (1 + wave(f, 5, 0.08) + wave(f, 3.3, 0.06));
  const w = size * lerp(0.08, 0.112, burn);
  const edge = Math.max(4, size / 26);
  // Its shadow falls straight down, however it leans.
  const under = ahead({ x: 0, y: 0 }, -size * 0.1, lean - 45);
  return (
    <Put x={x} y={y} ax={0} ay={0}>
      {/* Drawn upright, so that it stretches along its nose, and leant over as a whole. */}
      <div style={{ position: "relative", width: 0, height: 0, transform: `rotate(${lean.toFixed(3)}deg) scale(${wide.toFixed(4)}, ${long.toFixed(4)})` }}>
        <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb347" />
              <stop offset="0.4" stopColor="#ff8a3d" />
              <stop offset="0.7" stopColor="#ff6a45" stopOpacity="0.62" />
              <stop offset="0.96" stopColor="#ff5b47" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="core" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffdf0" />
              <stop offset="0.5" stopColor="#ffe9a3" />
              <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g transform={`translate(0 ${size * (NOZZLE - 0.02)})`} style={{ filter: `blur(${(size * 0.011).toFixed(2)}px)` }}>
            <path d={flame(w, len)} fill="url(#flame)" />
            <path d={flame(w * 0.58, len * 0.66)} fill="url(#core)" />
          </g>
        </svg>
        {/* A sticker: a white edge all around, and a soft shadow. */}
        <div style={{ position: "absolute", left: -size / 2, top: -size / 2, transform: "rotate(-45deg)", filter: `${white ?? whiteEdge(edge)} drop-shadow(${(-under.x).toFixed(2)}px ${under.y.toFixed(2)}px ${size * 0.1}px rgba(0,0,0,0.2))` }}>
          <Img src={staticFile("emoji/rocket.webp")} style={{ display: "block", width: size, height: size, clipPath: CUT }} />
        </div>
      </div>
    </Put>
  );
};
