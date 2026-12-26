import React from "react";
import { Easing } from "remotion";
import { ease, EZ, lerp } from "../hire/kit";
import { CELL, CELL_W, DARK, YELLOW } from "./logo";
import type { Line } from "./type";

export { cl, ease, EZ, lerp } from "../hire/kit";
export { soft, zoom } from "../film/kit";

/*
 * The film's motion language:
 *  - things come in with a soft fade, a small rise and a light blur, one after another,
 *  - what leaves goes the same way, and quicker,
 *  - between two scenes there is one quick move that lands long and soft,
 *  - nothing bounces, everything goes in a straight line, and the picture stays symmetrical.
 */

/** The page: everything stays 150 px off the sides, 250 px off the top and 350 px off the bottom. */
export const X = 540;
/** Where the logo, the cards and the big letters stand below a title. */
export const STAGE = 1040;
/** Baselines of a title's two lines, and its size. */
export const TITLE = { a: 412, b: 512, s: 88 };

const MOVE = Easing.bezier(0.6, 0, 0.1, 1);
const PEAK = 0.37; // where in the move it is quickest
/** A quick move that lands long and soft, quickest on frame `at`, 0 → 1. */
export const move = (f: number, at: number, d = 56) => ease(f, at - d * PEAK, at + d * (1 - PEAK), MOVE);

/** For what stays until its scene is over. */
const NEVER = 1e6;
/** How long leaving takes. */
const GONE = 15;

/** Comes in from frame `at`, 0 → 1. */
export const land = (f: number, at: number, d = 48) => ease(f, at, at + d, EZ.out);

/** A soft fade, a small rise and a light blur, in from frame `at` and, quicker, out from frame `out`. */
export const veil = (f: number, at: number, out = NEVER, by = 30): React.CSSProperties => {
  const come = land(f, at);
  const go = ease(f, out, out + GONE, Easing.bezier(0.5, 0, 0.9, 0.6));
  const blur = (1 - ease(f, at, at + 26, EZ.out)) * 9 + go * 7;
  return {
    opacity: ease(f, at, at + 22, Easing.bezier(0.3, 0, 0.4, 1)) * (1 - ease(f, out, out + GONE, Easing.bezier(0.4, 0, 0.6, 1))),
    transform: `translateY(${((1 - come) * by - go * by * 0.9).toFixed(3)}px)`,
    filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
  };
};
/** Whether something that comes at `at` and leaves at `out` is in the picture. */
export const seen = (f: number, at: number, out = NEVER) => f > at && f < out + GONE;

/** A layer of drawings, in pixels of the frame. */
export const Sheet: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, ...style }}>
    {children}
  </svg>
);

/** Draws in the logo's own 256 box, `k` times as big, its middle on (x, y). */
export const At: React.FC<{ x: number; y: number; k: number; o?: number; children: React.ReactNode }> = ({ x, y, k, o = 1, children }) =>
  o <= 0.001 ? null : (
    <g transform={`translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${k.toFixed(5)}) translate(-128 -128)`} opacity={o}>
      {children}
    </g>
  );

/** The full stop of a title is one small cell of the honeycomb: its size and place, in em. */
export const STOP = { size: 0.15, gap: 0.045 };
/** Where on the page a centred line starts, and where its full stop stands. */
export const place = (line: Line, s: number, stop = false, x = X) => {
  const w = line.w + (stop ? STOP.gap + STOP.size : 0);
  const left = x - (w * s) / 2;
  return { left, dot: left + (line.w + STOP.gap + STOP.size / 2) * s };
};

/**
 * A centred line of type. Its words come in one after another from frame `at` and leave
 * together at `out`. `stop` ends it with the yellow cell; "room" only leaves the place for it.
 */
export const Type: React.FC<{ f: number; line: Line; y: number; s: number; at: number; out?: number; every?: number; color?: string; stop?: boolean | "room"; x?: number; o?: number }> = ({
  f,
  line,
  y,
  s,
  at,
  out,
  every = 5,
  color = DARK,
  stop = false,
  x = X,
  o = 1,
}) => {
  if (!seen(f, at, out)) return null;
  const { left, dot } = place(line, s, !!stop, x);
  const n = line.words.length;
  return (
    <g opacity={o}>
      {line.words.map((word, i) => (
        <g key={i} style={veil(f, at + i * every, out)}>
          <path d={word.d} fill={color} transform={`translate(${(left + word.x * s).toFixed(3)} ${y.toFixed(3)}) scale(${s})`} />
        </g>
      ))}
      {stop === true && (
        <g style={veil(f, at + n * every, out)}>
          <At x={dot} y={y - (STOP.size / 2) * s} k={(STOP.size * s) / CELL_W}>
            <path d={CELL} fill={YELLOW} />
          </At>
        </g>
      )}
    </g>
  );
};

/** A line that draws itself, 0 → 1. */
export const Draw: React.FC<{ from: [number, number]; to: [number, number]; t: number; w: number; color?: string; o?: number }> = ({ from, to, t, w, color = DARK, o = 1 }) =>
  t <= 0.001 ? null : (
    <line x1={from[0]} y1={from[1]} x2={lerp(from[0], to[0], t)} y2={lerp(from[1], to[1], t)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
  );
