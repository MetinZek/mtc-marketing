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

/** `glow` (0–1) is how much of its light falls around it; `touch` is where and when a finger came down on it. */
export const GlassButton: React.FC<{
  f: number;
  w: number;
  h: number;
  size: number;
  glow?: number;
  label?: number;
  touch?: { at: number; x: number };
  children: React.ReactNode;
}> = ({ f, w, h, size, glow = 0, label = 1, touch, children }) => {
  const t = touch ? f - touch.at : -1;
  const spread = lerp(h * 0.4, w * 1.15, ease(t, 0, 34, EZ.out));
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: h / 2,
        boxShadow: `0 ${h * 0.02}px ${h * 0.05}px rgba(30,110,255,0.22), 0 ${h * 0.24}px ${h * 0.46}px -${h * 0.14}px rgba(58,150,255,${lerp(0.55, 0.85, glow)}), 0 0 ${h * lerp(0.2, 1.2, glow)}px rgba(110,186,255,${0.8 * glow})`,
      }}
    >
      <GlassFace f={f} h={h} r={h / 2} />
      {touch && t > 0 && t < 40 && (
        <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: touch.x - spread, top: h * 0.6 - spread, width: spread * 2, height: spread * 2, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.6) 88%, rgba(255,255,255,0) 100%)", opacity: 1 - ease(t, 10, 38) }} />
        </div>
      )}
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
          opacity: label,
        }}
      >
        {children}
      </div>
    </div>
  );
};
