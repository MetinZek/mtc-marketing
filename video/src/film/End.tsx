import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker, Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { K, TYPE } from "../design/tokens";
import { bend, cl, click, creep, ease, EZ, float, HAND, lerp, Look, Pointer, Pop, Put, ramp, Shot, sp, wave, Words } from "./kit";
import { GlassButton } from "./Glass";
import { FILM } from "./photos";
import { T } from "./time";

/** The camera is still rushing up as space comes into view. Then the promise, the logo, and one button; at the end it leans in on that. */
const B = { rise: T.end + 3, far: T.end + 12, less: T.end + 18, more: T.end + 42, logo: T.end + 70, cta: T.end + 86, url: T.end + 100, hand: T.end + 96, near: T.end + 138, click: T.end + 148 };
const RISE = 116;

/** A few extra stars that breathe. */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 0.61803) % 1,
  y: ((i * 0.41421 + 0.13) % 1) * 0.72,
  r: 1.1 + ((i * 0.731) % 1) * 1.7,
  o: 0.25 + ((i * 0.377) % 1) * 0.6,
  p: (i * 0.271) % 1,
}));

/** The rocket, far away now, on its way up past the title. */
const FarRocket: React.FC<{ f: number; W: number; H: number; v: boolean }> = ({ f, W, H, v }) => {
  const t = ease(f, B.far, B.far + 80, EZ.soft);
  if (t <= 0 || t >= 1) return null;
  const a = { x: W * 0.52, y: H * (v ? 0.76 : 0.79) };
  const b = { x: W * (v ? 0.93 : 0.84), y: H * (v ? 0.6 : 0.62) };
  const c = { x: W * (v ? 0.9 : 0.93), y: H * -0.06 };
  const pt = (u: number) => ({
    x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * b.x + u * u * c.x,
    y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * b.y + u * u * c.y,
  });
  const p = pt(t);
  const q = pt(Math.min(1, t + 0.01));
  const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 45;
  const size = lerp(v ? 40 : 46, v ? 96 : 104, t);
  // Its trail: one ribbon, wide at the rocket and thinning out behind it.
  const N = 40;
  const long = Math.min(0.4, t);
  const edge = Array.from({ length: N + 1 }, (_, i) => {
    const u = t - (i / N) * long;
    const [m, n] = [pt(Math.max(0, u - 0.004)), pt(u + 0.004)];
    const d = Math.hypot(n.x - m.x, n.y - m.y) || 1;
    const w = size * 0.085 * (1 - i / N) ** 0.8;
    const c = pt(u);
    return { l: `${(c.x - ((n.y - m.y) / d) * w).toFixed(2)} ${(c.y + ((n.x - m.x) / d) * w).toFixed(2)}`, r: `${(c.x + ((n.y - m.y) / d) * w).toFixed(2)} ${(c.y - ((n.x - m.x) / d) * w).toFixed(2)}` };
  });
  const end = pt(t - long);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: 1 - ease(t, 0.8, 1), filter: "blur(1.2px)" }}>
        <defs>
          <linearGradient id="trail" gradientUnits="userSpaceOnUse" x1={p.x} y1={p.y} x2={end.x} y2={end.y}>
            <stop offset="0" stopColor="#ffce8a" stopOpacity="0.9" />
            <stop offset="0.16" stopColor="#ffe9cf" stopOpacity="0.62" />
            <stop offset="0.4" stopColor="#dfe8ff" stopOpacity="0.3" />
            <stop offset="1" stopColor="#dfe8ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M${edge.map((e) => e.l).join("L")}L${edge.map((e) => e.r).reverse().join("L")}Z`} fill="url(#trail)" />
      </svg>
      <Put x={p.x} y={p.y} rot={ang} style={{ opacity: ease(f, B.far, B.far + 6) }}>
        <EmojiSticker name="rocket" size={size} edge={2} />
      </Put>
    </>
  );
};

/** Hire less. Grow more. We keep rising: the Earth sinks away below, one button to press. */
export const End: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const photo = v ? FILM.earth.vert : FILM.earth.land;
  const rise = ramp(f, B.rise, RISE);
  const z = lerp(2.3, 1.075, rise) / creep(f, T.end + 30, T.total + 20, 0.03);
  const sway = W * 0.03 * Math.sin(Math.PI * rise) + wave(f, 520, W * 0.005);
  // The horizon, and the sun on it: low in the frame in the end, higher and closer before.
  const line = H * (v ? 0.765 : 0.788);
  const sun = { x: W * 0.505, y: lerp(H * 0.5, line * 1.035, rise) + (line * z - line * 1.035) * ease(rise, 0.98, 1, (t) => t) };
  const press = click(f, B.click);
  const after = f - B.click - 5;
  const glow = 0.42 * ease(f, T.end - 10, T.end + 60) + (after > 0 ? 0.58 * ease(after, 0, 16, EZ.out) * (1 - 0.45 * ease(after, 24, 80)) : 0);
  const near = ease(f, B.click - 12, B.click - 4);
  const size = v ? 34 : 32;
  const bw = Math.round(size * 11.6);

  const cta = v ? { x: cx, y: 906 } : { x: cx - 158, y: 742 };
  // The hand swings in from below, presses, and drifts on.
  const h = bend({ x: cta.x + (v ? 620 : 760), y: H + (v ? -400 : 90) }, { x: cta.x + (v ? 160 : 122), y: cta.y + 14 }, ease(f, B.hand, B.click - 6, HAND), v ? -0.3 : 0.26);
  const gone = ease(f, B.click + 10, B.click + 90, EZ.inOut);
  // The words float in front of the stars; the last move is a lean towards the button.
  const lean = ramp(f, B.near, 96);
  const front = float({ x: cx + (v ? 0 : 0.008 * W) * lean, y: H / 2 + (v ? -0.03 : 0.03) * H * lean + 30 * Math.sin(Math.PI * lean), z: (0.97 + 0.03 * ease(f, B.less, B.near)) * creep(f, B.near + 20, T.total + 40, 0.03) * (1 + (v ? 0.075 : 0.085) * lean), rot: 0.6 * Math.sin(Math.PI * lean) }, f, W, 0.9);
  const ring = after > 0 && after < 36 ? ease(after, 0, 36, EZ.out) : 0;

  return (
    <AbsoluteFill style={{ background: "#02030d" }}>
      <Shot photo={photo} z={z} at={[cx + sway, sun.y]} look={[cx, line]} />
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x * W + sway * (0.3 + s.r * 0.2),
            top: (s.y - 0.2 * (0.4 + s.r * 0.3) * (1 - rise)) * H,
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
          left: sun.x + sway - W * (v ? 0.95 : 0.55),
          top: sun.y - W * (v ? 0.62 : 0.34),
          width: W * (v ? 1.9 : 1.1),
          height: W * (v ? 1.24 : 0.68),
          background: "radial-gradient(closest-side, rgba(255,214,150,0.95) 0%, rgba(255,150,90,0.5) 16%, rgba(90,120,255,0.26) 44%, rgba(40,80,255,0) 100%)",
          mixBlendMode: "screen",
          opacity: glow,
        }}
      />
      <FarRocket f={f} W={W} H={H} v={v} />
      <Look x={front.x} y={front.y} z={front.z} ax={cx} ay={H / 2} rot={front.rot}>
        <Put x={cx} y={v ? 470 : 326}>
          <Words
            f={f}
            at={[B.less, B.more]}
            every={7}
            lines={[["Hire", "less."], [{ t: "Grow", c: "#6ea4ff", fresh: "#ffffff" }, { t: "more.", c: "#6ea4ff", fresh: "#ffffff" }]]}
            color="#ffffff"
            fresh="#6ea4ff"
            style={{ ...TYPE.hero, fontSize: v ? 140 : 190 }}
          />
        </Put>
        <Pop f={f} at={B.logo} x={cx} y={v ? 728 : 592} from={0.5} dx={-60} dy={60} spin={-7} damping={10} drift={2}>
          <Logo h={v ? 72 : 80} white />
        </Pop>
        {ring > 0 && (
          <Put x={cta.x} y={cta.y} s={1 + 0.28 * ring}>
            <div style={{ width: bw, height: size * 2.7, borderRadius: 999, border: "3px solid #8fb4ff", boxSizing: "border-box", opacity: 0.8 * (1 - ring) }} />
          </Put>
        )}
        <Pop f={f} at={B.cta} x={cta.x} y={cta.y} from={0.4} dx={90} dy={70} spin={9} damping={9.5} drift={2}>
          <div style={{ transform: `scale(${press * (1 + 0.025 * near)})` }}>
            <GlassButton f={f} w={bw} h={Math.round(size * 2.7)} size={size} glow={cl(0.25 + near * 0.2 + (after > 0 ? glow - 0.4 : 0))} touch={{ at: B.click + 2, x: bw / 2 + (v ? 150 : 112) }}>
              Start a project
              <div style={{ display: "flex", transform: `translateX(${7 * near + (after > 0 ? 8 * Math.exp(-after / 8) * Math.sin(after * 0.5) : 0)}px)` }}>
                <ArrowRight size={size} weight="bold" />
              </div>
            </GlassButton>
          </div>
        </Pop>
        <Put x={v ? cx : cx + 200} y={v ? 1018 : 742} style={{ opacity: ease(f, B.url, B.url + 14, EZ.out) }}>
          <div style={{ fontSize: size, fontWeight: 500, color: "rgba(255,255,255,0.86)", letterSpacing: "-0.015em", transform: `translate${v ? "Y" : "X"}(${(1 - sp(f, B.url, 14, 140, 0.8)) * (v ? 22 : -16)}px)` }}>mtcmarketing.co</div>
        </Put>
        <Pointer x={h.x + 26 * gone} y={h.y + 34 * gone + wave(f, 150, 2)} s={(v ? 1.5 : 1.5) * lerp(1, 0.88, (1 - press) / 0.08)} rot={-6 + 14 * (1 - ease(f, B.hand, B.click - 10, HAND))} o={f >= B.hand ? 1 : 0} />
      </Look>
    </AbsoluteFill>
  );
};
