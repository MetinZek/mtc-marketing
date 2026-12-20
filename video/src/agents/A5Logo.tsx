import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera } from "../components/Layout";
import { drift, EASE, enter, exitP, INTER, lerp, prog } from "../theme";
import { Canvas, LogoMark } from "./components";
import { A, A_COPY, PRODUCT } from "./config";
import { Dashboard } from "./Dashboard";

/** Scene 5 · Logo + CTA: the board scales away, the logo builds. */
export const A5Logo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boardOut = exitP(f, 0, 20);
  const mark = enter(f, fps, 14, 12);
  const draw = prog(f, 24, 50, EASE.inOut);
  const tag = enter(f, fps, 64);
  const cta = enter(f, fps, 84);

  return (
    <Canvas>
      {f < 24 && <Dashboard t={560 + f} fps={fps} exit={boardOut} />}
      <Camera push={prog(f, 0, 200) * 0.05}>
        <At y={-40 + drift(f, 3, 220)}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ opacity: Math.min(1, mark * 1.5), transform: `scale(${lerp(0.4, 1, mark)})`, filter: "drop-shadow(0 20px 40px rgba(124,92,255,0.5))" }}>
              <LogoMark size={128} draw={draw} />
            </div>
            <div style={{ display: "flex", fontFamily: INTER, fontWeight: 700, fontSize: 130, color: A.text, letterSpacing: "-0.05em" }}>
              {PRODUCT.split("").map((ch, i) => {
                const p = enter(f, fps, 30 + i * 3);
                return (
                  <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.5), transform: `translateY(${lerp(40, 0, p)}px)`, filter: `blur(${Math.max(0, 1 - p) * 8}px)` }}>
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
        </At>
        <At y={110} style={{ opacity: Math.min(1, tag * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(24, 0, tag)}px)` }}>
          <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 38, color: A.muted, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{A_COPY.tagline}</div>
        </At>
        <At y={215} style={{ opacity: Math.min(1, cta * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(24, 0, cta)}px) scale(${1 + drift(f, 0.012, 150)})` }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              height: 76,
              padding: "0 34px",
              borderRadius: 38,
              background: "rgba(124,92,255,0.14)",
              border: "1.5px solid rgba(160,139,255,0.5)",
              fontFamily: INTER,
              fontSize: 28,
              fontWeight: 600,
              color: A.text,
              whiteSpace: "nowrap",
              boxShadow: "0 0 50px -10px rgba(124,92,255,0.6)",
            }}
          >
            <span style={{ color: A.accent2 }}>▲</span> {A_COPY.cta}
            <span style={{ color: A.muted }}>·</span>
            <span style={{ color: A.accent2 }}>{A_COPY.url}</span>
          </div>
        </At>
      </Camera>
    </Canvas>
  );
};
