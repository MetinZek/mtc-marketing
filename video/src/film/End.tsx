import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AbsoluteFill, Easing, interpolateColors } from "remotion";
import { Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { K, TYPE } from "../design/tokens";
import { bend, cl, click, ease, EZ, HAND, land, lerp, Pointer, Pop, Put, Shot, wave, zoom } from "./kit";
import { GlassButton } from "./Glass";
import { FILM } from "./photos";
import { T } from "./time";

/** One move brings all of it to its place: the planet down, and the promise with it. From there on nothing moves but the hand; the rest lights up where it stands. */
const B = { less: T.end + 2, more: T.end + 46, logo: T.end + 72, cta: T.end + 80, url: T.end + 88, hand: T.end + 90, click: T.end + 134 };

/** The way up from the clouds into space: one easy ease, quickest on the cut, 0 → 1. The clouds go by it too. */
const MOVE = 78;
export const CLOUDS_PART = Math.floor(T.end - MOVE * 0.43);
export const CLOUDS_GONE = Math.ceil(T.end + MOVE * 0.57);
export const ascent = (f: number) => ease(f, T.end - MOVE * 0.43, T.end + MOVE * 0.57, Easing.bezier(0.6, 0, 0.25, 1));

/** A few extra stars that breathe. */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 0.61803) % 1,
  y: ((i * 0.41421 + 0.13) % 1) * 0.72,
  r: 1.1 + ((i * 0.731) % 1) * 1.7,
  o: 0.25 + ((i * 0.377) % 1) * 0.6,
  p: (i * 0.271) % 1,
}));

/** "Grow more." is there from the start, faint. Then it lights up, letter by letter. */
const Glow: React.FC<{ f: number; at: number; text: string }> = ({ f, at, text }) => (
  <>
    {text.split("").map((ch, i) => {
      const t = f - at - i * 2;
      return (
        <span key={i} style={{ color: t < 10 ? interpolateColors(t, [0, 10], ["rgba(122,168,255,0.2)", "#ffffff"]) : interpolateColors(t, [10, 34], ["#ffffff", "#6ea4ff"]) }}>
          {ch}
        </span>
      );
    })}
  </>
);

/** Hire less. Grow more. We come up out of the clouds, the Earth sinks away below, one button to press. */
export const End: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const up = ascent(f);
  // The horizon, and the sun on it: low in the frame in the end, higher and closer before.
  const line = H * (v ? 0.765 : 0.788);
  const sun = { x: W * 0.505, y: lerp(H * 0.42, line * 1.055, up) };
  const press = click(f, B.click);
  const after = f - B.click - 5;
  // The sun is up when "Grow more." is, and once more when the button is pressed.
  const glow = 0.26 * ease(f, T.end - 10, T.end + 40) + 0.2 * ease(f, B.more, B.more + 34, EZ.inOut) + (after > 0 ? 0.54 * ease(after, 0, 16, EZ.out) * (1 - 0.45 * ease(after, 24, 80)) : 0);
  const near = ease(f, B.click - 12, B.click - 4);
  const size = v ? 38 : 34;
  const bw = Math.round(size * 11.6);
  const bh = Math.round(size * 2.7);

  const cta = v ? { x: cx, y: 938 } : { x: cx - 166, y: 760 };
  // The hand swings in from below and presses.
  const h = bend({ x: cta.x + (v ? 640 : 760), y: H + (v ? -380 : 90) }, { x: cta.x + (v ? 172 : 128), y: cta.y + 16 }, ease(f, B.hand, B.click - 5, HAND), v ? -0.3 : 0.26);
  const ring = after > 0 && after < 36 ? ease(after, 0, 36, EZ.out) : 0;
  const lit = (at: number) => ease(f, at, at + 14, EZ.out);

  return (
    <AbsoluteFill style={{ background: "#02030d" }}>
      <Shot photo={v ? FILM.earth.vert : FILM.earth.land} z={zoom(2.1, 1.09, up)} at={[cx, sun.y]} look={[cx, line]} />
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x * W,
            top: (s.y - 0.3 * (0.4 + s.r * 0.3) * (1 - up)) * H,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: "50%",
            background: "#ffffff",
            opacity: s.o * (0.7 + wave(f, 150, 0.3, s.p)),
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: sun.x - W * (v ? 0.95 : 0.55),
          top: sun.y - W * (v ? 0.62 : 0.34),
          width: W * (v ? 1.9 : 1.1),
          height: W * (v ? 1.24 : 0.68),
          background: "radial-gradient(closest-side, rgba(255,214,150,0.95) 0%, rgba(255,150,90,0.5) 16%, rgba(90,120,255,0.26) 44%, rgba(40,80,255,0) 100%)",
          mixBlendMode: "screen",
          opacity: glow,
        }}
      />
      {/* It comes down with the planet, and lands with it. */}
      <Put x={cx} y={(v ? 446 : 316) - (1 - up) * H * 0.4} style={{ opacity: ease(f, B.less - 6, B.less + 12, (t) => t) }}>
        <div style={{ ...TYPE.hero, fontSize: v ? 148 : 204, textAlign: "center", color: "#ffffff" }}>
          Hire less.
          <br />
          <Glow f={f} at={B.more} text="Grow more." />
        </div>
      </Put>
      <Put x={cx} y={v ? 738 : 596} s={lerp(0.94, 1, land(f, B.logo, 30))} style={{ opacity: lit(B.logo) }}>
        <Logo h={v ? 80 : 86} white />
      </Put>
      {ring > 0 && (
        <Put x={cta.x} y={cta.y} s={1 + 0.28 * ring}>
          <div style={{ width: bw, height: bh, borderRadius: 999, border: "3px solid #8fb4ff", boxSizing: "border-box", opacity: 0.8 * (1 - ring) }} />
        </Put>
      )}
      <Pop f={f} at={B.cta} x={cta.x} y={cta.y} from={0.88} damping={13}>
        <div style={{ transform: `scale(${press * (1 + 0.025 * near)})` }}>
          <GlassButton f={f} w={bw} h={bh} size={size} glow={cl(0.25 + near * 0.2 + (after > 0 ? glow - 0.4 : 0))} touch={{ at: B.click + 2, x: bw / 2 + (v ? 160 : 118) }}>
            Start a project
            <div style={{ display: "flex", transform: `translateX(${7 * near + (after > 0 ? 8 * Math.exp(-after / 8) * Math.sin(after * 0.5) : 0)}px)` }}>
              <ArrowRight size={size} weight="bold" />
            </div>
          </GlassButton>
        </div>
      </Pop>
      <Put x={v ? cx : cx + 214} y={v ? 1066 : 760} style={{ opacity: lit(B.url) }}>
        <div style={{ fontSize: size, fontWeight: 500, color: "rgba(255,255,255,0.86)", letterSpacing: "-0.015em" }}>mtcmarketing.co</div>
      </Put>
      <Pointer x={h.x} y={h.y} s={1.68 * lerp(1, 0.88, (1 - press) / 0.08)} rot={-6 + 14 * (1 - ease(f, B.hand, B.click - 9, HAND))} o={f >= B.hand ? 1 : 0} />
    </AbsoluteFill>
  );
};
