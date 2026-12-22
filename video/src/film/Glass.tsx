import React from "react";
import { INTER } from "../theme";
import { ease, EZ, lerp, wave } from "./kit";

const ring = "linear-gradient(#000 0 0)";

/**
 * The film's button: a drop of light-blue glass. Light gathers along its edges,
 * the rim shines top left and bottom right, and colour drifts slowly inside.
 * Fills its parent; `h` is the height the details are drawn for.
 */
export const GlassFace: React.FC<{ f: number; h: number; r: number; o?: number }> = ({ f, h, r, o = 1 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", opacity: o, background: "linear-gradient(180deg, #6db7ff 0%, #479cff 46%, #3f93ff 70%, #5fb0ff 100%)" }}>
    <div style={{ position: "absolute", left: `${2 + wave(f, 260, 5)}%`, bottom: -h * 0.85, width: "46%", height: h * 1.5, background: "radial-gradient(closest-side, rgba(188,238,255,0.95) 0%, rgba(150,220,255,0.45) 50%, rgba(150,220,255,0) 100%)" }} />
    <div style={{ position: "absolute", right: `${-4 + wave(f, 310, 5, 0.3)}%`, top: -h * 0.7, width: "52%", height: h * 1.35, background: "radial-gradient(closest-side, rgba(206,226,255,0.85) 0%, rgba(176,208,255,0.4) 50%, rgba(176,208,255,0) 100%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: r,
        boxShadow: `inset 0 0 ${h * 0.2}px rgba(255,255,255,0.55), inset 0 ${h * 0.05}px ${h * 0.09}px rgba(255,255,255,0.5), inset 0 -${h * 0.05}px ${h * 0.1}px rgba(214,240,255,0.55)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: r,
        padding: h * 0.022,
        background: "linear-gradient(118deg, #ffffff 0%, rgba(255,255,255,0.35) 26%, rgba(255,255,255,0.22) 68%, rgba(255,255,255,0.95) 100%)",
        mask: `${ring} content-box exclude, ${ring}`,
      }}
    />
  </div>
);

/** The light a piece of glass `h` tall throws around it, more of it as `glow` goes 0 → 1. Lies right under the glass. */
export const GlassLight: React.FC<{ h: number; r: number; glow: number }> = ({ h, r, glow }) => (
  <>
    <div style={{ position: "absolute", left: h * 0.14, right: h * 0.14, top: h * 0.36, bottom: -h * 0.17, borderRadius: r, background: `rgba(58,150,255,${lerp(0.6, 0.9, glow)})`, filter: `blur(${h * 0.19}px)` }} />
    {glow > 0 && <div style={{ position: "absolute", inset: -h * 0.04, borderRadius: r, background: `rgba(104,182,255,${0.7 * glow})`, filter: `blur(${h * lerp(0.2, 0.52, glow)}px)` }} />}
    <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: `0 ${h * 0.02}px ${h * 0.05}px rgba(30,110,255,0.22)` }} />
  </>
);

/** The words on it. */
export const GlassLabel: React.FC<{ size: number; o?: number; children: React.ReactNode }> = ({ size, o = 1, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: size * 0.45,
      fontFamily: INTER,
      fontSize: size,
      fontWeight: 700,
      letterSpacing: "-0.02em",
      whiteSpace: "nowrap",
      color: "#ffffff",
      textShadow: "0 1px 3px rgba(12,76,205,0.42)",
      opacity: o,
    }}
  >
    {children}
  </div>
);

/** `touch`: when a finger came down on it, and how far from its left edge. A ring of light runs out from there. */
export const GlassButton: React.FC<{ f: number; w: number; h: number; size: number; glow?: number; touch?: { at: number; x: number }; children: React.ReactNode }> = ({
  f,
  w,
  h,
  size,
  glow = 0,
  touch,
  children,
}) => {
  const t = touch ? f - touch.at : -1;
  const spread = lerp(h * 0.4, w * 1.1, ease(t, 0, 30, EZ.out));
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <GlassLight h={h} r={h / 2} glow={glow} />
      <GlassFace f={f} h={h} r={h / 2} />
      {touch && t > 0 && t < 26 && (
        <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              left: touch.x - spread,
              top: h * 0.6 - spread,
              width: spread * 2,
              height: spread * 2,
              borderRadius: "50%",
              background: "radial-gradient(closest-side, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.2) 55%, rgba(255,255,255,0.62) 88%, rgba(255,255,255,0) 100%)",
              opacity: 1 - ease(t, 4, 18),
            }}
          />
        </div>
      )}
      <GlassLabel size={size}>{children}</GlassLabel>
    </div>
  );
};
