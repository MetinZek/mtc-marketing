import React from "react";
import { CheckCircle, ChatCircle, Eye } from "@phosphor-icons/react";
import { C, COPY, PHOTOS, T } from "./config";
import { alive, Arrow, At, cl, cursor, ease, EZ, Glow, INTER, Key, keyed, lerp, MIcon, PhotoSlot, useFmt, Wash, World } from "./kit";
import { Site, SITE } from "./Site";

/*
 * Shot D — delivered (750 → 892): the client's new website on a laptop in a
 * real room (photo slot), push in, match cut into the delivery card.
 */

const SCREEN = { w: 764, h: 478 }; // stand-in laptop screen (16:10)
const CARD = { w: 460, h: 540, thumbH: 288 };
const D0 = T.cutC;

const camD = (v: boolean): Key[] => [
  { f: D0, x: 0, y: 0, z: v ? 1.0 : 1.02 },
  { f: T.match, x: 0, y: -8, z: v ? 1.12 : 1.14, e: EZ.soft },
  { f: T.match + 14, x: 0, y: -14, z: v ? 1.9 : 2.0, e: EZ.in },
];

const ARROW = [
  { f: T.match + 10, x: 420, y: 380 },
  { f: T.match + 44, x: 168, y: 188 },
  { f: T.cutD, x: 150, y: 196 },
];

/** Stand-in laptop until the desk photo arrives (then the photo is the laptop). */
const Laptop: React.FC = () => (
  <div style={{ position: "relative", width: SCREEN.w + 36, height: SCREEN.h + 36 + 30 }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SCREEN.w + 36,
        height: SCREEN.h + 36,
        borderRadius: 26,
        background: "linear-gradient(180deg,#22242a,#0e0f12)",
        boxShadow: "inset 0 0 0 2px #3a3d44, 0 30px 60px -30px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ position: "absolute", left: 18, top: 18, width: SCREEN.w, height: SCREEN.h, borderRadius: 8, overflow: "hidden" }}>
        <Site s={SCREEN.w / SITE.w} />
      </div>
      <div style={{ position: "absolute", left: "50%", top: 6, width: 90, height: 14, marginLeft: -45, borderRadius: 7, background: "#0b0c0e" }} />
    </div>
    <div
      style={{
        position: "absolute",
        left: -70,
        right: -70,
        top: SCREEN.h + 34,
        height: 22,
        borderRadius: "4px 4px 18px 18px",
        background: "linear-gradient(180deg,#e4e6ea 0%,#b9bdc4 70%,#9ea2aa 100%)",
        boxShadow: "0 18px 30px -12px rgba(0,0,0,0.45)",
      }}
    />
  </div>
);

export const Card: React.FC<{ f: number }> = ({ f }) => (
  <div
    style={{
      width: CARD.w,
      height: CARD.h,
      borderRadius: 26,
      background: "#fff",
      boxShadow: "0 50px 100px -40px rgba(12,24,70,0.32), 0 0 0 1.5px rgba(16,24,48,0.06)",
      overflow: "hidden",
      fontFamily: INTER,
      position: "relative",
    }}
  >
    <div style={{ position: "relative", height: CARD.thumbH, overflow: "hidden" }}>
      <Site s={CARD.w / SITE.w} />
      <div
        style={{
          position: "absolute",
          left: 16,
          top: 16,
          height: 34,
          padding: "0 14px 0 12px",
          borderRadius: 17,
          background: "rgba(255,255,255,0.95)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 16,
          fontWeight: 600,
          color: C.ink,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#16b364", boxShadow: `0 0 0 ${3 + 2 * Math.sin(f / 6)}px rgba(22,179,100,0.18)` }} />
        {COPY.card.tag}
      </div>
    </div>
    <div style={{ padding: "22px 26px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <MIcon size={40} />
        <div style={{ fontSize: 17, fontWeight: 500, color: C.grey }}>{COPY.card.meta}</div>
      </div>
      <div style={{ marginTop: 16, fontSize: 24, fontWeight: 600, color: C.ink, letterSpacing: "-0.02em" }}>{COPY.card.title}</div>
      <div style={{ marginTop: 18, display: "flex", gap: 22, color: C.grey, fontSize: 17, fontWeight: 500, alignItems: "center" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Eye size={22} /> 2.4k
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <ChatCircle size={22} /> 18
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, color: C.blue }}>
          <CheckCircle size={22} weight="fill" /> 4/4 delivered
        </span>
      </div>
    </div>
  </div>
);

export const Device: React.FC<{ f: number }> = ({ f }) => {
  const { v } = useFmt();
  const cam = alive(f, keyed(f, camD(v)), 0.6);
  const zoomBlur = Math.sin(Math.PI * ease(f, T.match, T.match + 16)) * 6;
  // The shot resolves out of the widget's rush (blur → sharp).
  const settle = 1 - ease(f, D0, D0 + 16, EZ.out);
  // Match cut: white floods in as the camera dives into the screen.
  const cut = ease(f, T.match + 4, T.match + 12, EZ.inOut);
  const card = ease(f, T.match + 12, T.match + 36, EZ.out);
  const cardOut = ease(f, T.cutD - 4, T.cutD + 12, EZ.in);
  const ap = cursor(f, ARROW);
  const tilt = ease(f, T.match + 10, T.cutD + 14, EZ.soft);
  const camCard = alive(f, { x: 0, y: 0, z: lerp(v ? 1.12 : 1.02, v ? 1.2 : 1.1, ease(f, T.match + 10, T.cutD + 12, EZ.soft)) });

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {cut < 1 && (
        <>
          <PhotoSlot
            photo={PHOTOS.desk}
            standIn="radial-gradient(90% 70% at 50% 28%, #fbf8f3 0%, #ece3d6 45%, #c9b49a 70%, #8d6b4c 100%)"
            z={(1 + (cam.z - 1) * 0.35) * (1 + settle * 0.04)}
            y={-cam.y * 0.3}
            blur={settle * 10}
          />
          {!PHOTOS.desk && (
            <World x={cam.x} y={cam.y} z={cam.z * (1 + settle * 0.05)} blur={zoomBlur + settle * 10}>
              <At x={0} y={10}>
                <Laptop />
              </At>
            </World>
          )}
        </>
      )}
      <Wash color="#ffffff" o={cut} />
      {f >= T.match + 8 && (
        <World x={camCard.x} y={camCard.y} z={camCard.z}>
          <Glow x={30} y={40} r={lerp(300, 520, card)} color="#7f7bff" o={0.28 * card * (1 - cardOut)} />
          <Glow x={-60} y={-20} r={lerp(260, 460, card)} color={C.sky} o={0.32 * card * (1 - cardOut)} />
          <At x={0} y={(1 - card) * 20} s={lerp(1.08, 1, card) * (1 - cardOut * 0.05)} blur={(1 - card) * 14 + cardOut * 18} o={cl(card * 1.6) * (1 - cardOut)}>
            {/* A slow 3D turn keeps the card alive while it holds. */}
            <div
              style={{
                transform: `perspective(1600px) rotateY(${lerp(-9, 4, tilt)}deg) rotateX(${lerp(6, -2.5, tilt)}deg)`,
                transformOrigin: "50% 50%",
              }}
            >
              <Card f={f} />
            </div>
          </At>
          <Arrow x={ap.x} y={ap.y} o={ease(f, T.match + 14, T.match + 22) * (1 - cardOut)} />
        </World>
      )}
    </div>
  );
};

