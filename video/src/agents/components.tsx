import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, INTER } from "../theme";
import { A, PRODUCT } from "./config";

/**
 * The master canvas is 1920 × 1080 and everything is positioned from its
 * center (origin 0,0). Cutdowns render the same canvas centered on a
 * narrower frame; key elements live inside the center 1080 × 1080 square.
 */
export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: width / 2, top: height / 2, width: 0, height: 0 }}>{children}</div>
    </AbsoluteFill>
  );
};

/** True for the 9:16 cutdown: headlines move into the free top/bottom bands. */
export const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

export const DarkBackground: React.FC = () => {
  const f = useCurrentFrame();
  const gx = 50 + Math.sin(f / 220) * 10;
  const gy = 40 + Math.cos(f / 260) * 8;
  return (
    <AbsoluteFill style={{ background: A.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${gx}% ${gy}%, rgba(124,92,255,0.16), transparent 70%),
            radial-gradient(50% 50% at ${100 - gx}% ${100 - gy}%, rgba(47,184,255,0.07), transparent 70%)`,
        }}
      />
      {/* Fine grid, very subtle */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${A.line} 1px, transparent 1px), linear-gradient(90deg, ${A.line} 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: "center center",
          opacity: 0.35,
          maskImage: "radial-gradient(70% 70% at 50% 50%, black, transparent)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Count from → to over ~1 s, ease-out. Never jumps in a single frame. */
export const countValue = (frame: number, start: number, from: number, to: number, dur = 60) =>
  Math.round(interpolate(frame, [start, start + dur], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out }));

export const Counter: React.FC<{ value: number; glow: number; done?: number; scale?: number }> = ({ value, glow, done = 0, scale = 1 }) => {
  // Red glow while tasks are open, turning green at zero.
  const r = Math.round(interpolate(done, [0, 1], [255, 47]));
  const g = Math.round(interpolate(done, [0, 1], [77, 209]));
  const b = Math.round(interpolate(done, [0, 1], [94, 137]));
  const c = `rgba(${r},${g},${b},`;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "16px 26px",
        borderRadius: 22,
        background: "rgba(21,25,35,0.92)",
        border: `1.5px solid ${c}${0.25 + 0.35 * glow})`,
        boxShadow: `0 0 ${50 * glow}px ${c}${0.45 * glow}), 0 0 ${120 * glow}px ${c}${0.18 * glow}), inset 0 0 20px ${c}${0.08 * glow})`,
        fontFamily: INTER,
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ width: 12, height: 12, borderRadius: 6, background: `${c}1)`, boxShadow: `0 0 12px ${c}0.9)` }} />
      <div style={{ fontSize: 22, fontWeight: 500, color: A.muted, whiteSpace: "nowrap" }}>Open tasks</div>
      <div style={{ fontSize: 46, fontWeight: 700, color: A.text, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em", minWidth: 84, textAlign: "right" }}>
        {value}
      </div>
    </div>
  );
};

export const TaskCard: React.FC<{ label: string; w?: number; small?: boolean }> = ({ label, w = 330, small }) => (
  <div
    style={{
      width: w,
      height: small ? 46 : 74,
      borderRadius: small ? 12 : 18,
      background: A.surface2,
      border: `1px solid ${A.line}`,
      boxShadow: "0 18px 40px -16px rgba(0,0,0,0.7)",
      display: "flex",
      alignItems: "center",
      gap: small ? 10 : 16,
      padding: small ? "0 14px" : "0 22px",
      boxSizing: "border-box",
      fontFamily: INTER,
    }}
  >
    <div style={{ width: small ? 16 : 22, height: small ? 16 : 22, borderRadius: small ? 5 : 7, border: `2px solid ${A.muted}`, flexShrink: 0 }} />
    <div style={{ fontSize: small ? 17 : 25, fontWeight: 600, color: A.text, whiteSpace: "nowrap" }}>{label}</div>
    {!small && <div style={{ marginLeft: "auto", fontSize: 16, fontWeight: 600, color: A.red, background: "rgba(255,77,94,0.12)", padding: "5px 10px", borderRadius: 8 }}>Due</div>}
  </div>
);

/** Logo mark: a rounded square with a check (drawn by `draw` 0 → 1). */
export const LogoMark: React.FC<{ size: number; draw?: number }> = ({ size, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="lm" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={A.accent2} />
        <stop offset="1" stopColor={A.accent} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={64} height={64} rx={18} fill="url(#lm)" />
    <rect x={14} y={16} width={36} height={6} rx={3} fill="#fff" opacity={0.35 * (1 - draw)} />
    <path
      d="M18 33 L28 43 L47 22"
      fill="none"
      stroke="#fff"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={50}
      strokeDashoffset={50 * (1 - draw)}
    />
  </svg>
);

export const Wordmark: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: size, color: A.text, letterSpacing: "-0.045em" }}>{PRODUCT}</div>
);
