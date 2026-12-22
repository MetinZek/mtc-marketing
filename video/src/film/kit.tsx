import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolateColors, useVideoConfig } from "remotion";
import { Photo, PhotoGround } from "../design/story/photo";
import { cl, ease, EZ, lerp, sp, wave } from "../hire/kit";

export { cl, ease, EZ, lerp, sp, spline, wave } from "../hire/kit";

/*
 * The film's motion language, measured on the client's reference frame by frame:
 *  - the camera moves in speed ramps: it stirs, rushes for a few frames, lands long and soft,
 *  - a scene changes in the middle of a rush, and both sides of the change go the same way,
 *  - the next ramp stirs while the last one is still landing, so nothing ever stands still,
 *  - nothing goes in a straight line: camera, hand and cards all travel on arcs,
 *  - things land with a tilt and swing back; words arrive one by one in an accent colour.
 */

/** Slow start, quick middle, long soft landing: for the small moves inside a scene. */
export const CAM = Easing.bezier(0.66, 0, 0.16, 1);

/** The camera's speed ramp. At its peak it is eight times quicker than on average. */
export const RAMP = Easing.bezier(0.84, 0, 0.08, 1);
const RUSH = 0.468; // where in the ramp that peak is

/** A ramp that is quickest on frame `at` and lasts `d` frames, 0 → 1. */
export const ramp = (f: number, at: number, d = 104) => ease(f, at - d * RUSH, at + d * (1 - RUSH), RAMP);
/** The frames on which that ramp stirs and comes to rest. */
export const span = (at: number, d = 104): [number, number] => [Math.floor(at - d * RUSH), Math.ceil(at + d * (1 - RUSH))];

/** How a hand travels: off slowly, quick on the way, settling a touch past the spot. */
export const HAND = Easing.bezier(0.55, 0, 0.16, 1.18);

/** Comes in leaning over by `deg`; from frame `at` it swings upright and a little past, less each time. */
export const lean = (f: number, at: number, deg: number) => deg * (1 - (f < at ? 0 : sp(f, at, 6, 90, 1)));

/** 1 → 0.92 → 1.02 → 1: the reference's click. */
export const click = (f: number, at: number, depth = 0.08) => {
  const d = f - at;
  if (d < 0) return 1;
  if (d < 7) return 1 - depth * EZ.inOut(d / 7);
  return 1 - depth * (1 - sp(d - 7, 0, 9, 170, 0.8));
};

/** Speed of a move, in units per frame. */
export const speed = (fn: (f: number) => number, f: number) => fn(f + 0.5) - fn(f - 0.5);

/** Directional motion blur (px of standard deviation on each axis). */
export const Smear: React.FC<{ bx?: number; by?: number; children: React.ReactNode }> = ({ bx = 0, by = 0, children }) => {
  const id = `smear${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const x = Math.min(34, Math.abs(bx));
  const y = Math.min(34, Math.abs(by));
  const on = x > 0.5 || y > 0.5;
  return (
    <>
      {on && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
    </>
  );
};

/** A camera: frame point (ax, ay) looks at design point (x, y), z times closer. */
export const Look: React.FC<{ x: number; y: number; z: number; ax: number; ay: number; rot?: number; o?: number; children: React.ReactNode }> = ({ x, y, z, ax, ay, rot = 0, o = 1, children }) => (
  <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${ax}px, ${ay}px) rotate(${rot}deg) scale(${z}) translate(${-x}px, ${-y}px)`, opacity: o }}>{children}</AbsoluteFill>
);

/**
 * Places something centred on (x, y), on a layer of its own drawn at twice the
 * size. Without it the browser lines text up with whole pixels, and a slow move
 * ticks along pixel by pixel; the layer glides at any fraction. `ax`, `ay` pick
 * the anchor (0 = left / top). `q` turns off (null) for extreme close-ups, where
 * the layer would go soft.
 */
export const Put: React.FC<{
  x: number;
  y: number;
  rot?: number;
  s?: number;
  ax?: number;
  ay?: number;
  q?: number | null;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x, y, rot = 0, s = 1, ax = 0.5, ay = 0.5, q = 2, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: "max-content",
      transformOrigin: "0 0",
      willChange: q ? "transform" : undefined,
      transform: `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) rotate(${rot.toFixed(4)}deg) scale(${(s / (q ?? 1)).toFixed(5)}) translate(${-ax * 100}%, ${-ay * 100}%)`,
      ...style,
    }}
  >
    <div style={{ zoom: q ?? 1 }}>{children}</div>
  </div>
);

/** The pointing hand, its fingertip on (x, y). `hold` (0–1) shows the spot it is holding on to, in white over a photo. */
export const Pointer: React.FC<{ x: number; y: number; s: number; o: number; rot?: number; hold?: number; white?: boolean }> = ({ x, y, s, o, rot = -6, hold = 0, white = false }) =>
  o <= 0.002 ? null : (
    <Put x={x} y={y} s={s} rot={rot} ax={0} ay={0} style={{ opacity: o }}>
      <div style={{ width: 1, height: 1, position: "relative" }}>
        {hold > 0 && (
          <div
            style={{
              position: "absolute",
              left: -27,
              top: -25,
              width: 54,
              height: 54,
              borderRadius: "50%",
              background: white ? "rgba(255,255,255,0.4)" : "rgba(74,158,255,0.28)",
              boxShadow: white ? "inset 0 0 0 2px rgba(255,255,255,0.85)" : "inset 0 0 0 2px rgba(74,158,255,0.55)",
              opacity: hold,
              transform: `scale(${lerp(0.35, 1, hold)})`,
            }}
          />
        )}
        <svg width={66} height={72} viewBox="0 0 33 36" style={{ position: "absolute", left: -24.6, top: -4, overflow: "visible", filter: "drop-shadow(0 6px 9px rgba(10,20,50,0.26))" }}>
          <path
            d="M12.3 2C13.9 2 15.1 3.3 15.1 4.9V13C15.3 11.4 16.4 10.4 17.8 10.4C19.3 10.4 20.4 11.5 20.4 13V13.9C20.7 12.5 21.7 11.6 23 11.6C24.5 11.6 25.6 12.7 25.6 14.2V15.2C25.9 14.1 26.8 13.4 27.9 13.4C29.4 13.4 30.5 14.6 30.5 16.1V22.6C30.5 28.6 26.3 32.8 20.5 32.8H18.3C15 32.8 12.6 31.5 10.7 28.9L4.1 20.1C3.1 18.8 3.4 17 4.7 16.1C5.9 15.3 7.5 15.5 8.5 16.6L9.5 17.7V4.9C9.5 3.3 10.7 2 12.3 2Z"
            fill="#ffffff"
            stroke="#101114"
            strokeWidth={1.55}
            strokeLinejoin="round"
          />
          <path d="M15.1 13V18.6M20.4 13.9V18.8M25.6 15.2V19.2" stroke="#101114" strokeWidth={1.4} strokeLinecap="round" />
        </svg>
      </div>
    </Put>
  );

/** Zoom steps feel even when they are spaced in log space. */
export const zoom = (a: number, b: number, t: number) => Math.exp(lerp(Math.log(a), Math.log(b), t));

export type View = { x: number; y: number; z: number };
export type Rig = View & { rot: number };
/** From one framing to another, however deep the zoom, with the target keeping its course. */
export const dolly = (a: View, b: View, t: number): View => {
  const z = zoom(a.z, b.z, t);
  const u = Math.abs(a.z - b.z) < 1e-6 ? t : (1 / a.z - 1 / z) / (1 / a.z - 1 / b.z);
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z };
};

/**
 * One move of the camera: a ramp to the next framing. `swing` is how far it swings
 * out on the way, in frame pixels; `roll` how far it leans over while it does, in
 * degrees; `rot` turns it for good.
 */
export type Move = Partial<View> & { at: number; d?: number; swing?: [number, number]; roll?: number; rot?: number };

/** A camera that flows through its moves. They overlap: each stirs while the one before is still landing. */
export const rig = (f: number, from: View, moves: Move[]): Rig => {
  const cam = { x: from.x, y: from.y, rot: 0 };
  let a = from;
  let turned = 0;
  let depth = Math.log(from.z);
  let sx = 0;
  let sy = 0;
  for (const m of moves) {
    const b = { x: m.x ?? a.x, y: m.y ?? a.y, z: m.z ?? a.z };
    const t = ramp(f, m.at, m.d);
    const arc = Math.sin(Math.PI * t);
    const now = dolly(a, b, t);
    cam.x += now.x - a.x;
    cam.y += now.y - a.y;
    depth += Math.log(now.z / a.z);
    sx += (m.swing?.[0] ?? 0) * arc;
    sy += (m.swing?.[1] ?? 0) * arc;
    cam.rot += (m.roll ?? 0) * arc + ((m.rot ?? turned) - turned) * t;
    turned = m.rot ?? turned;
    a = b;
  }
  const z = Math.exp(depth);
  return { x: cam.x + sx / z, y: cam.y + sy / z, z, rot: cam.rot };
};

/** What a camera at rest still does: it floats along a slow loop. `W` is the frame's width. */
export const float = (cam: Rig, f: number, W: number, amt = 1): Rig => ({
  x: cam.x + ((wave(f, 410, 0.0042) + wave(f, 267, 0.0018, 0.3)) * W * amt) / cam.z,
  y: cam.y + ((wave(f, 350, 0.0036, 0.25) + wave(f, 233, 0.0016, 0.6)) * W * amt) / cam.z,
  z: cam.z * (1 + wave(f, 590, 0.005, 0.1) * amt),
  rot: cam.rot + wave(f, 470, 0.2, 0.4) * amt,
});

/** A push that goes on under everything else, from frame `a` to `b`: 1 → 1 + `by`. */
export const creep = (f: number, a: number, b: number, by: number) => Math.pow(1 + by, ease(f, a, b, Easing.bezier(0.37, 0, 0.63, 1)));

export type Point = { x: number; y: number };
/** Where a camera shows a point, in a frame `W` × `H`. */
export const seen = (p: Point, cam: Rig, W: number, H: number): Point => {
  const a = (cam.rot * Math.PI) / 180;
  const x = (p.x - cam.x) * cam.z;
  const y = (p.y - cam.y) * cam.z;
  return { x: W / 2 + x * Math.cos(a) - y * Math.sin(a), y: H / 2 + x * Math.sin(a) + y * Math.cos(a) };
};

/** Part of the way from a to b, on an arc that swings out by `bow` of the distance. */
export const bend = (a: Point, b: Point, t: number, bow = 0.16): Point => {
  const s = bow * Math.sin(Math.PI * cl(t));
  return { x: lerp(a.x, b.x, t) - (b.y - a.y) * s, y: lerp(a.y, b.y, t) + (b.x - a.x) * s };
};

/** Watches a moving point the way a camera operator does: a little late, and smoother. */
export const follow = (at: (f: number) => Point, f: number, lag = 10): Point => {
  let x = 0;
  let y = 0;
  let sum = 0;
  for (let d = 0; d < lag * 4; d++) {
    const w = (d + 0.5) * Math.exp((-2 * d) / lag);
    const p = at(f - d);
    x += p.x * w;
    y += p.y * w;
    sum += w;
  }
  return { x: x / sum, y: y / sum };
};

/** A rounded box in the frame: its centre, its size, its corner. */
export type Box = { x: number; y: number; w: number; h: number; r: number };
export const mixBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: zoom(a.w, b.w, t), h: zoom(a.h, b.h, t), r: lerp(a.r, b.r, t) });

/**
 * A whole shot seen through a rounded window. The shot is drawn `s` times its size
 * around the window's centre, so it goes away and comes closer together with it.
 */
export const Window: React.FC<{ box: Box; s: number; o?: number; blur?: number; bg?: string; children: React.ReactNode }> = ({ box, s, o = 1, blur = 0, bg, children }) => {
  const { width: W, height: H } = useVideoConfig();
  const l = box.x - box.w / 2;
  const t = box.y - box.h / 2;
  return (
    <AbsoluteFill
      style={{
        background: bg,
        opacity: o,
        clipPath: `inset(${t.toFixed(2)}px ${(W - l - box.w).toFixed(2)}px ${(H - t - box.h).toFixed(2)}px ${l.toFixed(2)}px round ${Math.max(0, box.r).toFixed(2)}px)`,
      }}
    >
      <AbsoluteFill
        style={{ transformOrigin: "0 0", transform: `translate(${(box.x - (W / 2) * s).toFixed(3)}px, ${(box.y - (H / 2) * s).toFixed(3)}px) scale(${s.toFixed(5)})`, filter: blur > 0.3 ? `blur(${(blur / s).toFixed(2)}px)` : undefined }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A full-bleed photo under a camera of its own. */
export const Shot: React.FC<{
  photo: Photo;
  z?: number;
  at?: [number, number];
  look?: [number, number];
  move?: [number, number];
  rot?: number;
  blur?: number;
  o?: number;
  base?: number;
  fit?: number;
  focus?: [number, number];
  layer?: number | null;
  screen?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ photo, z = 1, at = [0, 0], look = at, move = [0, 0], rot = 0, blur = 0, o = 1, base, fit, focus, layer, screen, children }) => (
  <AbsoluteFill
    style={{
      transformOrigin: "0 0",
      transform: `translate(${at[0] + move[0]}px, ${at[1] + move[1]}px) rotate(${rot}deg) scale(${z}) translate(${-look[0]}px, ${-look[1]}px)`,
      filter: blur > 0.3 ? `blur(${(blur / z).toFixed(2)}px)` : undefined,
      opacity: o,
    }}
  >
    <PhotoGround bg="transparent" photo={photo} zoom={fit} focus={focus} base={base} layer={layer} screen={screen}>
      {children}
    </PhotoGround>
  </AbsoluteFill>
);

/**
 * Pops in on a spring, from (dx, dy) away and on an arc, and keeps drifting. `out`
 * sends it off again, quicker than it came.
 */
export const Pop: React.FC<{
  f: number;
  at: number;
  x: number;
  y: number;
  rot?: number;
  s?: number;
  from?: number;
  dy?: number;
  dx?: number;
  spin?: number;
  damping?: number;
  out?: number;
  drift?: number;
  children: React.ReactNode;
}> = ({ f, at, x, y, rot = 0, s = 1, from = 0.3, dy = 0, dx = 0, spin = 0, damping = 10.5, out, drift = 3, children }) => {
  if (f < at) return null;
  const p = sp(f, at, damping, 170, 0.8);
  const q = out === undefined ? 0 : ease(f, out, out + 12, EZ.in);
  if (q >= 1) return null;
  const a = f - at;
  const to = bend({ x: x + dx, y: y + dy }, { x, y }, p, 0.3);
  return (
    <Put
      x={to.x + wave(a, 330, drift * 0.7)}
      y={to.y + wave(a, 250, drift)}
      rot={rot + (1 - p) * spin + wave(a, 310, drift * 0.18)}
      s={s * lerp(from, 1, p) * (1 - 0.3 * q)}
      style={{ opacity: ease(f, at, at + 6, EZ.out) * (1 - q) }}
    >
      {children}
    </Put>
  );
};

/** One word: rises, sharpens and settles from the accent into its own colour. */
export const Word: React.FC<{ f: number; at: number; fresh?: string; color?: string; dy?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  f,
  at,
  fresh,
  color,
  dy = 0.5,
  children,
  style,
}) => {
  const p = f < at ? 0 : sp(f, at, 14, 150, 0.8);
  const b = (1 - ease(f, at, at + 12, EZ.out)) * 10;
  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "pre",
        opacity: ease(f, at, at + 8, EZ.out),
        transform: `translateY(${((1 - p) * dy).toFixed(4)}em) rotate(${((1 - p) * 5).toFixed(3)}deg)`,
        transformOrigin: "0 100%",
        willChange: "transform",
        filter: b > 0.3 && f >= at ? `blur(${b.toFixed(2)}px)` : undefined,
        color: fresh && color ? interpolateColors(cl((f - at - 7) / 18), [0, 1], [fresh, color]) : color,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** One big word, letter by letter: each slides up into place. */
export const Letters: React.FC<{ f: number; at: number; text: string; fresh: string; color: string; every?: number }> = ({ f, at, text, fresh, color, every = 1.4 }) => (
  <span style={{ display: "inline-block", whiteSpace: "pre" }}>
    {text.split("").map((ch, i) => {
      const t = at + i * every;
      const p = f < t ? 0 : sp(f, t, 13, 150, 0.8);
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: ease(f, t, t + 6, EZ.out),
            transform: `translateY(${((1 - p) * 0.62).toFixed(4)}em) rotate(${((1 - p) * 9).toFixed(3)}deg)`,
            willChange: "transform",
            transformOrigin: "0 100%",
            color: interpolateColors(cl((f - t - 9) / 16), [0, 1], [fresh, color]),
          }}
        >
          {ch}
        </span>
      );
    })}
  </span>
);

/** Two rings then the next scene, opening from a point. Returns the CSS clip for the scene. */
export const iris = (r: number, x: number, y: number) => `circle(${Math.max(0, r).toFixed(1)}px at ${x}px ${y}px)`;

type W = string | { t: string; c?: string; fresh?: string };
/** Lines of words that land one after another. `at` holds the start of each line, or of the first. */
export const Words: React.FC<{
  f: number;
  at: number | number[];
  every?: number;
  lines: W[][];
  color: string;
  fresh: string;
  align?: "left" | "center";
  style?: React.CSSProperties;
}> = ({ f, at, every = 5, lines, color, fresh, align = "center", style }) => {
  let n = 0;
  return (
    <div style={{ textAlign: align, whiteSpace: "nowrap", ...style }}>
      {lines.map((ln, i) => {
        const start = Array.isArray(at) ? at[i] : at;
        if (Array.isArray(at)) n = 0;
        return (
          <div key={i}>
            {ln.map((w, j) => {
              const o = typeof w === "string" ? { t: w } : w;
              const t = start + n++ * every;
              return (
                <React.Fragment key={j}>
                  <Word f={f} at={t} fresh={o.fresh ?? fresh} color={o.c ?? color}>
                    {o.t}
                  </Word>
                  {j < ln.length - 1 ? " " : ""}
                </React.Fragment>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
