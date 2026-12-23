import React from "react";
import { AbsoluteFill, Easing, interpolateColors, useVideoConfig } from "remotion";
import { Photo, PhotoGround } from "../design/story/photo";
import { cl, ease, EZ, lerp, sp, wave } from "../hire/kit";

export { cl, ease, EZ, lerp, sp, spline, wave } from "../hire/kit";

/*
 * The film's motion language, measured on the client's reference frame by frame:
 *  - the camera moves in speed ramps: it stirs, rushes for a few frames, lands long and soft,
 *  - a scene changes in the middle of a rush, and both sides of the change go the same way,
 *    or on a hard cut from the whole thing to a close-up of it,
 *  - between two rushes one thing has the frame to itself, and the camera only leans in on it, slowly,
 *  - everything goes in a straight line and stays level; only the hand travels on arcs,
 *  - words arrive one by one in an accent colour.
 * The opening, up to the logo, is looser: there the camera swings along and cards land with a tilt.
 */

/** The camera's speed ramp. At its peak it is eight times quicker than on average. */
export const RAMP = Easing.bezier(0.84, 0, 0.08, 1);
const RUSH = 0.468; // where in the ramp that peak is

/** A ramp that is quickest on frame `at` and lasts `d` frames, 0 → 1. */
export const ramp = (f: number, at: number, d = 104) => ease(f, at - d * RUSH, at + d * (1 - RUSH), RAMP);
/** The frames on which that ramp stirs and comes to rest. */
export const span = (at: number, d = 104): [number, number] => [Math.floor(at - d * RUSH), Math.ceil(at + d * (1 - RUSH))];

/** A swipe: off at once, so what was there is gone in a third of a second, and a soft landing for what comes in, 0 → 1. Quickest on frame `at`. */
export const flick = (f: number, at: number, d = 44) => ease(f, at - d * 0.32, at + d * 0.68, Easing.bezier(0.5, 0, 0.1, 1));

/** How a hand travels: off slowly, quick on the way, settling a touch past the spot. */
export const HAND = Easing.bezier(0.55, 0, 0.16, 1.18);

/** Comes in from frame `at`: quick at first, then a long, soft landing, 0 → 1. */
export const land = (f: number, at: number, d = 54) => ease(f, at, at + d, EZ.out);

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

/** Whether the hand is in the picture: the stills for posts are also taken without it. */
export const HandShown = React.createContext(true);

/** The pointing hand, its fingertip on (x, y). `hold` (0–1) shows the spot it is holding on to, in white over a photo. */
export const Pointer: React.FC<{ x: number; y: number; s: number; o: number; rot?: number; hold?: number; white?: boolean }> = ({ x, y, s, o, rot = -6, hold = 0, white = false }) =>
  !React.useContext(HandShown) || o <= 0.002 ? null : (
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

const FADE = [0, 0.02, 0.1, 0.24, 0.42, 0.61, 0.78, 0.91, 0.98, 1];
/** Stops for a mask that goes from clear at `a` px to solid at `b` px, without a corner at either end. They come in rising order, whichever is first. */
export const soft = (a: number, b: number) => {
  const stops = FADE.map((o, i) => `rgba(0,0,0,${o}) ${lerp(a, b, i / (FADE.length - 1)).toFixed(1)}px`);
  return (a < b ? stops : stops.reverse()).join(", ");
};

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
 * One move of the camera: a ramp to the next framing, or a move of its own kind
 * (`by`). `swing` is how far it swings out on the way, in frame pixels; `roll` how
 * far it leans over while it does, in degrees; `rot` turns it for good.
 */
export type Move = Partial<View> & { at: number; d?: number; by?: typeof ramp; swing?: [number, number]; roll?: number; rot?: number };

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
    const t = (m.by ?? ramp)(f, m.at, m.d);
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

/** A rounded box in the frame: its centre, its size, its corner. */
export type Box = { x: number; y: number; w: number; h: number; r: number };
export const mixBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: zoom(a.w, b.w, t), h: zoom(a.h, b.h, t), r: lerp(a.r, b.r, t) });

/**
 * A whole shot seen through a rounded window. The shot is drawn `s` times its size
 * around the window's centre, so it goes away and comes closer together with it.
 */
export const Window: React.FC<{ box: Box; s: number; bg?: string; children: React.ReactNode }> = ({ box, s, bg, children }) => {
  const { width: W, height: H } = useVideoConfig();
  const l = box.x - box.w / 2;
  const t = box.y - box.h / 2;
  return (
    <AbsoluteFill
      style={{
        background: bg,
        clipPath: `inset(${t.toFixed(2)}px ${(W - l - box.w).toFixed(2)}px ${(H - t - box.h).toFixed(2)}px ${l.toFixed(2)}px round ${Math.max(0, box.r).toFixed(2)}px)`,
      }}
    >
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${(box.x - (W / 2) * s).toFixed(3)}px, ${(box.y - (H / 2) * s).toFixed(3)}px) scale(${s.toFixed(5)})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A full-bleed photo under a camera of its own. `bleed` lets it go on past the frame, mirrored at its edges, for a pan that shows them. */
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
  bleed?: boolean;
  screen?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ photo, z = 1, at = [0, 0], look = at, move = [0, 0], rot = 0, blur = 0, o = 1, base, fit, focus, layer, bleed, screen, children }) => (
  <AbsoluteFill
    style={{
      transformOrigin: "0 0",
      transform: `translate(${at[0] + move[0]}px, ${at[1] + move[1]}px) rotate(${rot}deg) scale(${z}) translate(${-look[0]}px, ${-look[1]}px)`,
      filter: blur > 0.3 ? `blur(${(blur / z).toFixed(2)}px)` : undefined,
      opacity: o,
    }}
  >
    <PhotoGround bg="transparent" photo={photo} zoom={fit} focus={focus} base={base} layer={layer} bleed={bleed} screen={screen}>
      {children}
    </PhotoGround>
  </AbsoluteFill>
);

/**
 * Pops in on a spring, straight from (dx, dy) away. `bow` bends the way in and lets
 * it drift about afterwards; `spin` turns it upright as it lands.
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
  bow?: number;
  damping?: number;
  drift?: number;
  children: React.ReactNode;
}> = ({ f, at, x, y, rot = 0, s = 1, from = 0.3, dy = 0, dx = 0, spin = 0, bow = 0, damping = 12, drift = 0, children }) => {
  if (f < at) return null;
  const p = sp(f, at, damping, 170, 0.8);
  const a = f - at;
  const to = bend({ x: x + dx, y: y + dy }, { x, y }, p, bow);
  return (
    <Put x={to.x + wave(a, 330, drift * 0.7)} y={to.y + wave(a, 250, drift)} rot={rot + (1 - p) * spin + wave(a, 310, drift * 0.18)} s={s * lerp(from, 1, p)} style={{ opacity: ease(f, at, at + 6, EZ.out) }}>
      {children}
    </Put>
  );
};

/** One word: rises, sharpens and settles from the accent into its own colour. `tilt`: how far it leans on its way up. */
export const Word: React.FC<{ f: number; at: number; fresh?: string; color?: string; dy?: number; tilt?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  f,
  at,
  fresh,
  color,
  dy = 0.5,
  tilt = 0,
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
        transform: `translateY(${((1 - p) * dy).toFixed(4)}em)${tilt ? ` rotate(${((1 - p) * tilt).toFixed(3)}deg)` : ""}`,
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

/** One big word: it slides straight up as a whole, and its letters light up one after another. */
export const Letters: React.FC<{ f: number; at: number; text: string; fresh: string; color: string; every?: number }> = ({ f, at, text, fresh, color, every = 1.4 }) => {
  const p = f < at ? 0 : sp(f, at, 13, 150, 0.8);
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${((1 - p) * 0.62).toFixed(4)}em)`, willChange: "transform" }}>
      {text.split("").map((ch, i) => {
        const t = at + i * every;
        return (
          <span key={i} style={{ display: "inline-block", opacity: ease(f, t, t + 6, EZ.out), color: interpolateColors(cl((f - t - 9) / 16), [0, 1], [fresh, color]) }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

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
  tilt?: number;
  style?: React.CSSProperties;
}> = ({ f, at, every = 5, lines, color, fresh, align = "center", tilt, style }) => {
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
                  <Word f={f} at={t} fresh={o.fresh ?? fresh} color={o.c ?? color} tilt={tilt}>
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
