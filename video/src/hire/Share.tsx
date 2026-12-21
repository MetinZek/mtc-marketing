import React from "react";
import { ChatCircle, LinkSimple } from "@phosphor-icons/react";
import { Easing } from "remotion";
import { C, COPY, T } from "./config";
import { alive, At, Check, cl, ease, Emoji, EZ, Glow, INTER, Key, keyed, lerp, MIcon, mix, rgba, Ring, sp, Typed, useFmt, wave, World } from "./kit";
import { Site, SITE } from "./Site";

/*
 * Shot E — together (876 → 1016): a link snaps you and MTC together, then
 * the project page, and the camera settles on the client's comment.
 */

const E0 = T.cutD - 4;
const CHIP = { h: 66, l: 232, r: 132 };
const APP = { w: 1100, h: 640 };
const COMMENT = { x: 360, y: 126 };

// The push on the link keeps gathering speed into the cut.
const RUSH = Easing.bezier(0.3, 0.05, 0.8, 0.55);

const camE = (v: boolean): Key[] => [
  { f: E0, x: 0, y: 0, z: v ? 1.5 : 1.6 },
  { f: T.appIn, x: 0, y: 0, z: v ? 1.7 : 1.82, e: RUSH },
  { f: T.appIn + 1, x: 0, y: 0, z: v ? 0.84 : 1.24 },
  { f: T.appIn + 20, x: 0, y: 0, z: v ? 0.86 : 1.27, e: EZ.out },
  { f: T.appIn + 70, x: COMMENT.x, y: COMMENT.y - 8, z: v ? 2.0 : 2.3 },
  { f: T.wash + 30, x: COMMENT.x + 8, y: COMMENT.y - 4, z: v ? 2.12 : 2.42, e: EZ.soft },
];

const Chip: React.FC<{ label: string; w: number; blue: number }> = ({ label, w, blue }) => (
  <div
    style={{
      width: w,
      height: CHIP.h,
      borderRadius: CHIP.h / 2,
      background: "#fff",
      border: `2.5px solid ${mix(blue, 0, 1, "#d3d7df", C.blue)}`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: INTER,
      fontSize: 29,
      fontWeight: 500,
      letterSpacing: "-0.02em",
      color: mix(blue, 0, 1, C.ink, C.blue),
      boxShadow: "0 14px 30px -18px rgba(12,24,70,0.35)",
    }}
  >
    {label}
  </div>
);

const App: React.FC<{ f: number }> = ({ f }) => {
  const rows = ["Brand identity", "Website", "Social media", "Video"];
  return (
    <div
      style={{
        width: APP.w,
        height: APP.h,
        borderRadius: 26,
        background: "#fff",
        boxShadow: "0 60px 120px -50px rgba(12,24,70,0.35), 0 0 0 1.5px rgba(16,24,48,0.07)",
        position: "relative",
        overflow: "hidden",
        fontFamily: INTER,
      }}
    >
      {/* Top bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, borderBottom: "1px solid #eceef3", display: "flex", alignItems: "center", padding: "0 26px", gap: 12 }}>
        <MIcon size={32} />
        <div style={{ fontSize: 18, fontWeight: 600, color: C.ink }}>MTC</div>
        <div style={{ fontSize: 18, color: C.grey2 }}>/</div>
        <div style={{ fontSize: 18, color: C.grey }}>Harbor Coffee</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex" }}>
          {["#ffd7c2", "#d9e6ff", "#d2f0df"].map((c, i) => (
            <div key={c} style={{ width: 34, height: 34, borderRadius: "50%", background: c, border: "2.5px solid #fff", marginLeft: i ? -10 : 0 }} />
          ))}
        </div>
        <div style={{ marginLeft: 10, height: 38, padding: "0 18px", borderRadius: 19, background: C.blue, color: "#fff", fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center" }}>
          Share
        </div>
      </div>
      {/* Left: the delivered site */}
      <div style={{ position: "absolute", left: 30, top: 84 }}>
        <div style={{ fontSize: 26, fontWeight: 600, color: C.ink, letterSpacing: "-0.02em" }}>Website v1</div>
        <div style={{ marginTop: 4, fontSize: 16, color: C.grey }}>Delivered · 14 days</div>
        <div style={{ marginTop: 18, borderRadius: 16, overflow: "hidden", boxShadow: "0 0 0 1.5px rgba(16,24,48,0.07)" }}>
          <Site s={620 / SITE.w} />
        </div>
        <div style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ height: 46, padding: "0 14px", borderRadius: 23, border: "1.5px solid #e3e5eb", display: "flex", gap: 10, alignItems: "center" }}>
            <Emoji name="rocket" size={28} />
            <Emoji name="waving-hand" size={28} />
            <Emoji name="eyes" size={28} />
          </div>
          <div style={{ height: 46, padding: "0 18px", borderRadius: 23, border: "1.5px solid #e3e5eb", display: "flex", gap: 8, alignItems: "center", fontSize: 16, fontWeight: 500, color: C.ink2 }}>
            <ChatCircle size={20} /> Comment
          </div>
        </div>
      </div>
      {/* Right: activity */}
      <div style={{ position: "absolute", left: 680, top: 60, bottom: 0, width: 1, background: "#eceef3" }} />
      <div style={{ position: "absolute", left: 712, top: 84, width: 360 }}>
        <div style={{ display: "flex", gap: 26, fontSize: 17, fontWeight: 500, color: C.grey }}>
          <div style={{ color: C.ink, position: "relative" }}>
            Activity
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -12, height: 3, borderRadius: 2, background: C.blue }} />
          </div>
          <div>Files</div>
          <div>Tasks</div>
        </div>
        <div style={{ marginTop: 40, display: "flex", fontSize: 17, fontWeight: 600, color: C.ink }}>
          Deliverables
          <div style={{ flex: 1 }} />
          <span style={{ color: C.grey, fontWeight: 500 }}>4/4</span>
        </div>
        {rows.map((r) => (
          <div key={r} style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12, fontSize: 17, color: C.ink2 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={16} w={3} />
            </div>
            {r}
          </div>
        ))}
        <div style={{ marginTop: 26, height: 1, background: "#eceef3" }} />
        <div style={{ marginTop: 22, fontSize: 16, color: C.grey }}>1 Comment</div>
        <div style={{ marginTop: 16, display: "flex", gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: "#ffd7c2",
              color: "#8a4b2a",
              fontWeight: 600,
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {COPY.comment.init}
          </div>
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: C.ink }}>{COPY.comment.name}</span>
              <span style={{ fontSize: 15, color: C.blue, fontWeight: 500 }}>Website</span>
              <span style={{ fontSize: 15, color: C.grey2 }}>{COPY.comment.when}</span>
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
              <Typed text={COPY.comment.text} f={f} at={T.commentType} every={4} size={19} color={C.ink2} hold={5} fadeFor={12} />
              <div style={{ transform: `scale(${sp(f, T.commentType + 26, 10, 220)})`, marginLeft: -4 }}>
                <Emoji name="rocket" size={26} />
              </div>
            </div>
            <div style={{ marginTop: 10, fontSize: 16, fontWeight: 600, color: C.grey }}>Reply</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Share: React.FC<{ f: number }> = ({ f }) => {
  const { v } = useFmt();
  const k = keyed(f, camE(v));
  const cam = alive(f, k, 0.7);
  const circ = ease(f, E0 + 4, E0 + 20, EZ.out);
  const chipL = ease(f, T.chipL, T.chipL + 18, EZ.out);
  const chipR = ease(f, T.chipR, T.chipR + 18, EZ.out);
  const blue = ease(f, T.chipR + 4, T.chipR + 14);
  const linkOut = ease(f, T.appIn - 4, T.appIn + 8, EZ.in);
  const app = ease(f, T.appIn, T.appIn + 22, EZ.out);
  const zoomBlur = Math.sin(Math.PI * ease(f, T.appIn + 20, T.appIn + 70, EZ.inOut)) * 1.5;
  const bg = ease(f, E0 + 6, E0 + 14);
  const lx = -46 - 8 - CHIP.l / 2;
  const rx = 46 + 8 + CHIP.r / 2;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: bg }} />
      <World x={cam.x} y={cam.y} z={cam.z} blur={zoomBlur}>
        {f < T.appIn + 10 && (
          <>
            <Glow x={0} y={0} r={lerp(240, 520, chipL)} color="#9aa8ff" o={0.35 * (1 - linkOut)} />
            <Ring f={f} at={T.chipR + 6} x={0} y={0} r={170} color={C.blue} w={2.5} />
            <At x={lerp(-40, 0, chipL) + lx * chipL} y={wave(f, 150, 2.5)} o={cl(chipL * 2) * (1 - linkOut)} blur={linkOut * 14}>
              <Chip label={COPY.chips[0]} w={CHIP.l} blue={blue} />
            </At>
            <At x={rx * chipR} y={wave(f, 150, 2.5, 0.35)} o={cl(chipR * 2) * (1 - linkOut)} blur={linkOut * 14}>
              <Chip label={COPY.chips[1]} w={CHIP.r} blue={blue} />
            </At>
            <At x={lerp(-160, 0, circ)} y={lerp(90, 0, circ)} s={lerp(0.6, 1, circ) * (1 + 0.08 * Math.sin(Math.PI * blue))} o={cl(circ * 2) * (1 - linkOut)} blur={(1 - circ) * 14 + linkOut * 14}>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  background: mix(blue, 0, 1, "#15171c", C.blue),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 16px 34px -14px ${rgba(blue > 0.5 ? C.blue : "#000000", 0.6)}`,
                }}
              >
                <LinkSimple size={46} weight="bold" color="#fff" />
              </div>
            </At>
          </>
        )}
        {f >= T.appIn - 2 && (
          <>
            <Glow x={0} y={0} r={760} color={C.sky} o={0.12 * app} />
            <At x={0} y={0} s={lerp(1.05, 1, app)} o={app} blur={(1 - app) * 16}>
              <App f={f} />
            </At>
          </>
        )}
      </World>
    </div>
  );
};
