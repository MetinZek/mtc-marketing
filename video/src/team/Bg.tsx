import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useLayout } from "../components/Layout";
import { EASE } from "../theme";
import { K, PULSES } from "./config";
import { ease, wave } from "./kit";

export type Cam = { s: number; fx: number; fy: number; rot: number };

const RINGS = [0.2, 0.31, 0.43, 0.57, 0.74, 0.93];

/**
 * MTC blue with soft concentric rings, as in the reference. The rings breathe,
 * follow the camera at a quarter of its speed (parallax), and a ring ripples
 * out on every beat.
 */
export const Bg: React.FC<{ f: number; cam: Cam; bloom: number }> = ({ f, cam, bloom }) => {
  const { W, H, cx, cy } = useLayout();
  const base = Math.max(W, H);
  const ps = 1 + (cam.s - 1) * 0.25;
  const ox = cx - cam.fx * 0.2;
  const oy = cy - cam.fy * 0.2;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 42%, ${K.bg0} 0%, ${K.bg1} 45%, ${K.bg2} 100%)`, overflow: "hidden" }}>
      {/* Drifting key light, top-left. */}
      <div
        style={{
          position: "absolute",
          left: cx - base * 0.75 + wave(f, 900, base * 0.06),
          top: cy - base * 0.75 + wave(f, 700, base * 0.04, 0.3),
          width: base * 1.1,
          height: base * 1.1,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(130,160,255,0.38) 0%, rgba(130,160,255,0) 62%)",
        }}
      />
      <div style={{ position: "absolute", left: ox, top: oy, width: 0, height: 0, transform: `scale(${ps})` }}>
        {RINGS.map((r, i) => {
          const R = r * base * (1 + wave(f, 320, 0.014, i * 0.17));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: -R,
                top: -R,
                width: R * 2,
                height: R * 2,
                borderRadius: "50%",
                border: "1.5px solid rgba(255,255,255,0.10)",
                background: "rgba(255,255,255,0.026)",
                boxShadow: "inset 0 0 90px rgba(255,255,255,0.05)",
                boxSizing: "border-box",
              }}
            />
          );
        })}
        {PULSES.map((p) => {
          if (f < p || f > p + 100) return null;
          const t = ease(f, p, p + 100, EASE.out);
          const R = 80 + t * base * 0.72;
          return (
            <div
              key={p}
              style={{
                position: "absolute",
                left: -R,
                top: -R,
                width: R * 2,
                height: R * 2,
                borderRadius: "50%",
                border: `${2.5 - t * 1.5}px solid rgba(255,255,255,${0.32 * (1 - t)})`,
                background: `rgba(255,255,255,${0.035 * (1 - t)})`,
                boxSizing: "border-box",
              }}
            />
          );
        })}
      </div>
      {/* MTC brand blooms for the finale. */}
      {bloom > 0 && (
        <>
          <div
            style={{
              position: "absolute",
              left: cx + W * 0.08 + wave(f, 600, 40) - base * 0.35,
              top: cy + H * 0.12 + wave(f, 500, 30, 0.4) - base * 0.35,
              width: base * 0.7,
              height: base * 0.7,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${K.violet} 0%, rgba(138,107,255,0) 62%)`,
              opacity: bloom * 0.55,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: cx - W * 0.22 + wave(f, 560, 30, 0.2) - base * 0.28,
              top: cy + H * 0.2 + wave(f, 640, 26, 0.7) - base * 0.28,
              width: base * 0.56,
              height: base * 0.56,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${K.pink} 0%, rgba(255,107,156,0) 60%)`,
              opacity: bloom * 0.32,
            }}
          />
        </>
      )}
      {/* Vignette and grain (the grain stops banding in the blue gradients). */}
      <AbsoluteFill style={{ background: "radial-gradient(110% 85% at 50% 45%, rgba(10,20,140,0) 55%, rgba(8,16,120,0.42) 100%)" }} />
      <AbsoluteFill
        style={{ backgroundImage: `url(${staticFile("noise.png")})`, backgroundRepeat: "repeat", opacity: 0.07, mixBlendMode: "overlay" }}
      />
      {/* Hidden <Img> so the render waits for the grain tile to load. */}
      <Img src={staticFile("noise.png")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
