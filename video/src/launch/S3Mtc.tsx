import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera, Stage } from "../components/Layout";
import { drift, EASE, enter, exitP, INTER, lerp, prog } from "../theme";
import { L } from "./config";
import { BrowserFrame, Glow, Hand, MStroke, PhoneFrame, Ripple } from "./ui";

// The M's four strokes (in the MStroke 100 × 62 viewBox).
const SEG = [
  [8, 54, 36, 9],
  [36, 9, 38, 54],
  [38, 54, 66, 9],
  [66, 9, 68, 54],
];
const FROM = [
  { x: -620, y: -380, r: -160 },
  { x: 560, y: -420, r: 140 },
  { x: -540, y: 440, r: 120 },
  { x: 640, y: 380, r: -150 },
];
const M_W = 420; // rendered width of the M

const Gradient: React.FC<{ f: number; bloom: number }> = ({ f, bloom }) => {
  const a = 28 + Math.sin(f / 50) * 8;
  const b = 72 + Math.cos(f / 60) * 8;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(55% 60% at ${a}% 24%, rgba(43,140,255,${0.95 * bloom}), transparent 70%),
          radial-gradient(50% 55% at ${b}% 82%, rgba(255,95,168,${0.9 * bloom}), transparent 70%),
          radial-gradient(55% 55% at 72% 28%, rgba(123,92,255,${0.9 * bloom}), transparent 70%),
          ${L.blue}`,
      }}
    />
  );
};

/** Scene 3 · MTC: logo burst on MTC's gradient, then the app and the website. */
export const S3Mtc: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = M_W / 100;

  // A · logo burst (0–90)
  const bloom = prog(f, 0, 30, EASE.out);
  const draw = prog(f, 34, 58, EASE.inOut);
  const glow = prog(f, 36, 56) * (1 - prog(f, 70, 86));
  const through = prog(f, 66, 90, EASE.in);
  const white = prog(f, 74, 90);

  // B · phone (90–195)
  const phone = f >= 90 ? enter(f, fps, 92, 14) : 0;
  const phoneOut = exitP(f, 178, 17);

  // C · browser (195–300)
  const web = f >= 195 ? enter(f, fps, 196, 14) : 0;
  const webOut = exitP(f, 284, 16);

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {f < 92 && (
        <AbsoluteFill>
          <Gradient f={f} bloom={bloom} />
          <Stage>
            <Camera scale={lerp(1, 12, through)} push={prog(f, 0, 90) * 0.04}>
              <Glow size={760} color="#ffffff" opacity={0.18 + 0.35 * glow} blur={80} />
              <div style={{ position: "absolute", left: -M_W / 2, top: (-M_W * 0.62) / 2 }}>
                <svg width={M_W} height={M_W * 0.62} viewBox="-12 0 100 62" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${22 * glow}px rgba(255,255,255,0.9))` }}>
                  {SEG.map(([x1, y1, x2, y2], i) => {
                    const p = enter(f, fps, 4 + i * 4, 15);
                    const cx = (x1 + x2) / 2;
                    const cy = (y1 + y2) / 2;
                    const o = FROM[i];
                    return (
                      <g key={i} transform={`translate(${lerp(o.x / k, 0, p)} ${lerp(o.y / k, 0, p)}) rotate(${lerp(o.r, 0, p)} ${cx} ${cy})`} opacity={Math.min(1, p * 2) * (1 - draw)}>
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={13} strokeLinecap="round" />
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div style={{ position: "absolute", left: -M_W / 2, top: (-M_W * 0.62) / 2, opacity: draw > 0 ? 1 : 0 }}>
                <MStroke size={M_W} draw={1} glow={glow} />
              </div>
            </Camera>
          </Stage>
          <AbsoluteFill style={{ background: "#fff", opacity: white }} />
        </AbsoluteFill>
      )}

      {f >= 88 && f < 196 && (
        <Stage>
          <Camera push={prog(f, 90, 195) * 0.05}>
            <Glow x={-180} y={-60} size={760} color={L.blueLight} opacity={0.4 * phone} blur={90} />
            <Glow x={200} y={120} size={700} color={L.pink} opacity={0.28 * phone} blur={90} />
            <Glow x={40} y={-200} size={600} color={L.violet} opacity={0.25 * phone} blur={90} />
            <At
              y={lerp(260, 0, phone) + drift(f, 4, 160)}
              style={{
                opacity: Math.min(1, phone * 1.5) * (1 - phoneOut),
                transform: `translate(-50%, -50%) rotate(${lerp(10, 0, phone)}deg) scale(${lerp(0.85, 1, phone) * lerp(1, 2.4, phoneOut)})`,
                filter: `blur(${phoneOut * 16}px)`,
              }}
            >
              <PhoneFrame w={330}>
                <Sequence from={90} layout="none">
                  <OffthreadVideo src={staticFile("pf/balkanbee-app.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Sequence>
              </PhoneFrame>
            </At>
            <At y={400} style={{ opacity: prog(f, 112, 126) * (1 - phoneOut) }}>
              <div style={{ fontFamily: INTER, fontSize: 24, fontWeight: 500, color: L.grey, whiteSpace: "nowrap" }}>
                <span style={{ color: L.ink, fontWeight: 600 }}>Balkan Bee</span> · App
              </div>
            </At>
            <Ripple frame={f} at={150} x={30} y={40} color="#ffffff" size={260} />
            <Hand
              frame={f}
              keys={[
                { f: 118, x: 380, y: 360 },
                { f: 146, x: 30, y: 46 },
              ]}
              clicks={[150]}
              opacity={prog(f, 114, 122) * (1 - prog(f, 172, 180))}
            />
          </Camera>
        </Stage>
      )}

      {f >= 195 && (
        <Stage>
          <Camera push={prog(f, 195, 300) * 0.06}>
            <Glow x={-260} y={-40} size={900} color={L.blueLight} opacity={0.35 * web} blur={100} />
            <Glow x={300} y={140} size={760} color={L.violet} opacity={0.22 * web} blur={100} />
            <At
              y={lerp(80, 0, web)}
              style={{
                opacity: Math.min(1, web * 1.5) * (1 - webOut),
                transform: `translate(-50%, -50%) scale(${lerp(0.9, 1, web) * lerp(1, 0.94, webOut)})`,
                filter: `blur(${Math.max(0, 1 - web) * 14 + webOut * 10}px)`,
              }}
            >
              <BrowserFrame w={980} h={600} url="leo-gmbh.de">
                <Sequence from={195} layout="none">
                  <OffthreadVideo src={staticFile("pf/leo-web.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Sequence>
              </BrowserFrame>
            </At>
            <At y={360} style={{ opacity: prog(f, 214, 228) * (1 - webOut) }}>
              <div style={{ fontFamily: INTER, fontSize: 24, fontWeight: 500, color: L.grey, whiteSpace: "nowrap" }}>
                <span style={{ color: L.ink, fontWeight: 600 }}>Leo GmbH</span> · Website
              </div>
            </At>
          </Camera>
        </Stage>
      )}
    </AbsoluteFill>
  );
};
