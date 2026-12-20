import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GoodLogo, GoodSocial, GoodWeb } from "../components/BrandCards";
import { Cursor } from "../components/Cursor";
import { At, Camera, Stage, useLayout } from "../components/Layout";
import { Words } from "../components/Words";
import { C, COPY } from "../config";
import { drift, EASE, enter, exitP, INTER, lerp, press, prog, SHADOW } from "../theme";
import { cardSlots, Labelled } from "./S2Problem";

// Window geometry (stage units). Top-left corner of the window:
const WW = 760;
const WH = 480;
const WX = -WW / 2;
const WY = -WH / 2;
const FIELD = { top: 150, h: 80 };
const CHIPS = { top: 256, h: 52 };
const BTN = { top: 350, h: 86 };
const BTN_CY = WY + BTN.top + BTN.h / 2; // 153
const FIELD_CY = WY + FIELD.top + FIELD.h / 2; // -50

const T = {
  click1: 54,
  typeA: 58,
  typeB: 128,
  chips: 134,
  zoomA: 148,
  zoomB: 180,
  click2: 182,
  backA: 190,
  backB: 226,
  winOut: 204,
  cards: 214,
  fill: [226, 262] as const,
  check: 266,
  headline: 250,
  exit: 343,
};

const Check: React.FC<{ s: number; size?: number }> = ({ s, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${s})` }}>
    <circle cx={12} cy={12} r={12} fill={C.green} />
    <path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Window: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const chars = Math.floor(interpolate(f, [T.typeA, T.typeB], [0, COPY.brief.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const typing = f >= T.typeA && f < T.typeB + 20;
  const caretOn = typing && (f < T.typeB || Math.floor(f / 15) % 2 === 0);
  const focused = f >= T.click1;
  const btnPress = press(f, T.click2);
  const btnDown = prog(f, T.click2, T.click2 + 4) * (1 - prog(f, T.click2 + 6, T.click2 + 14));

  return (
    <div
      style={{
        position: "absolute",
        left: WX,
        top: WY,
        width: WW,
        height: WH,
        borderRadius: 30,
        background: "#fff",
        boxShadow: SHADOW,
        fontFamily: INTER,
      }}
    >
      {/* Header */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 36, height: 48, display: "flex", alignItems: "center", gap: 16 }}>
        <Img src={staticFile("mtc-icon.png")} style={{ width: 48, height: 48, borderRadius: 13 }} />
        <div style={{ fontWeight: 700, fontSize: 28, color: C.ink, letterSpacing: "-0.02em" }}>{COPY.windowTitle}</div>
        <div style={{ marginLeft: "auto", fontWeight: 500, fontSize: 20, color: C.grey }}>{COPY.windowApp}</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 112, fontWeight: 500, fontSize: 21, color: C.grey }}>{COPY.fieldLabel}</div>
      {/* Field */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: FIELD.top,
          height: FIELD.h,
          borderRadius: 18,
          background: C.paper,
          border: `2px solid ${focused ? C.blue : C.line}`,
          boxShadow: focused ? `0 0 0 5px ${C.blueTint}` : "none",
          display: "flex",
          alignItems: "center",
          padding: "0 26px",
          fontSize: 27,
          fontWeight: 500,
          color: C.ink,
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {COPY.brief.slice(0, chars)}
        <span style={{ display: "inline-block", width: 3, height: 32, marginLeft: 2, background: C.blue, opacity: caretOn ? 1 : 0 }} />
      </div>
      {/* Chips */}
      <div style={{ position: "absolute", left: 40, top: CHIPS.top, height: CHIPS.h, display: "flex", gap: 14 }}>
        {COPY.chips.map((c, i) => {
          const p = enter(f, fps, T.chips + i * 6, 12);
          const on = Math.min(1, Math.max(0, p));
          return (
            <div
              key={c}
              style={{
                height: CHIPS.h,
                padding: "0 22px",
                borderRadius: 26,
                border: `2px solid ${on > 0.5 ? C.blue : C.line}`,
                background: on > 0.5 ? C.blueTint : "#fff",
                color: on > 0.5 ? C.blue : C.grey,
                fontWeight: 600,
                fontSize: 22,
                display: "flex",
                alignItems: "center",
                gap: 8,
                transform: `scale(${1 + Math.sin(Math.min(1, p) * Math.PI) * 0.06})`,
              }}
            >
              <span style={{ display: "inline-block", width: on > 0.5 ? 20 : 0, overflow: "hidden", transition: "none" }}>✓</span>
              {c}
            </div>
          );
        })}
      </div>
      {/* Button */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: BTN.top,
          height: BTN.h,
          borderRadius: 20,
          background: btnDown > 0 ? `color-mix(in srgb, ${C.blue}, #000 ${btnDown * 18}%)` : C.blue,
          color: "#fff",
          fontWeight: 600,
          fontSize: 29,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          transform: `scale(${btnPress})`,
          boxShadow: "0 16px 30px -12px rgba(11,69,255,0.6)",
        }}
      >
        {COPY.button} <span style={{ fontSize: 30 }}>→</span>
      </div>
    </div>
  );
};

export const S3Fix: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { v } = useLayout();

  // Window
  const win = enter(f, fps, 0);
  const winOut = exitP(f, T.winOut);

  // Camera: zoom into the button on the click, ease back for the result.
  const zin = prog(f, T.zoomA, T.zoomB);
  const zback = prog(f, T.backA, T.backB);
  const z = zin * (1 - zback);
  const camScale = lerp(1, 1.3, z);
  const camY = lerp(0, -BTN_CY, z);

  const cursorKeys = [
    { f: 20, x: 430, y: 340 },
    { f: 52, x: -120, y: FIELD_CY + 6 },
    { f: 140, x: -120, y: FIELD_CY + 6 },
    { f: 176, x: 30, y: BTN_CY + 8 },
  ];
  const cursorOp = prog(f, 16, 26) * (1 - exitP(f, T.winOut - 6, 14));

  const slots = cardSlots(v).map((s) => ({ ...s, y: s.y + (v ? 40 : 0) }));
  const cards = [<GoodLogo key="a" />, <GoodWeb key="b" />, <GoodSocial key="c" />];
  const out = exitP(f, T.exit);

  return (
    <Stage>
      <Camera scale={camScale} y={camY} push={prog(f, 0, 360) * 0.03}>
        {/* Brief window */}
        <div
          style={{
            position: "absolute",
            opacity: Math.min(1, win * 1.4) * (1 - winOut),
            transform: `translateY(${lerp(50, 0, win) - 30 * winOut}px) scale(${lerp(0.9, 1, win) * lerp(1, 0.92, winOut)})`,
          }}
        >
          <Window f={f} fps={fps} />
          <Cursor frame={f} keys={cursorKeys} clicks={[T.click1, T.click2]} opacity={cursorOp} />
        </div>

        {/* Result: one consistent brand */}
        <div style={{ position: "absolute", opacity: 1 - out, filter: `blur(${out * 8}px)` }}>
          {slots.map((s, i) => {
            const p = enter(f, fps, T.cards + i * 4);
            const fill = prog(f, T.fill[0] + i * 4, T.fill[1] + i * 4, EASE.inOut);
            const ck = enter(f, fps, T.check + i * 4, 11);
            return (
              <At
                key={i}
                x={s.x + drift(f, 4, 200, i * 50)}
                y={s.y + lerp(70, 0, p) + drift(f, 4, 170, i * 30)}
                style={{ opacity: f < T.cards ? 0 : Math.min(1, p * 1.5), transform: `translate(-50%, -50%) scale(${lerp(0.85, 1, p)})` }}
              >
                <Labelled
                  label={COPY.fixLabels[i]}
                  extra={
                    <span style={{ position: "relative", display: "inline-flex", width: 70, height: 26, alignItems: "center" }}>
                      <span style={{ position: "absolute", left: 0, width: 70, height: 6, borderRadius: 3, background: C.line, opacity: 1 - ck }} />
                      <span style={{ position: "absolute", left: 0, width: 70 * fill, height: 6, borderRadius: 3, background: C.blue, opacity: 1 - ck }} />
                      <span style={{ position: "absolute", left: 0 }}>
                        <Check s={f >= T.check + i * 4 ? ck : 0} />
                      </span>
                    </span>
                  }
                >
                  {cards[i]}
                </Labelled>
              </At>
            );
          })}
          {/* "=" between the pieces, the answer to the problem's "≠" */}
          {[0, 1].map((i) => {
            const a = slots[i];
            const b = slots[i + 1];
            const p = f >= 276 + i * 4 ? enter(f, fps, 276 + i * 4) : 0;
            return (
              <At key={i} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - (v ? 0 : 22)} style={{ transform: `translate(-50%, -50%) scale(${p})` }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    background: C.blue,
                    color: "#fff",
                    fontFamily: INTER,
                    fontWeight: 700,
                    fontSize: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 10px 24px -6px rgba(11,69,255,0.5)",
                  }}
                >
                  =
                </div>
              </At>
            );
          })}
          <At y={v ? -420 : -330}>
            <Words
              frame={f}
              lines={v ? [COPY.fixHeadline1, COPY.fixHeadline2] : [[...COPY.fixHeadline1, ...COPY.fixHeadline2]]}
              start={T.headline}
              exitAt={T.exit}
              size={v ? 82 : 88}
              accent="matches."
              accentColor={C.blue}
            />
          </At>
        </div>
      </Camera>
    </Stage>
  );
};
