import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage, useLayout } from "../components/Layout";
import { drift, EASE, enter, INTER, lerp, press, prog } from "../theme";
import { L, L_COPY } from "./config";
import { Glass, Glow, Hand, Ripple } from "./ui";

const T = {
  pillIn: 10,
  click1: 58,
  typeA: 62,
  typeB: 108,
  enter: 114,
  expA: 120,
  expB: 156,
  chips: 146,
  checks: 164,
  btnIn: 170,
  zoomA: 190,
  zoomB: 232,
  click2: 280,
  pubA: 286,
  pubB: 326,
  live: 328,
  exitA: 340,
  exitB: 360,
};
const BTN_Y = 150;
const CHIP_POS = [
  { x: -162, y: -83 },
  { x: 162, y: -83 },
  { x: -162, y: 5 },
  { x: 162, y: 5 },
];

const Check: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "relative", width: 30, height: 30 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 15, border: `2px solid ${L.line}` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 15, background: L.blue, transform: `scale(${on})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={18} height={18} viewBox="0 0 24 24">
        <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

/** Scene 2 · Problem → brief: input over the photo, then the Publish close-up. */
export const S2Brief: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { v } = useLayout();
  const ZOOM = v ? 1.45 : 1.9; // the narrow frame needs a gentler close-up

  // Background photo: overexposed reveal, slow parallax, depth blur in the close-up.
  const reveal = prog(f, 0, 44, EASE.out);
  const z = prog(f, T.zoomA, T.zoomB);
  const bgBlur = lerp(30, 7, reveal) + z * 12;
  const bright = lerp(1.7, 1, reveal);

  // Card: pill → brief
  const pill = enter(f, fps, T.pillIn, 13);
  const ex = prog(f, T.expA, T.expB);
  const w = lerp(760, 720, ex);
  const h = lerp(100, 500, ex);
  const chars = Math.floor(interpolate(f, [T.typeA, T.typeB], [0, L_COPY.brief.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = f >= T.click1 && f < T.expB && (f < T.typeB || Math.floor(f / 14) % 2 === 0);
  const pillPress = press(f, T.enter);

  // Camera
  const exit = prog(f, T.exitA, T.exitB, EASE.in);
  const camS = lerp(1, ZOOM, z) * lerp(1, 7, exit);
  const camY = -BTN_Y * z;

  // Publish button states
  const btn = f >= T.btnIn ? enter(f, fps, T.btnIn, 13) : 0;
  const hover = prog(f, 266, 276) * (1 - prog(f, T.live, T.live + 20));
  const fill = prog(f, T.pubA, T.pubB, EASE.inOut);
  const liveP = f >= T.live ? enter(f, fps, T.live, 11) : 0;
  const btnPress = press(f, T.click2);

  const hand1 = [
    { f: 26, x: 440, y: 280 },
    { f: 56, x: -150, y: 14 },
    { f: 96, x: -150, y: 14 },
    { f: 124, x: 120, y: 120 },
  ];
  const hand2 = [
    { f: 222, x: 300, y: 430 },
    { f: 268, x: 40, y: BTN_Y + 14 },
  ];

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={staticFile("pf/bg-lamahill.webp")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.2 + z * 0.15 + exit * 0.3}) translateX(${drift(f, 14, 600) + lerp(-20, 20, prog(f, 0, 360))}px)`,
            filter: `blur(${bgBlur}px) brightness(${bright}) saturate(1.05)`,
          }}
        />
        {/* soft light from the top, like the reference's sky */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)" }} />
        <AbsoluteFill style={{ background: "#fff", opacity: 1 - prog(f, 0, 26) }} />
      </AbsoluteFill>

      <Stage>
        <Camera scale={camS} y={camY} push={prog(f, 0, 360) * 0.03}>
          <Glow y={lerp(0, BTN_Y, z)} size={900} color={L.blueLight} opacity={0.25 + 0.25 * hover + 0.35 * liveP} blur={90} />
          {/* Brief card */}
          <At
            style={{
              opacity: Math.min(1, pill * 1.4),
              transform: `translate(-50%, -50%) translateY(${lerp(50, 0, pill)}px) scale(${lerp(0.9, 1, pill) * pillPress})`,
              filter: `blur(${Math.max(0, 1 - pill) * 12 + z * 3}px)`,
            }}
          >
            <Glass w={w} h={h} r={lerp(50, 34, ex)}>
              {/* Input row */}
              <div style={{ position: "absolute", left: 22, right: 22, top: 0, height: 100, display: "flex", alignItems: "center", gap: 18 }}>
                <Img src={staticFile("mtc-icon.png")} style={{ width: 56, height: 56, borderRadius: 16 }} />
                <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.02em", color: chars ? L.ink : "#a1a1a6", whiteSpace: "nowrap" }}>
                  {chars ? (
                    <>
                      {L_COPY.brief.slice(0, Math.min(chars, 9))}
                      <span style={{ color: chars > 9 ? L.blue : L.ink }}>{L_COPY.brief.slice(9, chars)}</span>
                    </>
                  ) : (
                    L_COPY.placeholder
                  )}
                  <span style={{ display: "inline-block", width: 3, height: 34, marginLeft: 3, verticalAlign: "middle", background: L.blue, opacity: caret ? 1 : 0 }} />
                </div>
                <div style={{ marginLeft: "auto", width: 56, height: 56, borderRadius: 28, background: chars >= L_COPY.brief.length ? L.blue : L.paper, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700 }}>
                  ↑
                </div>
              </div>
              {/* Services */}
              <div style={{ position: "absolute", left: 0, top: 100, right: 0, height: 1, background: L.line, opacity: ex }} />
            </Glass>
          </At>
          {L_COPY.services.map((s, i) => {
            const p = f >= T.chips + i * 5 ? enter(f, fps, T.chips + i * 5) : 0;
            const on = f >= T.checks + i * 6 ? enter(f, fps, T.checks + i * 6, 11) : 0;
            const c = CHIP_POS[i];
            return (
              <At key={s} x={c.x} y={c.y + lerp(30, 0, p)} style={{ opacity: Math.min(1, p * 1.5) * Math.min(1, ex * 2), transform: `translate(-50%, -50%) scale(${lerp(0.9, 1, p)})`, filter: `blur(${z * 3}px)` }}>
                <div
                  style={{
                    width: 316,
                    height: 74,
                    borderRadius: 20,
                    background: on > 0.5 ? "rgba(11,69,255,0.07)" : L.paper,
                    border: `1.5px solid ${on > 0.5 ? "rgba(11,69,255,0.35)" : "transparent"}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "0 20px",
                    boxSizing: "border-box",
                    fontFamily: INTER,
                    fontSize: 23,
                    fontWeight: 600,
                    color: L.ink,
                  }}
                >
                  <Check on={on} />
                  {s}
                </div>
              </At>
            );
          })}
          {/* Publish: the hero of the close-up */}
          <At y={BTN_Y + lerp(30, 0, btn)} style={{ opacity: Math.min(1, btn * 1.5), transform: `translate(-50%, -50%) scale(${lerp(0.9, 1, btn) * btnPress * (1 + hover * 0.02)})` }}>
            <div
              style={{
                width: 640,
                height: 96,
                borderRadius: 26,
                background: `linear-gradient(180deg, #3a78ff 0%, ${L.blue} 100%)`,
                position: "relative",
                overflow: "hidden",
                boxShadow: `0 24px 50px -16px rgba(11,69,255,${0.6 + 0.3 * hover}), inset 0 1px 0 rgba(255,255,255,0.35), 0 0 ${60 * (hover + liveP)}px rgba(43,140,255,${0.55 * (hover + liveP)})`,
                fontFamily: INTER,
                color: "#fff",
              }}
            >
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: "rgba(255,255,255,0.18)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 32, fontWeight: 600, letterSpacing: "-0.01em" }}>
                {f < T.pubA ? (
                  L_COPY.publish
                ) : f < T.live ? (
                  <>
                    <svg width={30} height={30} viewBox="0 0 24 24" style={{ transform: `rotate(${f * 12}deg)` }}>
                      <circle cx={12} cy={12} r={9} stroke="rgba(255,255,255,0.35)" strokeWidth={3} fill="none" />
                      <path d="M12 3a9 9 0 0 1 9 9" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
                    </svg>
                    {L_COPY.publishing}
                  </>
                ) : (
                  <>
                    <span style={{ display: "inline-flex", width: 34, height: 34, borderRadius: 17, background: "#fff", alignItems: "center", justifyContent: "center", transform: `scale(${liveP})` }}>
                      <svg width={20} height={20} viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" stroke={L.blue} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {L_COPY.live}
                  </>
                )}
              </div>
            </div>
          </At>
          <Ripple frame={f} at={T.click1} x={-150} y={8} color={L.blueLight} size={240} />
          <Ripple frame={f} at={T.click2} x={40} y={BTN_Y} color="#ffffff" size={420} />
          <Hand frame={f} keys={hand1} clicks={[T.click1]} opacity={prog(f, 22, 30) * (1 - prog(f, 112, 124))} />
          <Hand frame={f} keys={hand2} clicks={[T.click2]} opacity={prog(f, 218, 226) * (1 - prog(f, T.exitA, T.exitA + 8))} scale={1 / lerp(1, ZOOM, z)} />
        </Camera>
      </Stage>
    </AbsoluteFill>
  );
};
