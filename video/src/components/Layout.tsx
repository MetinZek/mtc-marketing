import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

/**
 * Every key element is designed inside a 1000 × 1000 "stage" whose origin is
 * its center. The stage is placed where it is safe in each format:
 *  - 16:9 (1920 × 1080): inside the center 1080 × 1080 square.
 *  - 9:16 (1080 × 1920): inside the Instagram Reels safe zone
 *    (14% top, 35% bottom, 6% sides clear), scaled to 0.95.
 */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const v = height > width;
  const cx = width / 2;
  const cy = v ? Math.round((height * 0.14 + height * 0.65) / 2) : height / 2;
  const s = v ? 0.95 : 1;
  return { v, W: width, H: height, cx, cy, s };
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cx, cy, s } = useLayout();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Absolutely positioned element centered on (x, y) in stage units. */
export const At: React.FC<{
  x?: number;
  y?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x = 0, y = 0, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)", ...style }}>
      {children}
    </div>
  </div>
);

/** One camera per scene: scale + pan around a focus point, plus a micro-push. */
export const Camera: React.FC<{
  scale?: number;
  x?: number;
  y?: number;
  push?: number;
  children: React.ReactNode;
}> = ({ scale = 1, x = 0, y = 0, push = 0, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      transform: `scale(${scale * (1 + push)}) translate(${x}px, ${y}px)`,
    }}
  >
    {children}
  </div>
);

/** Debug overlay of the safe zones, for stills only. */
export const SafeZones: React.FC = () => {
  const { v, W, H, cx, cy, s } = useLayout();
  const half = 500 * s;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {v ? (
        <div
          style={{
            position: "absolute",
            left: W * 0.06,
            right: W * 0.06,
            top: H * 0.14,
            bottom: H * 0.35,
            border: "3px dashed rgba(255,0,0,0.7)",
          }}
        />
      ) : (
        <div style={{ position: "absolute", left: W * 0.05, right: W * 0.05, top: H * 0.05, bottom: H * 0.05, border: "3px dashed rgba(255,0,0,0.5)" }} />
      )}
      <div
        style={{
          position: "absolute",
          left: cx - half,
          top: cy - half,
          width: half * 2,
          height: half * 2,
          border: "3px dashed rgba(0,120,255,0.7)",
        }}
      />
    </AbsoluteFill>
  );
};
