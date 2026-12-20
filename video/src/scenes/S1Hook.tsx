import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage } from "../components/Layout";
import { Words } from "../components/Words";
import { C, COPY } from "../config";
import { drift, EASE, enter, exitP, INTER, lerp, prog, SHADOW } from "../theme";

const CARD_W = 600;
const GAP = 100;

const Message: React.FC<{ from: string; text: string; color: string }> = ({ from, text, color }) => (
  <div
    style={{
      width: CARD_W,
      height: 84,
      borderRadius: 22,
      background: "rgba(255,255,255,0.92)",
      boxShadow: SHADOW,
      display: "flex",
      alignItems: "center",
      gap: 18,
      padding: "0 22px",
      fontFamily: INTER,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 23,
        background: color,
        color: "#fff",
        fontWeight: 700,
        fontSize: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {from[0]}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontWeight: 700, fontSize: 21, color: C.ink, letterSpacing: "-0.01em" }}>{from}</div>
      <div style={{ fontWeight: 400, fontSize: 20, color: C.grey, whiteSpace: "nowrap" }}>{text}</div>
    </div>
    <div style={{ fontSize: 16, color: C.grey, alignSelf: "flex-start", marginTop: 18 }}>now</div>
  </div>
);

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = COPY.messages.length;

  // Stack recedes so the headline can take over.
  const back = prog(f, 100, 122, EASE.in);
  const out = exitP(f, 207);

  const count = Math.round(interpolate(f, [18, 80], [0, COPY.unread], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out }));
  const badge = enter(f, fps, 14);

  return (
    <Stage>
      <Camera push={prog(f, 0, 225, EASE.inOut) * 0.06}>
        <div
          style={{
            position: "absolute",
            opacity: lerp(1, 0.18, back) * (1 - out),
            transform: `scale(${1.15 * lerp(1, 0.9, back)})`,
            filter: `blur(${back * 10}px)`,
          }}
        >
          {COPY.messages.map((m, i) => {
            const p = enter(f, fps, 6 + i * 11);
            const y = (i - (n - 1) / 2) * GAP;
            const rot = [-1.4, 1.1, -0.8, 1.6, -1.2, 0.9][i % 6];
            return (
              <At
                key={m.from}
                x={drift(f, 4, 200, i * 40)}
                y={y + lerp(46, 0, p) + drift(f, 3, 170, i * 25)}
                style={{ opacity: Math.min(1, p * 1.5), transform: `translate(-50%, -50%) rotate(${rot * p}deg) scale(${lerp(0.88, 1, p)})` }}
              >
                <Message {...m} />
              </At>
            );
          })}
          {/* Unread badge */}
          <At x={CARD_W / 2 - 6} y={-((n - 1) / 2) * GAP - 46} style={{ transform: `translate(-50%, -50%) scale(${badge})` }}>
            <div
              style={{
                minWidth: 86,
                height: 58,
                padding: "0 16px",
                borderRadius: 29,
                background: C.red,
                color: "#fff",
                fontFamily: INTER,
                fontWeight: 700,
                fontSize: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 24px -6px rgba(255,59,48,0.55)",
                fontVariantNumeric: "tabular-nums",
                boxSizing: "border-box",
              }}
            >
              {count}
            </div>
          </At>
        </div>

        <At y={0}>
          <Words
            frame={f}
            lines={[COPY.hookLine1, COPY.hookLine2]}
            start={106}
            exitAt={207}
            accent={COPY.hookAccentWord}
          />
        </At>
      </Camera>
    </Stage>
  );
};
