import React from "react";
import { interpolate } from "remotion";
import { cursorAt, CursorKey } from "../components/Cursor";
import { EASE, INTER, press, prog } from "../theme";
import { L } from "./config";

/** Soft light bloom (stage units). */
export const Glow: React.FC<{ x?: number; y?: number; size: number; color: string; opacity?: number; blur?: number }> = ({
  x = 0,
  y = 0,
  size,
  color,
  opacity = 1,
  blur = 60,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, ${color} 18%, transparent 68%)`,
      filter: `blur(${blur}px)`,
      opacity,
      pointerEvents: "none",
    }}
  />
);

/** Click ripple: a ring and a bloom spreading from the click point. */
export const Ripple: React.FC<{ frame: number; at: number; x: number; y: number; color?: string; size?: number }> = ({
  frame,
  at,
  x,
  y,
  color = L.blue,
  size = 360,
}) => {
  if (frame < at || frame > at + 40) return null;
  const p = prog(frame, at, at + 34, EASE.out);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          transform: `scale(${0.1 + p * 0.9})`,
          opacity: 1 - p,
        }}
      />
      <Glow x={x} y={y} size={size * 1.4} color={color} opacity={(1 - p) * 0.55} blur={40} />
    </>
  );
};

/** Pointing-hand cursor (like the reference) on a hand-drawn arc. */
export const Hand: React.FC<{ frame: number; keys: CursorKey[]; clicks?: number[]; opacity?: number; scale?: number }> = ({
  frame,
  keys,
  clicks = [],
  opacity = 1,
  scale = 1,
}) => {
  const { x, y } = cursorAt(frame, keys);
  const s = clicks.reduce((acc, c) => acc * interpolate(press(frame, c), [0.96, 1], [0.86, 1]), 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity, transform: `scale(${s * scale})`, transformOrigin: "0 0" }}>
      <svg
        width={58}
        height={64}
        viewBox="0 0 29 32"
        style={{ position: "absolute", left: -17, top: -3, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.22))" }}
      >
        <path
          d="M10.2 1.4c1.3 0 2.3 1 2.3 2.3v8h.4V10c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3v1.9h.4v-.9c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3v1.7h.3c.2-1.1 1.1-1.9 2.2-1.9 1.3 0 2.3 1 2.3 2.3v6.4c0 5.4-3.8 9.3-9.1 9.3h-2.7c-2.8 0-4.9-1.2-6.5-3.4l-4.7-6.6c-.8-1.1-.5-2.6.6-3.3 1-.7 2.3-.6 3.1.3l1.9 2V3.7c0-1.3 1-2.3 2.3-2.3z"
          fill="#fff"
          stroke="#111"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <path d="M12.9 17.5v5.2M17.2 17.5v5.2M21.5 17.5v5.2" stroke="#111" strokeWidth={1.4} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/** White glass card. */
export const Glass: React.FC<{ w: number; h: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  w,
  h,
  r = 28,
  style,
  children,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: r,
      background: "rgba(255,255,255,0.86)",
      backdropFilter: "blur(24px)",
      border: "1px solid rgba(255,255,255,0.9)",
      boxShadow: "0 40px 80px -30px rgba(15,23,42,0.28), 0 10px 30px -12px rgba(15,23,42,0.14)",
      position: "relative",
      overflow: "hidden",
      fontFamily: INTER,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * The MTC "M" as a vector stroke, drawn by `draw` (0 → 1). Traced from the
 * official app icon (public/mtc-icon.png): an italic M of rounded strokes.
 */
export const MStroke: React.FC<{ size: number; draw?: number; color?: string; glow?: number }> = ({ size, draw = 1, color = "#fff", glow = 0 }) => (
  <svg width={size} height={size * 0.62} viewBox="-12 0 100 62" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${18 * glow}px rgba(255,255,255,${0.9 * glow}))` : undefined }}>
    <path
      d="M8 54 L36 9 L38 54 L66 9 L68 54"
      fill="none"
      stroke={color}
      strokeWidth={13}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);

export const PhoneFrame: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => {
  const h = w * 2.08;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.16,
        background: "#0d0d10",
        padding: w * 0.035,
        boxSizing: "border-box",
        boxShadow: "0 60px 120px -40px rgba(11,69,255,0.45), 0 30px 60px -30px rgba(0,0,0,0.5), inset 0 0 0 2px #2a2a30",
        position: "relative",
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.13, overflow: "hidden", position: "relative", background: "#000" }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.03, left: "50%", width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: w, background: "#000" }} />
      </div>
    </div>
  );
};

export const BrowserFrame: React.FC<{ w: number; h: number; url: string; children: React.ReactNode }> = ({ w, h, url, children }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 22,
      background: "#fff",
      overflow: "hidden",
      boxShadow: "0 60px 120px -40px rgba(11,69,255,0.4), 0 20px 50px -20px rgba(15,23,42,0.3)",
      fontFamily: INTER,
      position: "relative",
    }}
  >
    <div style={{ height: 46, display: "flex", alignItems: "center", padding: "0 18px", gap: 8, borderBottom: `1px solid ${L.line}`, background: "#fbfbfd" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
      ))}
      <div
        style={{
          margin: "0 auto",
          height: 28,
          padding: "0 18px",
          borderRadius: 14,
          background: L.paper,
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 15,
          color: L.grey,
          fontWeight: 500,
        }}
      >
        <span style={{ fontSize: 12 }}>🔒</span>
        {url}
      </div>
    </div>
    <div style={{ position: "absolute", top: 46, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>{children}</div>
  </div>
);
