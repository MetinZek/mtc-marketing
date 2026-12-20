import React from "react";
import { AbsoluteFill, Img, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage } from "../components/Layout";
import { drift, EASE, enter, INTER, lerp, prog } from "../theme";
import { L, L_COPY } from "./config";
import { Glow } from "./ui";

const WORD_AT = [6, 18, 38, 50];
const LOGO_RATIO = 1903 / 545;

/** Scene 5 · "Less noise. More brand." then the logo on MTC blue. */
export const S5End: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wash = lerp(0.65, 0.22, prog(f, 0, 40));
  const wipe = prog(f, 96, 116, EASE.inOut);
  const logo = prog(f, 108, 136, EASE.out);
  const url = f >= 126 ? enter(f, fps, 126, 14) : 0;

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Stage>
        <Camera push={prog(f, 0, 100) * 0.04}>
          <Glow x={-240} y={-120} size={900} color={L.blueLight} opacity={wash} blur={110} />
          <Glow x={260} y={140} size={800} color={L.violet} opacity={wash * 0.6} blur={110} />
          <At>
            <div style={{ display: "flex", gap: 20, fontFamily: INTER, fontSize: 78, fontWeight: 500, letterSpacing: "-0.04em", whiteSpace: "nowrap" }}>
              {L_COPY.tagline.map((w, i) => {
                const s = WORD_AT[i];
                const p = f >= s ? enter(f, fps, s, 15) : 0;
                const color = interpolateColors(f, [s + 10, s + 24], [L.blue, L.ink]);
                return (
                  <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.5), color, transform: `translateY(${lerp(22, 0, p)}px)`, filter: `blur(${Math.max(0, 1 - p) * 8}px)`, marginLeft: i === 2 ? 14 : 0 }}>
                    {w}
                  </span>
                );
              })}
            </div>
          </At>
        </Camera>
      </Stage>

      {/* MTC blue wipes up, like the reference's brand end card */}
      <AbsoluteFill style={{ transform: `translateY(${(1 - wipe) * 100}%)` }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, #3a7bff 0%, ${L.blue} 48%, #071c66 100%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(45% 40% at 50% 45%, rgba(123,92,255,0.45), transparent 70%)` }} />
        <Stage>
          <Camera push={prog(f, 100, 180) * 0.04}>
            <At y={-20 + drift(f, 3, 200)} style={{ opacity: logo, transform: `translate(-50%, -50%) scale(${lerp(0.92, 1, logo)})`, filter: `blur(${(1 - logo) * 12}px)` }}>
              <Img src={staticFile("mtc-logo.png")} style={{ width: 520, height: 520 / LOGO_RATIO, display: "block", filter: "brightness(0) invert(1)" }} />
            </At>
            <At y={150} style={{ opacity: Math.min(1, url * 1.4), transform: `translate(-50%, -50%) translateY(${lerp(16, 0, url)}px)` }}>
              <div style={{ fontFamily: INTER, fontSize: 28, fontWeight: 500, color: "rgba(255,255,255,0.8)", letterSpacing: "-0.01em" }}>{L_COPY.url}</div>
            </At>
          </Camera>
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
