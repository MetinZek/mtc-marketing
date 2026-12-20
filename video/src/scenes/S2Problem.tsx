import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BadLogo, BadSocial, BadWeb } from "../components/BrandCards";
import { At, Camera, Stage, useLayout } from "../components/Layout";
import { Words } from "../components/Words";
import { C, COPY } from "../config";
import { drift, EASE, enter, exitP, INTER, lerp, prog } from "../theme";

/** Card positions in stage units, per format. Shared with the fix scene. */
export const cardSlots = (v: boolean) =>
  v
    ? [
        { x: -200, y: -170, r: -4 },
        { x: 200, y: 40, r: 3 },
        { x: -110, y: 270, r: -2 },
      ]
    : [
        { x: -540, y: 30, r: -4 },
        { x: 0, y: 30, r: 3 },
        { x: 540, y: 30, r: -2 },
      ];

export const Labelled: React.FC<{ label: string; children: React.ReactNode; extra?: React.ReactNode }> = ({ label, children, extra }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
    {children}
    <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 22, color: C.grey, display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
      {label}
      {extra}
    </div>
  </div>
);

export const S2Problem: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { v } = useLayout();
  const slots = cardSlots(v);
  const cards = [<BadLogo key="a" />, <BadWeb key="b" />, <BadSocial key="c" />];

  // Camera: easy-ease pan across the three pieces, then pull back.
  const pan = prog(f, 8, 72);
  const pull = prog(f, 70, 92);
  const panAmt = v ? 170 : 420;
  const camX = v ? 0 : lerp(lerp(panAmt, -panAmt, pan), 0, pull);
  const camY = v ? lerp(lerp(panAmt, -panAmt, pan), 0, pull) : 0;
  const camS = lerp(1.12, v ? 0.98 : 0.94, pull);

  const back = prog(f, 90, 112, EASE.in);
  const out = exitP(f, 192);

  return (
    <Stage>
      <Camera scale={camS} x={camX} y={camY} push={prog(f, 0, 210) * 0.03}>
        <div
          style={{
            position: "absolute",
            opacity: lerp(1, 0.22, back) * (1 - out),
            filter: `blur(${back * 9}px)`,
            transform: `scale(${lerp(1, 0.94, back)})`,
          }}
        >
          {slots.map((s, i) => {
            const p = enter(f, fps, i * 4);
            return (
              <At
                key={i}
                x={s.x + drift(f, 4, 190, i * 50)}
                y={s.y + lerp(60, 0, p) + drift(f, 4, 160, i * 30)}
                style={{ opacity: Math.min(1, p * 1.5), transform: `translate(-50%, -50%) rotate(${s.r * p}deg) scale(${lerp(0.85, 1, p)})` }}
              >
                <Labelled label={COPY.problemLabels[i]}>{cards[i]}</Labelled>
              </At>
            );
          })}
          {/* "≠" between the pieces */}
          {[0, 1].map((i) => {
            const a = slots[i];
            const b = slots[i + 1];
            const p = enter(f, fps, 40 + i * 4);
            return (
              <At key={i} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - (v ? 0 : 22)} style={{ transform: `translate(-50%, -50%) scale(${p})` }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    background: C.red,
                    color: "#fff",
                    fontFamily: INTER,
                    fontWeight: 700,
                    fontSize: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 10px 24px -6px rgba(255,59,48,0.5)",
                  }}
                >
                  ≠
                </div>
              </At>
            );
          })}
        </div>
      </Camera>
      <At y={0}>
        <Words frame={f} lines={v ? [[COPY.problemHeadline[0]], [COPY.problemHeadline[1]]] : [COPY.problemHeadline]} start={94} exitAt={192} size={v ? 130 : 120} />
      </At>
    </Stage>
  );
};
