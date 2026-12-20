import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage, useLayout } from "../components/Layout";
import { Words } from "../components/Words";
import { C, COPY } from "../config";
import { enter, exitP, INTER, lerp, prog, SHADOW } from "../theme";

export const S4Work: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { v } = useLayout();
  const W = v ? 640 : 580;
  const H = v ? 420 : 380;
  const gap = 44;
  const cy = v ? 70 : 50;

  // Carousel travel: easy-ease through the work, never linear.
  const pos = lerp(0.4, 4.2, prog(f, 0, 195));
  const out = exitP(f, 177);

  return (
    <Stage>
      <Camera push={prog(f, 0, 195) * 0.04}>
        <div style={{ position: "absolute", opacity: 1 - out, transform: `scale(${lerp(1, 0.9, out)})`, filter: `blur(${out * 8}px)` }}>
          {COPY.work.map((w, i) => {
            const d = Math.min(1.4, Math.abs(i - pos));
            const p = enter(f, fps, 2 + i * 3);
            const x = (i - pos) * (W + gap);
            return (
              <At
                key={w.src}
                x={x}
                y={cy + lerp(90, 0, p)}
                style={{
                  opacity: Math.min(1, p * 1.5) * lerp(1, 0.5, Math.min(1, d)),
                  transform: `translate(-50%, -50%) scale(${lerp(1, 0.84, Math.min(1, d))})`,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
                  <div style={{ width: W, height: H, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, background: C.paper }}>
                    <Img
                      src={staticFile(w.src)}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 - 0.06 * (1 - Math.min(1, d))}) translateX(${(i - pos) * -18}px)` }}
                    />
                  </div>
                  <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, color: C.ink, letterSpacing: "-0.02em" }}>{w.name}</div>
                </div>
              </At>
            );
          })}
        </div>
        <At y={v ? -330 : -330}>
          <Words frame={f} lines={[COPY.workHeadline]} start={6} exitAt={177} size={v ? 84 : 92} />
        </At>
      </Camera>
    </Stage>
  );
};
