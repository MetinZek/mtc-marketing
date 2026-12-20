import React from "react";
import { Easing, interpolate } from "remotion";
import { press } from "../theme";

export type CursorKey = { f: number; x: number; y: number };

// Ease in and out, with a tiny overshoot at the end so it settles like a hand.
const handEase = Easing.bezier(0.55, 0, 0.25, 1.08);

/** Position along a quadratic-bezier arc between keyframes. */
export const cursorAt = (frame: number, keys: CursorKey[]) => {
  if (frame <= keys[0].f) return { x: keys[0].x, y: keys[0].y };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame < b.f) {
      const t = handEase((frame - a.f) / (b.f - a.f));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      // Control point: midpoint pushed sideways by 15% of the distance.
      const cx = (a.x + b.x) / 2 + (-dy / dist) * dist * 0.15;
      const cy = (a.y + b.y) / 2 + (dx / dist) * dist * 0.15;
      const u = 1 - t;
      return {
        x: u * u * a.x + 2 * u * t * cx + t * t * b.x,
        y: u * u * a.y + 2 * u * t * cy + t * t * b.y,
      };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last.x, y: last.y };
};

export const Cursor: React.FC<{
  frame: number;
  keys: CursorKey[];
  clicks?: number[];
  opacity?: number;
  light?: boolean;
}> = ({ frame, keys, clicks = [], opacity = 1, light = false }) => {
  const { x, y } = cursorAt(frame, keys);
  const s = clicks.reduce((acc, c) => acc * interpolate(press(frame, c), [0.96, 1], [0.82, 1]), 1);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        opacity,
        transform: `scale(${s})`,
        transformOrigin: "0 0",
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.25))",
      }}
    >
      <svg width={44} height={60} viewBox="-2 -2 26 36" style={{ position: "absolute", left: -3, top: -3 }}>
        <path
          d="M0 0 L0 27 L6.6 20.6 L11.2 31.4 L16 29.4 L11.5 18.8 L20.6 18.8 Z"
          fill={light ? "#fff" : "#111"}
          stroke={light ? "#111" : "#fff"}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
