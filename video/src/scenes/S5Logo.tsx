import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage, useLayout } from "../components/Layout";
import { C, COPY } from "../config";
import { drift, EASE, enter, exitP, INTER, lerp, prog } from "../theme";

const LOGO_RATIO = 1903 / 545;

export const S5Logo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { v } = useLayout();

  const icon = enter(f, fps, 0, 12);
  const iconOut = exitP(f, 30, 14);
  const reveal = prog(f, 44, 86, EASE.out);
  const logoW = v ? 600 : 640;

  return (
    <Stage>
      <Camera push={prog(f, 0, 210) * 0.04}>
        {/* App icon pops, then hands over to the wordmark */}
        <At y={-90} style={{ opacity: Math.min(1, icon * 1.4) * (1 - iconOut), transform: `translate(-50%, -50%) scale(${icon * lerp(1, 0.4, iconOut)})` }}>
          <Img src={staticFile("mtc-icon.png")} style={{ width: 180, height: 180, borderRadius: 44, boxShadow: "0 24px 48px -16px rgba(11,69,255,0.55)" }} />
        </At>

        {/* Wordmark: original artwork, revealed with a wipe (never distorted) */}
        <At
          y={-90 + drift(f, 3, 220)}
          style={{
            opacity: reveal > 0 ? 1 : 0,
            transform: `translate(-50%, -50%) scale(${lerp(0.94, 1, reveal) * (1 + prog(f, 80, 210) * 0.02)})`,
            filter: `blur(${(1 - reveal) * 10}px)`,
            clipPath: `inset(-10% ${(1 - reveal) * 100}% -10% 0)`,
          }}
        >
          <Img src={staticFile("mtc-logo.png")} style={{ width: logoW, height: logoW / LOGO_RATIO, display: "block" }} />
        </At>

        {/* Tagline with offset */}
        <At y={v ? 80 : 70}>
          <div style={{ display: "flex", gap: 18, alignItems: "center", fontFamily: INTER, fontWeight: 500, fontSize: v ? 34 : 34, color: C.grey, whiteSpace: "nowrap" }}>
            {COPY.tagline.map((t, i) => {
              const p = enter(f, fps, 84 + i * 4);
              return (
                <React.Fragment key={t}>
                  {i > 0 && <span style={{ opacity: Math.min(1, p), color: C.line }}>•</span>}
                  <span style={{ display: "inline-block", opacity: Math.min(1, p * 1.4), transform: `translateY(${lerp(24, 0, p)}px)` }}>{t}</span>
                </React.Fragment>
              );
            })}
          </div>
        </At>

        {/* CTA */}
        {(() => {
          const p = enter(f, fps, 104);
          const u = enter(f, fps, 110);
          return (
            <>
              <At y={v ? 200 : 190} style={{ opacity: Math.min(1, p * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(30, 0, p)}px) scale(${lerp(0.9, 1, p) * (1 + drift(f, 0.01, 150))})` }}>
                <div
                  style={{
                    height: 84,
                    padding: "0 42px",
                    borderRadius: 42,
                    background: C.blue,
                    color: "#fff",
                    fontFamily: INTER,
                    fontWeight: 600,
                    fontSize: 32,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    whiteSpace: "nowrap",
                    boxShadow: "0 18px 36px -14px rgba(11,69,255,0.65)",
                  }}
                >
                  {COPY.cta} <span>→</span>
                </div>
              </At>
              <At y={v ? 290 : 275} style={{ opacity: Math.min(1, u * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(20, 0, u)}px)` }}>
                <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, color: C.ink, letterSpacing: "-0.01em" }}>{COPY.url}</div>
              </At>
            </>
          );
        })()}
      </Camera>
    </Stage>
  );
};
