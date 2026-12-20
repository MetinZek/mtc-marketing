import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage } from "../components/Layout";
import { drift, EASE, enter, exitP, INTER, lerp, prog } from "../theme";
import { L, L_COPY } from "./config";
import { Glass, Glow } from "./ui";

const CARD_W = 540;
const CARD_H = 675; // 4:5, fits both 16:9 and 9:16
const STARTS = [50, 70, 90, 110, 130]; // one project at a time
const COMMENT = 146;

const LinkIcon: React.FC = () => (
  <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

/** Scene 4 · Work: "Your brand 🔗 MTC", then the work, one project at a time. */
export const S4Work: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Chips
  const link = enter(f, fps, 0, 11);
  const left = enter(f, fps, 8, 14);
  const right = enter(f, fps, 13, 14);
  const chipsOut = prog(f, 42, 56, EASE.in);

  const out = exitP(f, 194, 16);

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Stage>
        <Camera push={prog(f, 0, 210) * 0.05}>
          <Glow size={1000} color={L.blueLight} opacity={0.3} blur={100} />
          <Glow x={260} y={260} size={700} color={L.violet} opacity={0.16} blur={100} />

          {/* Link chips */}
          {f < 58 && (
            <div style={{ position: "absolute", opacity: 1 - chipsOut, transform: `scale(${lerp(1, 1.35, chipsOut)})`, filter: `blur(${chipsOut * 12}px)` }}>
              <At x={lerp(0, -168, left)} style={{ opacity: Math.min(1, left * 2), transform: "translate(-50%, -50%)" }}>
                <div style={{ height: 70, padding: "0 70px 0 32px", borderRadius: 35, background: "#fff", border: "2px solid rgba(11,69,255,0.35)", boxShadow: "0 18px 40px -18px rgba(11,69,255,0.4)", display: "flex", alignItems: "center", fontFamily: INTER, fontSize: 30, fontWeight: 500, color: L.blue, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
                  {L_COPY.chipLeft}
                </div>
              </At>
              <At x={lerp(0, 132, right)} style={{ opacity: Math.min(1, right * 2), transform: "translate(-50%, -50%)" }}>
                <div style={{ height: 70, padding: "0 32px 0 64px", borderRadius: 35, background: L.blue, boxShadow: "0 18px 40px -14px rgba(11,69,255,0.6)", display: "flex", alignItems: "center", fontFamily: INTER, fontSize: 30, fontWeight: 600, color: "#fff", letterSpacing: "-0.01em" }}>
                  {L_COPY.chipRight}
                </div>
              </At>
              <At style={{ transform: `translate(-50%, -50%) scale(${link}) rotate(${lerp(-90, 0, link)}deg)` }}>
                <div style={{ width: 76, height: 76, borderRadius: 38, background: "#0b1d5c", border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px -8px rgba(11,29,92,0.6)" }}>
                  <LinkIcon />
                </div>
              </At>
            </div>
          )}

          {/* Work montage */}
          <div style={{ position: "absolute", opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
            {L_COPY.work.map((w, i) => {
              const s = STARTS[i];
              if (f < s) return null;
              const p = enter(f, fps, s, 15);
              const next = STARTS[i + 1];
              const gone = next ? prog(f, next, next + 12, EASE.in) : 0;
              if (gone >= 1) return null;
              return (
                <At
                  key={w.src}
                  y={lerp(90, 0, p) + drift(f, 3, 180)}
                  style={{
                    opacity: Math.min(1, p * 1.6) * (1 - gone),
                    transform: `translate(-50%, -50%) scale(${lerp(0.88, 1, p) * lerp(1, 0.94, gone)})`,
                    filter: `blur(${Math.max(0, 1 - p) * 14 + gone * 12}px)`,
                  }}
                >
                  <div style={{ width: CARD_W, height: CARD_H, borderRadius: 34, overflow: "hidden", position: "relative", boxShadow: "0 50px 100px -40px rgba(11,69,255,0.45), 0 20px 40px -20px rgba(15,23,42,0.35)" }}>
                    <Img src={staticFile(w.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 - 0.08 * Math.min(1, p)})` }} />
                    <div style={{ position: "absolute", left: 22, bottom: 22 }}>
                      <Glass w={0} h={52} r={26} style={{ width: "auto", padding: "0 22px", display: "flex", alignItems: "center", gap: 8, fontSize: 21, fontWeight: 500, color: L.grey, whiteSpace: "nowrap" }}>
                        <span style={{ color: L.ink, fontWeight: 650 }}>{w.name}</span> · {w.what}
                      </Glass>
                    </div>
                  </div>
                </At>
              );
            })}
            {/* Client comment, like the reference's "looks cool" */}
            {f >= COMMENT &&
              (() => {
                const p = enter(f, fps, COMMENT, 13);
                return (
                  <At x={250} y={250 + lerp(30, 0, p)} style={{ opacity: Math.min(1, p * 1.5), transform: `translate(-50%, -50%) scale(${lerp(0.8, 1, p)})` }}>
                    <Glass w={340} h={112} r={24} style={{ padding: "20px 24px", display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <div style={{ width: 46, height: 46, borderRadius: 23, background: `linear-gradient(135deg, ${L.blueLight}, ${L.violet}, ${L.pink})`, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 19, fontWeight: 650, color: L.ink }}>
                          {L_COPY.comment.who} <span style={{ color: L.blue, fontWeight: 500, marginLeft: 6 }}>now</span>
                        </div>
                        <div style={{ marginTop: 6, fontSize: 24, fontWeight: 500, color: L.ink, letterSpacing: "-0.02em" }}>{L_COPY.comment.text}</div>
                      </div>
                    </Glass>
                  </At>
                );
              })()}
          </div>
        </Camera>
      </Stage>
    </AbsoluteFill>
  );
};
