import React, { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, spring } from "remotion";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import { EASE } from "../theme";

export const FPS = 60;
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Spring 0 → 1 starting at `at` (damping ~14 gives the slight overshoot). */
export const sp = (f: number, at: number, damping = 14, stiffness = 140, mass = 0.9) =>
  spring({ frame: f - at, fps: FPS, config: { damping, stiffness, mass } });

/** Eased 0 → 1 between two frames. */
export const ease = (f: number, a: number, b: number, easing = EASE.inOut) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Exit 0 → 1, ease-in, faster than the entrance. */
export const out = (f: number, at: number, dur = 16) => ease(f, at, at + dur, EASE.in);

/** Endless idle motion so nothing ever fully stops. */
export const wave = (f: number, period: number, amp: number, phase = 0) =>
  Math.sin((f / period + phase) * Math.PI * 2) * amp;

/** 0 → 1 → 0 bump between two frames. */
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * ease(f, a, b, EASE.out));

/**
 * Monotone cubic spline through keyframes. Speed is continuous through every
 * key, so camera moves flow into each other instead of easing to a stop.
 */
export const spline = (f: number, keys: [number, number][]) => {
  const n = keys.length;
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n - 1][0]) return keys[n - 1][1];
  const xs = keys.map((k) => k[0]);
  const ys = keys.map((k) => k[1]);
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = ys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  let i = 0;
  while (f > xs[i + 1]) i++;
  const h = xs[i + 1] - xs[i];
  const t = (f - xs[i]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]
  );
};

/** Point on a quadratic curve from a to b, bowed sideways by `bow` (px). */
export const arc = (ax: number, ay: number, bx: number, by: number, t: number, bow: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy) || 1;
  const cx = (ax + bx) / 2 + (-dy / dist) * bow;
  const cy = (ay + by) / 2 + (dx / dist) * bow;
  const u = 1 - t;
  return { x: u * u * ax + 2 * u * t * cx + t * t * bx, y: u * u * ay + 2 * u * t * cy + t * t * by };
};

/** Measure text once the fonts are in, holding the render until then. */
export const useMeasure = (items: { text: string; font: string; ls?: number }[]) => {
  const [res, setRes] = useState<number[] | null>(null);
  const [handle] = useState(() => delayRender("Measuring text"));
  useEffect(() => {
    let alive = true;
    Promise.all(items.map((it) => document.fonts.load(it.font, it.text))).then(() => {
      if (!alive) return;
      const ctx = document.createElement("canvas").getContext("2d")!;
      setRes(
        items.map((it) => {
          ctx.font = it.font;
          (ctx as unknown as { letterSpacing: string }).letterSpacing = `${it.ls ?? 0}px`;
          return ctx.measureText(it.text).width;
        }),
      );
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
    // Measured once per mount: the text never changes during a render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return res;
};

/** Element centered on (x, y), with the usual animatable bits. */
export const Place: React.FC<{
  x: number;
  y: number;
  o?: number;
  s?: number;
  rot?: number;
  blur?: number;
  z?: number;
  children?: React.ReactNode;
}> = ({ x, y, o = 1, s = 1, rot = 0, blur = 0, z, children }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: z }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
          opacity: Math.min(1, o),
          filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const GLASS_FILL =
  "linear-gradient(145deg, rgba(255,255,255,0.21) 0%, rgba(255,255,255,0.08) 40%, rgba(72,48,232,0.24) 100%)";
const GLASS_SHADOW = "0 34px 80px -24px rgba(6,14,110,0.6), inset 0 1px 0 rgba(255,255,255,0.32)";
const BORDER =
  "linear-gradient(150deg, rgba(255,255,255,0.9), rgba(255,255,255,0.24) 38%, rgba(255,255,255,0.12) 68%, rgba(255,255,255,0.5))";

/** Frosted glass card, as in the reference: bright top-left, deep indigo bottom-right. */
export const Glass: React.FC<{
  w: number;
  h: number;
  r?: number;
  sweep?: number;
  lift?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ w, h, r = 36, sweep = 0, lift = 0, style, children }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: r, ...style }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: r, background: GLASS_FILL, boxShadow: GLASS_SHADOW, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(90% 120% at 0% 0%, rgba(255,255,255,${0.2 + lift * 0.2}), rgba(255,255,255,0) 62%)`,
        }}
      />
      {lift > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${lift * 0.16})` }} />}
      {sweep > 0 && sweep < 1 && (
        <div
          style={{
            position: "absolute",
            top: "-60%",
            height: "220%",
            width: Math.max(140, w * 0.22),
            left: -w * 0.35 + sweep * w * 1.7,
            transform: "rotate(22deg)",
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.17), rgba(255,255,255,0))",
          }}
        />
      )}
    </div>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: r,
        padding: 1.6,
        background: BORDER,
        WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    />
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

/** Round icon badge. `fill` 0 → 1 turns it from glass to solid white. */
export const IconCircle: React.FC<{ size: number; fill?: number; glow?: number; children?: React.ReactNode }> = ({
  size,
  fill = 0,
  glow = 0,
  children,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      position: "relative",
      boxSizing: "border-box",
      border: `1.6px solid rgba(255,255,255,${0.5 + fill * 0.5})`,
      background: `linear-gradient(145deg, rgba(255,255,255,${0.3 + fill * 0.7}), rgba(255,255,255,${0.07 + fill * 0.88}))`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 12px 26px -10px rgba(6,14,110,0.55)${
        glow > 0 ? `, 0 0 ${40 * glow}px rgba(255,255,255,${0.55 * glow})` : ""
      }`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

export const Ic: React.FC<{ I: PhIcon; size: number; color?: string }> = ({ I, size, color = "#fff" }) => (
  <I size={size} weight="fill" color={color} style={{ filter: "drop-shadow(0 2px 6px rgba(6,14,110,0.25))" }} />
);

/** Junction dot with a halo, like the connectors in the reference. */
export const Dot: React.FC<{ x: number; y: number; s?: number; o?: number; size?: number }> = ({ x, y, s = 1, o = 1, size = 16 }) =>
  s <= 0.001 || o <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o, transform: `scale(${s})` }}>
      <div
        style={{
          position: "absolute",
          left: -size * 1.6,
          top: -size * 1.6,
          width: size * 3.2,
          height: size * 3.2,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0) 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 0 14px rgba(255,255,255,0.9)",
        }}
      />
    </div>
  );

/** Straight connector from (x1, y1) toward (x2, y2), drawn to `p`. Axis-aligned. */
export const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; p?: number; w?: number; o?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  p = 1,
  w = 3,
  o = 1,
}) => {
  if (p <= 0.001 || o <= 0.001) return null;
  const x = lerp(x1, x2, p);
  const y = lerp(y1, y2, p);
  const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  const left = vertical ? x1 - w / 2 : Math.min(x1, x);
  const top = vertical ? Math.min(y1, y) : y1 - w / 2;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: vertical ? w : Math.abs(x - x1),
        height: vertical ? Math.abs(y - y1) : w,
        borderRadius: w,
        background: "rgba(255,255,255,0.94)",
        boxShadow: "0 0 12px rgba(255,255,255,0.35)",
        opacity: o,
      }}
    />
  );
};

/**
 * Kinetic words: each word rises from behind its line, a few frames after the
 * previous one, and leaves upward, faster than it came in.
 */
export const Words: React.FC<{
  lines: readonly string[];
  f: number;
  inAt: number;
  outAt?: number;
  size: number;
  family: string;
  weight: number;
  color?: string;
  lh?: number;
  ls?: number;
  stagger?: number;
  align?: "left" | "center";
  shadow?: string;
  upper?: boolean;
}> = ({ lines, f, inAt, outAt, size, family, weight, color = "#fff", lh = 0.94, ls = -0.02, stagger = 3, align = "left", shadow, upper }) => {
  let k = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            display: "flex",
            gap: size * 0.24,
            overflow: "hidden",
            paddingTop: size * 0.12,
            marginTop: li === 0 ? -size * 0.12 : -size * 0.12 + size * (lh - 1),
            paddingBottom: size * 0.08,
            marginBottom: -size * 0.08,
            paddingRight: size * 0.1,
            marginRight: -size * 0.1,
          }}
        >
          {line.split(" ").map((word, wi) => {
            const idx = k++;
            const e = sp(f, inAt + idx * stagger, 15, 150);
            const x = outAt === undefined ? 0 : out(f, outAt + idx * 2, 13);
            const y = (1 - e) * size * 1.05 - x * size * 0.95;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  fontFamily: family,
                  fontWeight: weight,
                  fontSize: size,
                  lineHeight: 1,
                  letterSpacing: `${ls}em`,
                  color,
                  whiteSpace: "pre",
                  textTransform: upper ? "uppercase" : undefined,
                  transform: `translateY(${y}px)`,
                  opacity: cl(e * 1.6) * (1 - x),
                  filter: (1 - e) * 6 + x * 5 > 0.1 ? `blur(${(1 - cl(e)) * 6 + x * 5}px)` : undefined,
                  textShadow: shadow,
                  fontFeatureSettings: '"tnum" 1',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
