import React from "react";

/*
 * The soft light behind every scene: large pastel glows taken from MTC's four
 * discipline colours (and the blue → violet of the blue sticker). On white
 * they multiply, so where two glows meet the colour deepens like real light
 * through tinted glass. In the film they drift slowly and bloom on clicks.
 */

export const PASTEL = {
  coral: "#ffb1a3",
  pink: "#ffb6d8",
  peach: "#ffd79f",
  mint: "#a6ecd0",
  sky: "#a6d0ff",
  blue: "#b3c4ff",
  lavender: "#cdbcff",
};

export type Blob = { x: number; y: number; r: number; c: string; o?: number; sy?: number };

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** A field of soft glows. `dark` adds them as light (screen) instead of tint. */
export const GlowField: React.FC<{ blobs: Blob[]; dark?: boolean }> = ({ blobs, dark = false }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
    {blobs.map((b, i) => {
      const sy = b.sy ?? 1;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r,
            top: b.y - b.r * sy,
            width: b.r * 2,
            height: b.r * 2 * sy,
            borderRadius: "50%",
            opacity: b.o ?? 1,
            mixBlendMode: dark ? "screen" : "multiply",
            // An eased falloff (many stops) so the edge never shows a ring.
            background: `radial-gradient(closest-side, ${rgba(b.c, 1)} 0%, ${rgba(b.c, 0.86)} 18%, ${rgba(b.c, 0.6)} 36%, ${rgba(b.c, 0.33)} 55%, ${rgba(
              b.c,
              0.13,
            )} 74%, ${rgba(b.c, 0.03)} 90%, ${rgba(b.c, 0)} 100%)`,
          }}
        />
      );
    })}
  </div>
);

/** Four-point sparkle, centred on (x, y). */
export const Sparkle: React.FC<{ x: number; y: number; size: number; color?: string; rot?: number; o?: number }> = ({
  x,
  y,
  size,
  color = "#ffffff",
  rot = 0,
  o = 1,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="-50 -50 100 100"
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      opacity: o,
      transform: `rotate(${rot}deg)`,
      overflow: "visible",
      filter: `drop-shadow(0 0 ${size * 0.18}px ${color === "#ffffff" ? "rgba(255,255,255,0.9)" : rgba(color, 0.6)})`,
    }}
  >
    <path d="M0 -50 C 5 -14 14 -5 50 0 C 14 5 5 14 0 50 C -5 14 -14 5 -50 0 C -14 -5 -5 -14 0 -50 Z" fill={color} />
  </svg>
);

/**
 * The rocket's exhaust, from the nozzle (x1, y1) back to (x0, y0): a hot
 * peach flame at the nozzle, then soft white puffs that grow and fade away,
 * like a cartoon smoke trail.
 */
export const Trail: React.FC<{ x0: number; y0: number; x1: number; y1: number; w: number }> = ({ x0, y0, x1, y1, w }) => {
  const dx = x0 - x1;
  const dy = y0 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const id = `trail-${Math.round(x1)}-${Math.round(y1)}`;
  const N = 34;
  const puffs = Array.from({ length: N }, (_, k) => {
    const t = (k + 1) / N;
    const wob = Math.sin(k * 0.9) * w * 0.2 * t;
    return {
      x: x1 + dx * t + nx * wob,
      y: y1 + dy * t + ny * wob,
      r: w * (0.4 + 0.9 * t),
      o: Math.pow(1 - t, 1.25) * 0.9,
      c: k % 3 === 1 ? "#fff1e6" : k % 3 === 2 ? "#f3edff" : "#ffffff",
    };
  });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      <defs>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={w * 0.07} />
        </filter>
        <radialGradient id={`${id}-flame`} cx="0.25" cy="0.5" r="0.75">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset="0.45" stopColor="#ffc46b" />
          <stop offset="1" stopColor="#ff7a59" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g filter={`url(#${id}-soft)`}>
        {puffs
          .slice()
          .reverse()
          .map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={p.o} />
          ))}
      </g>
      <ellipse
        cx={x1 + ux * w * 0.55}
        cy={y1 + uy * w * 0.55}
        rx={w * 0.85}
        ry={w * 0.36}
        fill={`url(#${id}-flame)`}
        transform={`rotate(${ang} ${x1 + ux * w * 0.55} ${y1 + uy * w * 0.55})`}
      />
    </svg>
  );
};
