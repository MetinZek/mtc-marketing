import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage } from "../components/Layout";
import { drift, EASE, enter, INTER, lerp, prog } from "../theme";
import { L, L_COPY } from "./config";
import { Glass, Glow, Hand, Ripple } from "./ui";

// Card geometry (stage units, origin = center)
const CW = 620;
const CH = 270;
const FIX = { x: CW / 2 - 34 - 74, y: CH / 2 - 34 - 29 }; // center of "Fix it"
const CLICK = 100;

/** Scene 1 · Hook: the warning, red glow, the hand clicks "Fix it". */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card = enter(f, fps, 2, 13);
  const badge = enter(f, fps, 18, 10);
  const red = prog(f, 4, 50, EASE.out) * (1 - prog(f, CLICK, CLICK + 26));
  const blue = prog(f, CLICK, CLICK + 26);
  const pulse = 1 + Math.sin(f / 9) * 0.05;
  const hover = prog(f, 86, 96);

  // Push through the button into the next scene.
  const push = prog(f, 122, 150, EASE.in);

  const keys = [
    { f: 40, x: 460, y: 330 },
    { f: 86, x: FIX.x + 6, y: FIX.y + 4 },
  ];

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Stage>
        <Camera scale={lerp(1, 3.4, push)} x={-FIX.x * push} y={-FIX.y * push} push={prog(f, 0, 150) * 0.05}>
          <Glow size={1000} color={L.red} opacity={0.34 * red * pulse} blur={80} />
          <Glow size={1100} color={L.blue} opacity={0.3 * blue} blur={80} />
          <At style={{ opacity: Math.min(1, card * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(40, 0, card) + drift(f, 3, 200)}px) scale(${lerp(0.72, 1, card)})`, filter: `blur(${Math.max(0, 1 - card) * 14}px)` }}>
            <Glass w={CW} h={CH} style={{ padding: 34 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                  <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />
                ))}
                <div style={{ marginLeft: 12, fontSize: 25, fontWeight: 700, color: L.red, letterSpacing: "-0.01em" }}>{L_COPY.warningTitle}</div>
              </div>
              <div style={{ marginTop: 18, fontSize: 31, fontWeight: 500, color: L.ink, lineHeight: 1.22, letterSpacing: "-0.025em" }}>
                {L_COPY.warningText[0]}
                <br />
                {L_COPY.warningText[1]}
              </div>
              <div style={{ position: "absolute", right: 34, bottom: 34, display: "flex", gap: 12 }}>
                <div style={{ height: 58, padding: "0 26px", borderRadius: 29, background: L.paper, color: L.grey, fontSize: 21, fontWeight: 600, display: "flex", alignItems: "center" }}>{L_COPY.ignore}</div>
                <div
                  style={{
                    width: 148,
                    height: 58,
                    borderRadius: 29,
                    background: L.blue,
                    color: "#fff",
                    fontSize: 21,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 12px 26px -8px rgba(11,69,255,${0.5 + 0.4 * hover}), 0 0 ${30 * hover}px rgba(43,140,255,${0.6 * hover})`,
                    transform: `scale(${1 + hover * 0.04})`,
                  }}
                >
                  {L_COPY.fix}
                </div>
              </div>
            </Glass>
          </At>
          {/* Badge, like the reference's unread count */}
          <At x={CW / 2 - 8} y={-CH / 2 + 8} style={{ transform: `translate(-50%, -50%) scale(${badge * (1 - blue * 0.999)})` }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: L.red, color: "#fff", fontFamily: INTER, fontWeight: 700, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px -6px rgba(255,59,48,0.6)" }}>!</div>
          </At>
          <Ripple frame={f} at={CLICK} x={FIX.x} y={FIX.y} color={L.blueLight} />
          <Hand frame={f} keys={keys} clicks={[CLICK]} opacity={prog(f, 36, 44) * (1 - prog(f, 124, 132))} />
        </Camera>
      </Stage>
      {/* Push-through fades to white */}
      <AbsoluteFill style={{ background: "#fff", opacity: prog(f, 136, 150) }} />
    </AbsoluteFill>
  );
};
