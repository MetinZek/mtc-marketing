import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker, Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { K, TYPE } from "../design/tokens";
import { cursor } from "../hire/kit";
import { CAM, cl, click, ease, EZ, lerp, Pointer, Pop, Put, Shot, sp, wave, Words } from "./kit";
import { FILM } from "./photos";

const B = { rise: 1200, far: 1230, less: 1248, more: 1264, logo: 1284, cta: 1296, url: 1306, hand: 1318, click: 1352 };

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
  const t = ease(f, B.far, B.far + 56, EZ.soft);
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
  return (
    <>
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {Array.from({ length: 60 }, (_, i) => {
          const u = t - 0.012 - (i / 60) * 0.42;
          if (u <= 0) return null;
          const s = pt(u);
          const k = 1 - i / 60;
          return <circle key={i} cx={s.x} cy={s.y} r={size * 0.09 * k + 1} fill={i < 7 ? "#ffd59a" : "#dfe8ff"} opacity={0.5 * k * k * (1 - ease(t, 0.8, 1))} />;
        })}
      </svg>
      <Put x={p.x} y={p.y} rot={ang} style={{ opacity: ease(f, B.far, B.far + 6) }}>
        <EmojiSticker name="rocket" size={size} edge={2} />
      </Put>
    </>
  );
};

/** Hire less. Grow more. The Earth comes up under the logo, one button to press. */
export const End: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const photo = v ? FILM.earth.vert : FILM.earth.land;
  const z = lerp(1.62, 1.035, ease(f, B.rise, B.rise + 84, CAM)) - 0.03 * ease(f, B.rise + 70, 1440, (t) => t);
  const sun = { x: W * 0.505, y: H * (v ? 0.765 : 0.788) * z };
  const press = click(f, B.click);
  const after = f - B.click - 5;
  const glow = 0.42 * ease(f, B.rise + 30, B.rise + 84) + (after > 0 ? 0.58 * ease(after, 0, 16, EZ.out) * (1 - 0.45 * ease(after, 24, 80)) : 0);
  const near = ease(f, B.click - 12, B.click - 4);
  const size = v ? 34 : 32;

  const cta = v ? { x: cx, y: 906 } : { x: cx - 158, y: 742 };
  const h = cursor(f, [
    { f: B.hand, x: cta.x + (v ? 420 : 620), y: H + 60 },
    { f: B.click - 7, x: cta.x + (v ? 160 : 122), y: cta.y + 14 },
    { f: B.click + 60, x: cta.x + (v ? 164 : 128), y: cta.y + 20 },
  ]);
  const ring = after > 0 && after < 36 ? ease(after, 0, 36, EZ.out) : 0;

  return (
    <AbsoluteFill style={{ background: "#02030d" }}>
      <Shot photo={photo} z={z} at={[cx, 0]} />
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x * W,
            top: s.y * H * lerp(1.16, 1, ease(f, B.rise, B.rise + 90, CAM)),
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
      <FarRocket f={f} W={W} H={H} v={v} />
      <Put x={cx} y={v ? 470 : 326}>
        <Words
          f={f}
          at={[B.less, B.more]}
          every={6}
          lines={[["Hire", "less."], [{ t: "Grow", c: "#6ea4ff", fresh: "#ffffff" }, { t: "more.", c: "#6ea4ff", fresh: "#ffffff" }]]}
          color="#ffffff"
          fresh="#6ea4ff"
          style={{ ...TYPE.hero, fontSize: v ? 140 : 190 }}
        />
      </Put>
      <Pop f={f} at={B.logo} x={cx} y={v ? 728 : 592} from={0.5} dy={40} damping={11} drift={0}>
        <Logo h={v ? 72 : 80} white />
      </Pop>
      {ring > 0 && (
        <Put x={cta.x} y={cta.y} s={1 + 0.28 * ring}>
          <div style={{ width: size * 11.2, height: size * 2.7, borderRadius: 999, border: "3px solid #8fb4ff", boxSizing: "border-box", opacity: 0.8 * (1 - ring) }} />
        </Put>
      )}
      <Pop f={f} at={B.cta} x={cta.x} y={cta.y} from={0.4} dy={50} damping={10} drift={0}>
        <div
          style={{
            height: Math.round(size * 2.7),
            padding: `0 ${Math.round(size * 1.25)}px 0 ${Math.round(size * 1.45)}px`,
            borderRadius: 999,
            background: K.blue,
            color: "#ffffff",
            fontSize: size,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
            gap: Math.round(size * 0.45),
            boxShadow: `0 0 0 1px rgba(140,175,255,0.35), 0 0 ${lerp(50, 110, cl(glow - 0.4))}px rgba(40,95,255,0.75)`,
            transform: `scale(${press * (1 + 0.025 * near)})`,
          }}
        >
          Start a project
          <div style={{ display: "flex", transform: `translateX(${7 * near + (after > 0 ? 8 * Math.exp(-after / 8) * Math.sin(after * 0.5) : 0)}px)` }}>
            <ArrowRight size={size} weight="bold" />
          </div>
        </div>
      </Pop>
      <Put x={v ? cx : cx + 196} y={v ? 1018 : 742} style={{ opacity: ease(f, B.url, B.url + 14, EZ.out) }}>
        <div style={{ fontSize: size, fontWeight: 500, color: "rgba(255,255,255,0.86)", letterSpacing: "-0.015em", transform: `translate${v ? "Y" : "X"}(${(1 - sp(f, B.url, 14, 140, 0.8)) * (v ? 26 : -34)}px)` }}>mtcmarketing.co</div>
      </Put>
      <Pointer x={h.x} y={h.y} s={(v ? 1.35 : 1.4) * lerp(1, 0.88, (1 - press) / 0.08)} o={f >= B.hand ? 1 : 0} />
    </AbsoluteFill>
  );
};
