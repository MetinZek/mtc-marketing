import React from "react";
import { Easing, Img, interpolate, interpolateColors, spring, staticFile, useVideoConfig } from "remotion";
import { cursorAt, CursorKey } from "../components/Cursor";
import { INTER } from "../theme";
import { C, FPS, PhotoInfo } from "./config";
export { quad } from "./geom";

export { INTER };
export type { CursorKey };

// ---------------------------------------------------------------- math ----
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const EZ = {
  /** After Effects "easy ease". */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.42, 0, 0.2, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.55, 0, 0.75, 0.2),
  /** Whip zoom: hard acceleration, long settle. */
  whip: Easing.bezier(0.85, 0, 0.1, 1),
};

/** Eased 0 → 1 between two frames. */
export const ease = (f: number, a: number, b: number, e: (t: number) => number = EZ.inOut) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Spring 0 → 1 from `at` (damping ~14 = a slight overshoot). */
export const sp = (f: number, at: number, damping = 14, stiffness = 150, mass = 0.9) =>
  spring({ frame: Math.min(f - at, 600), fps: FPS, config: { damping, stiffness, mass } });

export const wave = (f: number, period: number, amp: number, phase = 0) => Math.sin((f / period + phase) * Math.PI * 2) * amp;

/** 0 → 1 → 0 between two frames. */
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * ease(f, a, b, EZ.soft));

/** Click press: 1 → 0.96 → 1 over ~8 frames. */
export const press = (f: number, at: number, depth = 0.04) =>
  1 - depth * interpolate(f, [at, at + 3, at + 9], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EZ.inOut });

export const mix = (f: number, a: number, b: number, from: string, to: string) =>
  interpolateColors(cl((f - a) / (b - a)), [0, 1], [from, to]);

export const rgba = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/**
 * Monotone cubic spline through keyframes: speed stays continuous through
 * every key, so one camera move flows into the next.
 */
export const spline = (f: number, keys: [number, number][]) => {
  const n = keys.length;
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n - 1][0]) return keys[n - 1][1];
  const xs = keys.map((k) => k[0]);
  const ys = keys.map((k) => k[1]);
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = ys.map((_, i) => (i === 0 ? 0 : i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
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
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
};

/** Camera track: x, y, zoom splines. Keys are [frame, x, y, zoom]. */
export type CamKey = [number, number, number, number];
export const track = (f: number, keys: CamKey[]) => ({
  x: spline(f, keys.map((k) => [k[0], k[1]] as [number, number])),
  y: spline(f, keys.map((k) => [k[0], k[2]] as [number, number])),
  // Zoom is interpolated in log space so pushes feel even.
  z: Math.exp(spline(f, keys.map((k) => [k[0], Math.log(k[3])] as [number, number]))),
});

/** Keyframed camera with an easing per segment, like After Effects. */
export type Key = { f: number; x: number; y: number; z: number; e?: (t: number) => number };
export const keyed = (f: number, keys: Key[]) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (f <= b.f) {
      const t = (b.e ?? EZ.inOut)((f - a.f) / (b.f - a.f));
      return { f, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)) };
    }
  }
  return keys[keys.length - 1];
};

/** Endless drift layered on any camera, so nothing ever fully stops. */
export const alive = (f: number, k: { x: number; y: number; z: number }, amt = 1) => ({
  x: k.x + wave(f, 420, 5 * amt),
  y: k.y + wave(f, 560, 4 * amt, 0.3),
  z: k.z * (1 + wave(f, 700, 0.006 * amt)),
});

// --------------------------------------------------------------- layout ----
/**
 * The world is designed around (0, 0) at the centre of a 1920 × 1080 frame.
 * In 9:16 the centre sits in the middle of the Instagram Reels safe zone
 * (14% top, 35% bottom clear), and the camera keys adapt per format.
 */
export const useFmt = () => {
  const { width, height } = useVideoConfig();
  const v = height > width;
  return { v, W: width, H: height, cx: width / 2, cy: v ? Math.round(height * 0.395) : height / 2 };
};

/** One camera: puts world point (x, y) at the frame's focus, scaled by z. */
export const World: React.FC<{
  x: number;
  y: number;
  z: number;
  rot?: number;
  blur?: number;
  o?: number;
  children: React.ReactNode;
}> = ({ x, y, z, rot = 0, blur = 0, o = 1, children }) => {
  const { cx, cy } = useFmt();
  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        width: 0,
        height: 0,
        opacity: o,
        transform: `scale(${z}) rotate(${rot}deg) translate(${-x}px, ${-y}px)`,
        filter: blur > 0.15 ? `blur(${blur / z}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

/** Element centred on (x, y) in world units. */
export const At: React.FC<{
  x: number;
  y: number;
  s?: number;
  o?: number;
  rot?: number;
  blur?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x, y, s = 1, o = 1, rot = 0, blur = 0, style, children }) => {
  if (o <= 0.002) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
          opacity: Math.min(1, o),
          filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Full-frame photo, cover-fitted to either format. The photo's focus point
 * (fx, fy, fractions) sits as close to the frame centre as the crop allows.
 * Children are laid out in photo pixels, on top of the photo.
 */
export const Photo: React.FC<{
  photo: PhotoInfo;
  z?: number;
  x?: number;
  y?: number;
  o?: number;
  fx?: number;
  fy?: number;
  origin?: [number, number];
  children?: React.ReactNode;
}> = ({ photo, z = 1, x = 0, y = 0, o = 1, fx = 0.5, fy = 0.5, origin, children }) => {
  const { W, H } = useFmt();
  if (o <= 0.002) return null;
  const fit = photoFit(photo, W, H, fx, fy);
  const [ox, oy] = origin ?? [W / 2, H / 2];
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(1, o),
        transform: `translate(${x}px, ${y}px) scale(${z})`,
        transformOrigin: `${ox}px ${oy}px`,
      }}
    >
      <Img src={staticFile(photo.src)} style={{ position: "absolute", left: fit.left, top: fit.top, width: fit.w, height: fit.h }} />
      {children && (
        <div style={{ position: "absolute", left: fit.left, top: fit.top, width: photo.w, height: photo.h, transform: `scale(${fit.s})`, transformOrigin: "0 0" }}>
          {children}
        </div>
      )}
    </div>
  );
};

/** Where a cover-fitted photo lands in a W × H frame (px), and its scale. */
export const photoFit = (photo: PhotoInfo, W: number, H: number, fx = 0.5, fy = 0.5) => {
  const s = Math.max(W / photo.w, H / photo.h);
  const w = photo.w * s;
  const h = photo.h * s;
  return { s, w, h, left: cl(W / 2 - fx * w, W - w, 0), top: cl(H / 2 - fy * h, H - h, 0) };
};

/** A photo slot: the client's photo, or a soft gradient stand-in until it arrives. */
export const PhotoSlot: React.FC<{
  photo: PhotoInfo | null;
  standIn: string;
  z?: number;
  x?: number;
  y?: number;
  o?: number;
  blur?: number;
  fx?: number;
  fy?: number;
}> = ({ photo, standIn, z = 1, x = 0, y = 0, o = 1, blur = 0, fx, fy }) => {
  if (o <= 0.002) return null;
  const f = blur > 0.2 ? `blur(${blur}px)` : undefined;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, o), filter: f, overflow: "hidden" }}>
      {photo ? (
        <Photo photo={photo} z={z} x={x} y={y} fx={fx} fy={fy} />
      ) : (
        <div style={{ position: "absolute", inset: -80, background: standIn, transform: `translate(${x}px, ${y}px) scale(${z})` }} />
      )}
    </div>
  );
};

/** Soft radial light. No CSS blur: a gradient is cheaper and smoother. */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number; sy?: number }> = ({
  x,
  y,
  r,
  color,
  o = 1,
  sy = 1,
}) =>
  o <= 0.002 ? null : (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r * sy,
        width: r * 2,
        height: r * 2 * sy,
        borderRadius: "50%",
        opacity: Math.min(1, o),
        background: `radial-gradient(closest-side, ${rgba(color, 0.95)} 0%, ${rgba(color, 0.55)} 30%, ${rgba(color, 0.18)} 62%, ${rgba(
          color,
          0,
        )} 100%)`,
        pointerEvents: "none",
      }}
    />
  );

/** Full-frame flat wash (screen space). */
export const Wash: React.FC<{ color: string; o: number; style?: React.CSSProperties }> = ({ color, o, style }) =>
  o <= 0.002 ? null : <div style={{ position: "absolute", inset: 0, background: color, opacity: Math.min(1, o), ...style }} />;

// -------------------------------------------------------------- cursors ----
export const cursor = cursorAt;

/** macOS-style pointing hand. (x, y) is the fingertip. */
export const Hand: React.FC<{ x: number; y: number; s?: number; o?: number; rot?: number }> = ({ x, y, s = 1, o = 1, rot = 0 }) =>
  o <= 0.002 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: Math.min(1, o), transform: `scale(${s}) rotate(${rot}deg)` }}>
      <svg
        width={60}
        height={66}
        viewBox="0 0 29 32"
        style={{ position: "absolute", left: -21, top: -3, overflow: "visible", filter: "drop-shadow(0 5px 8px rgba(0,0,0,0.22))" }}
      >
        <path
          d="M10.2 1.4c1.3 0 2.3 1 2.3 2.3v8h.4V10c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3v1.9h.4v-.9c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3v1.7h.3c.2-1.1 1.1-1.9 2.2-1.9 1.3 0 2.3 1 2.3 2.3v6.4c0 5.4-3.8 9.3-9.1 9.3h-2.7c-2.8 0-4.9-1.2-6.5-3.4l-4.7-6.6c-.8-1.1-.5-2.6.6-3.3 1-.7 2.3-.6 3.1.3l1.9 2V3.7c0-1.3 1-2.3 2.3-2.3z"
          fill="#fff"
          stroke="#111"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path d="M12.9 17.6v5.1M17.2 17.6v5.1M21.5 17.6v5.1" stroke="#111" strokeWidth={1.3} strokeLinecap="round" />
      </svg>
    </div>
  );

/** macOS-style arrow. (x, y) is the tip. */
export const Arrow: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) =>
  o <= 0.002 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: Math.min(1, o), transform: `scale(${s})` }}>
      <svg width={40} height={56} viewBox="-2 -2 26 36" style={{ position: "absolute", left: -2, top: -2, overflow: "visible", filter: "drop-shadow(0 5px 8px rgba(0,0,0,0.25))" }}>
        <path d="M0 0 L0 26.5 L6.4 20.3 L10.9 30.9 L15.6 28.9 L11.2 18.5 L20 18.5 Z" fill="#111" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
    </div>
  );

/** Thin ring that spreads from a click. */
export const Ring: React.FC<{ f: number; at: number; x: number; y: number; r?: number; color?: string; w?: number }> = ({
  f,
  at,
  x,
  y,
  r = 70,
  color = C.blue,
  w = 3,
}) => {
  if (f < at || f > at + 30) return null;
  const p = ease(f, at, at + 30, EZ.out);
  const rr = r * (0.25 + 0.75 * p);
  return (
    <div
      style={{
        position: "absolute",
        left: x - rr,
        top: y - rr,
        width: rr * 2,
        height: rr * 2,
        borderRadius: "50%",
        border: `${w}px solid ${color}`,
        opacity: (1 - p) * 0.8,
        boxSizing: "border-box",
      }}
    />
  );
};

// ----------------------------------------------------------------- type ----
/**
 * Word-by-word typing, like the reference: each word lands in the brand
 * colour, then settles into the text colour. "\n" breaks the line.
 */
export const Typed: React.FC<{
  text: string;
  f: number;
  at: number;
  every: number;
  size: number;
  weight?: number;
  color?: string;
  fresh?: string;
  hold?: number;
  fadeFor?: number;
  lh?: number;
  ls?: number;
  caret?: boolean;
  align?: "left" | "center";
  style?: React.CSSProperties;
}> = ({
  text,
  f,
  at,
  every,
  size,
  weight = 400,
  color = C.ink,
  fresh = C.blue,
  hold = 6,
  fadeFor = 14,
  lh = 1.35,
  ls = -0.01,
  caret = false,
  align = "left",
  style,
}) => {
  const tokens = text.split(" ").filter((t) => t.length > 0);
  let wi = 0;
  const total = tokens.filter((t) => t !== "\n").length;
  const shown = cl(Math.floor((f - at) / every) + 1, 0, total);
  const typing = f >= at - 4 && f < at + total * every + 24;
  const blink = Math.floor(f / 16) % 2 === 0 || f < at + total * every;
  return (
    <div
      style={{
        fontFamily: INTER,
        fontSize: size,
        fontWeight: weight,
        lineHeight: lh,
        letterSpacing: `${ls}em`,
        color,
        textAlign: align,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {caret && typing && shown === 0 && blink && (
        <span
          style={{
            display: "inline-block",
            width: Math.max(2, size * 0.06),
            height: size * 0.95,
            borderRadius: 2,
            background: fresh,
            verticalAlign: "-0.15em",
            marginRight: -Math.max(2, size * 0.06),
          }}
        />
      )}
      {tokens.map((t, i) => {
        if (t === "\n") return <br key={i} />;
        const idx = wi++;
        const age = f - (at + idx * every);
        const o = cl(age / 3);
        const rise = (1 - EZ.out(cl(age / 8))) * 0.16;
        const col = age < hold ? fresh : interpolateColors(cl((age - hold) / fadeFor), [0, 1], [fresh, color]);
        const last = idx === shown - 1;
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", opacity: o, transform: `translateY(${rise}em)`, color: col, position: "relative" }}>
              {t}
              {caret && typing && last && blink && (
                <span
                  style={{
                    position: "absolute",
                    right: -size * 0.12,
                    top: "12%",
                    width: Math.max(2, size * 0.06),
                    height: "80%",
                    borderRadius: 2,
                    background: fresh,
                  }}
                />
              )}
            </span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ the brand ----
// The MTC "M", traced from the official app icon (public/mtc-icon.png):
// one zig-zag stroke with round caps — four capsules.
export const M_PTS: [number, number][] = [
  [203, 667],
  [481, 357],
  [495, 667],
  [779, 357],
  [779.5, 668],
];
export const M_R = 53.5;
export const M_BOX = { x: 149.5, y: 303.5, w: 683.5, h: 418 };
const MCX = M_BOX.x + M_BOX.w / 2;
const MCY = M_BOX.y + M_BOX.h / 2;

/** The four strokes of the M, in M units around the glyph centre. */
export const M_PIECES = M_PTS.slice(0, -1).map(([ax, ay], i) => {
  const [bx, by] = M_PTS[i + 1];
  return {
    x: (ax + bx) / 2 - MCX,
    y: (ay + by) / 2 - MCY,
    len: Math.hypot(bx - ax, by - ay),
    ang: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI,
  };
});

/** Static M glyph, `h` px tall. */
export const MGlyph: React.FC<{ h: number; color?: string }> = ({ h, color = "#fff" }) => (
  <svg width={(h * M_BOX.w) / M_BOX.h} height={h} viewBox={`${M_BOX.x} ${M_BOX.y} ${M_BOX.w} ${M_BOX.h}`} style={{ display: "block", overflow: "visible" }}>
    <polyline
      points={M_PTS.map((p) => p.join(",")).join(" ")}
      fill="none"
      stroke={color}
      strokeWidth={M_R * 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** App icon: white M on the brand blue. */
export const MIcon: React.FC<{ size: number; r?: number; style?: React.CSSProperties }> = ({ size, r, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: r ?? size * 0.28,
      background: `linear-gradient(155deg, ${C.sky} 0%, ${C.blue} 62%, ${C.deep} 100%)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35)`,
      ...style,
    }}
  >
    <MGlyph h={size * 0.4} />
  </div>
);

/** Phosphor-style stroke check, drawn by `p` (0 → 1). */
export const Check: React.FC<{ size: number; p?: number; color?: string; w?: number }> = ({ size, p = 1, color = "#fff", w = 2.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible" }}>
    <path
      d="M5 12.5 L10 17.2 L19 7.5"
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - cl(p)}
    />
  </svg>
);

export const Emoji: React.FC<{ name: "rocket" | "waving-hand" | "eyes"; size: number; style?: React.CSSProperties }> = ({ name, size, style }) => (
  <Img src={staticFile(`hire/${name}.webp`)} style={{ width: size, height: size, display: "inline-block", verticalAlign: "-0.18em", ...style }} />
);
