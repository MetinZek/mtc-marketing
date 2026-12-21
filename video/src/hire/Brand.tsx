import React from "react";
import { Code, House, Megaphone, PenNib, Question, VideoCamera } from "@phosphor-icons/react";
import { Easing } from "remotion";
import { C, COPY, T } from "./config";
import {
  alive,
  Arrow,
  At,
  Check,
  cl,
  cursor,
  ease,
  EZ,
  Glow,
  Hand,
  INTER,
  Key,
  keyed,
  lerp,
  M_BOX,
  M_PIECES,
  M_R,
  MGlyph,
  MIcon,
  mix,
  press,
  rgba,
  Ring,
  sp,
  useFmt,
  Wash,
  wave,
  World,
} from "./kit";

/*
 * Shot B — MTC (506 → 700): the M builds itself from four strokes on the
 * brand blue, flies into the header of the MTC popup, the team checks in,
 * close-up on "Start project", click, blue bloom.
 * Shot C — working (700 → 750): a dark progress widget counts the days.
 */

const MH = 230; // M glyph height when built
const K = MH / M_BOX.h;
const POP = { w: 470, h: 560 };
const HEAD = { x: -186, y: -232, size: 48 };
const ITEM_Y = [-140, -54, 32, 118];
const BTN = { y: 214, w: 414, h: 76 };
const ICONS = [PenNib, Code, Megaphone, VideoCamera];

// Where each stroke flies in from (offset in px, start rotation, start scale).
const FROM = [
  { x: -760, y: 420, r: -95, s: 2.6 },
  { x: -180, y: -640, r: 120, s: 2.2 },
  { x: 260, y: 660, r: -140, s: 2.4 },
  { x: 820, y: -300, r: 85, s: 2.8 },
];

const ARROW = [
  { f: T.cursorIn, x: 470, y: 470 },
  { f: T.toHand, x: 70, y: BTN.y + 6 },
  { f: T.startClick - 2, x: 58, y: BTN.y + 2 },
  { f: T.cutB, x: 66, y: BTN.y + 10 },
];

const camB = (v: boolean): Key[] => [
  { f: T.logo, x: 0, y: 0, z: v ? 1.25 : 1.16 },
  { f: T.lock + 4, x: 0, y: 0, z: v ? 1.06 : 1.0, e: EZ.out },
  { f: T.toWhite, x: 0, y: 0, z: v ? 1.04 : 0.99, e: EZ.soft },
  { f: T.popIn + 24, x: 0, y: 0, z: v ? 1.12 : 1.04 },
  { f: T.zoom, x: 0, y: 6, z: v ? 1.17 : 1.1, e: EZ.soft },
  { f: T.zoom + 30, x: v ? 10 : 14, y: 162, z: v ? 1.9 : 2.05 },
  { f: T.cutB, x: v ? 14 : 18, y: 166, z: v ? 1.98 : 2.14, e: EZ.soft },
];

/** The M, as four capsules that can fly in independently. */
const Pieces: React.FC<{ f: number; col: string }> = ({ f, col }) => (
  <>
    {M_PIECES.map((p, i) => {
      const a = T.logo + i * 2;
      const t = ease(f, a, a + 32, Easing.bezier(0.18, 0.86, 0.24, 1));
      const settle = sp(f, a + 6, 11, 120);
      const fr = FROM[i];
      const x = (p.x * K) * 1 + fr.x * (1 - t);
      const y = (p.y * K) * 1 + fr.y * (1 - t);
      const rot = p.ang + fr.r * (1 - settle);
      const s = lerp(fr.s, 1, t);
      const blur = (1 - t) ** 1.6 * 16;
      const w = (p.len + M_R * 2) * K;
      const h = M_R * 2 * K;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - w / 2,
            top: y - h / 2,
            width: w,
            height: h,
            borderRadius: h / 2,
            background: col,
            opacity: ease(f, a, a + 5),
            transform: `rotate(${rot}deg) scale(${s})`,
            filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
          }}
        />
      );
    })}
  </>
);

const Item: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const at = T.items + i * 4;
  const inn = sp(f, at, 16, 170);
  const chk = sp(f, at + 12 + i * 2, 12, 200);
  const draw = ease(f, at + 14 + i * 2, at + 24 + i * 2, EZ.out);
  const Ic = ICONS[i];
  return (
    <At x={0} y={ITEM_Y[i] + (1 - inn) * 16} o={cl(inn * 1.5)}>
      <div
        style={{
          width: 414,
          height: 72,
          borderRadius: 16,
          background: "#f3f4f8",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 14,
          boxSizing: "border-box",
          fontFamily: INTER,
        }}
      >
        <Ic size={28} weight="regular" color={C.ink} />
        <div style={{ fontSize: 23, fontWeight: 500, color: C.ink, letterSpacing: "-0.02em" }}>{COPY.team[i]}</div>
        <div style={{ flex: 1 }} />
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: C.blue,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${chk})`,
            boxShadow: `0 6px 14px -6px ${rgba(C.blue, 0.7)}`,
          }}
        >
          <Check size={20} p={draw} w={3} />
        </div>
      </div>
    </At>
  );
};

const Popup: React.FC<{ f: number; headIcon: number }> = ({ f, headIcon }) => {
  const inn = ease(f, T.popIn + 2, T.popIn + 30, EZ.out);
  const btnIn = sp(f, T.items + 22, 15, 170);
  const name = COPY.app;
  const typed = Math.round(cl((f - (T.popIn + 22)) / 15) * name.length);
  const shimmer = ease(f, T.zoom + 10, T.zoom + 34, EZ.soft);
  const hover = ease(f, T.toHand - 4, T.toHand + 4);
  const clickS = press(f, T.startClick, 0.035);
  return (
    <At x={0} y={wave(f, 320, 2)} o={inn} s={0.93 + 0.07 * inn} blur={(1 - inn) * 18}>
      <div
        style={{
          width: POP.w,
          height: POP.h,
          borderRadius: 30,
          background: "#fff",
          boxShadow: "0 50px 100px -40px rgba(12,24,70,0.30), 0 0 0 1.5px rgba(16,24,48,0.07)",
          position: "relative",
          fontFamily: INTER,
        }}
      >
        {/* Header: icon (the M lands here), name types itself, two quiet icons. */}
        <div style={{ position: "absolute", left: 28, top: POP.h / 2 + HEAD.y - HEAD.size / 2, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ opacity: headIcon }}>
            <MIcon size={HEAD.size} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 600, color: C.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
            {name.slice(0, typed)}
            {typed < name.length && f > T.popIn + 18 && (
              <span style={{ display: "inline-block", width: 2.5, height: 26, background: C.blue, marginLeft: 2, verticalAlign: "-0.2em" }} />
            )}
          </div>
        </div>
        <div style={{ position: "absolute", right: 30, top: POP.h / 2 + HEAD.y - 14, display: "flex", gap: 16, color: "#9aa0ad", opacity: ease(f, T.popIn + 16, T.popIn + 28) }}>
          <Question size={28} weight="regular" />
          <House size={28} weight="regular" />
        </div>
        <div style={{ position: "absolute", left: POP.w / 2, top: POP.h / 2 }}>
          {[0, 1, 2, 3].map((i) => (
            <Item key={i} i={i} f={f} />
          ))}
          <At x={0} y={BTN.y + (1 - btnIn) * 16} o={cl(btnIn * 1.5)} s={clickS}>
            <div
              style={{
                width: BTN.w,
                height: BTN.h,
                borderRadius: 18,
                background: `linear-gradient(180deg, ${mix(hover, 0, 1, "#1d68ff", "#3b7dff")} 0%, ${C.blue} 100%)`,
                boxShadow: `0 16px 30px -14px ${rgba(C.blue, 0.75)}, inset 0 1px 0 rgba(255,255,255,0.3)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 25,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {COPY.start}
              {shimmer > 0 && shimmer < 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: -20,
                    bottom: -20,
                    width: 120,
                    left: -160 + shimmer * (BTN.w + 220),
                    transform: "skewX(-18deg)",
                    background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))",
                  }}
                />
              )}
            </div>
          </At>
        </div>
      </div>
    </At>
  );
};

export const Brand: React.FC<{ f: number }> = ({ f }) => {
  const { v } = useFmt();
  const cam = alive(f, keyed(f, camB(v)));
  const lock = sp(f, T.lock, 9, 160);
  const thump = 1 + 0.06 * Math.sin(Math.PI * ease(f, T.lock - 2, T.lock + 14, EZ.soft));
  const pulse = ease(f, T.lock - 2, T.lock + 30, EZ.out);
  const white = ease(f, T.toWhite, T.toWhite + 22, EZ.inOut);
  // The built M travels into the popup header and becomes its icon.
  // The blue condenses into the app tile: a big blue squircle stays behind
  // the M while the page turns white, then shrinks into the popup header.
  const fly = ease(f, T.toWhite + 6, T.popIn + 28, EZ.inOut);
  const tile = ease(f, T.toWhite - 2, T.toWhite + 6);
  const mCol = "#ffffff";
  const mEnd = (HEAD.size * 0.4) / MH;
  const mScale = Math.exp(lerp(0, Math.log(mEnd), fly));
  const TILE = HEAD.size / mEnd; // tile size in M units: lands at exactly HEAD.size
  const mx = lerp(0, -POP.w / 2 + 28 + HEAD.size / 2, fly);
  const my = lerp(0, HEAD.y, fly);
  const landed = f >= T.popIn + 28;
  const bloom = ease(f, T.startClick, T.startClick + 22, EZ.out);
  const ap = cursor(f, ARROW);
  const toHand = ease(f, T.toHand - 3, T.toHand + 3);
  const hs = press(f, T.startClick, 0.12);
  const cursorO = ease(f, T.cursorIn, T.cursorIn + 6);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* Brand blue, then it lifts to white for the product. */}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #4aa8ff 0%, #1f6dff 52%, #0a4cff 100%)` }} />
      <Wash color="#ffffff" o={white} />
      <Wash color={`radial-gradient(60% 50% at 50% 55%, ${rgba(C.sky, 0.28)} 0%, rgba(255,255,255,0) 100%)`} o={bloom} />

      <World x={cam.x} y={cam.y} z={cam.z} rot={(1 - ease(f, T.logo, T.lock + 10, EZ.out)) * -4}>
        {/* Soft light behind the mark. */}
        <Glow x={0} y={0} r={420} color="#ffffff" o={0.22 * (1 - white)} />
        <Glow x={0} y={0} r={lerp(180, 560, pulse)} color="#ffffff" o={(1 - pulse) * 0.75 * (f >= T.lock - 2 ? 1 : 0)} />
        <Ring f={f} at={T.lock} x={0} y={0} r={300} color="#ffffff" w={2.5} />

        {/* Blue bloom when Start is clicked (behind the popup). */}
        <Glow x={0} y={60} r={lerp(320, 760, bloom)} color={C.sky} o={bloom * 0.55} />
        <Glow x={0} y={0} r={520} color={C.sky} o={0.16 * ease(f, T.popIn, T.popIn + 30)} />

        {f >= T.popIn - 2 && <Popup f={f} headIcon={landed ? 1 : 0} />}

        {/* The M: built from strokes, then flown into the header. */}
        {!landed && (
          <div
            style={{
              position: "absolute",
              left: mx,
              top: my,
              width: 0,
              height: 0,
              transform: `scale(${mScale * thump * (f > T.lock ? 0.94 + 0.06 * lock : 1)})`,
            }}
          >
            {/* The blue tile grows in behind the M as it lands. */}
            {tile > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: -TILE / 2,
                  top: -TILE / 2,
                  width: TILE,
                  height: TILE,
                  opacity: tile,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "28%",
                    background: `linear-gradient(155deg, ${C.sky} 0%, ${C.blue} 62%, ${C.deep} 100%)`,
                    boxShadow: `0 ${40 * fly}px ${80 * fly}px -${30 * fly}px rgba(10,60,200,${0.45 * fly})`,
                  }}
                />
              </div>
            )}
            <div style={{ filter: f < T.lock + 20 ? `drop-shadow(0 0 ${20 * (1 - pulse)}px rgba(255,255,255,0.8))` : undefined }}>
              {f < T.lock + 8 ? (
                <Pieces f={f} col={mCol} />
              ) : (
                <div style={{ position: "absolute", left: -(MH * M_BOX.w) / M_BOX.h / 2, top: -MH / 2 }}>
                  <MGlyph h={MH} color={mCol} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Cursor: arrow in, becomes a hand over the button. */}
        <Arrow x={ap.x} y={ap.y} o={cursorO * (1 - toHand)} />
        <Hand x={ap.x} y={ap.y} o={cursorO * toHand} s={hs} />
        <Ring f={f} at={T.startClick} x={ARROW[2].x} y={ARROW[2].y} color="#ffffff" r={70} />
      </World>
    </div>
  );
};

/* ---------------------------------------------------------- Shot C ---- */
export const Widget: React.FC<{ f: number }> = ({ f }) => {
  const { v } = useFmt();
  const a = T.cutB;
  const inn = ease(f, a, a + 18, EZ.out);
  const day = Math.round(lerp(1, COPY.days, ease(f, a + 6, a + 44, EZ.out)));
  // Slow push, then it accelerates into the cut (with a touch of motion blur).
  const rush = ease(f, T.cutC - 18, T.cutC, EZ.in);
  const cam = alive(f, { x: 0, y: 0, z: lerp(v ? 1.5 : 1.46, v ? 1.7 : 1.66, ease(f, a, T.cutC, EZ.soft)) * (1 + 0.16 * rush) });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      <World x={cam.x} y={cam.y} z={cam.z} blur={rush * 7}>
        <Glow x={0} y={10} r={lerp(260, 420, inn)} color={C.sky} o={0.5} />
        <At x={0} y={0} s={lerp(1.28, 1, inn) * (1 + wave(f, 200, 0.006))} blur={(1 - inn) * 12} o={cl(inn * 2)}>
          <div
            style={{
              width: 170,
              height: 300,
              borderRadius: 44,
              background: "linear-gradient(180deg,#1c1f26,#121419)",
              boxShadow: "0 40px 70px -30px rgba(8,16,48,0.55), inset 0 1px 0 rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: 22,
              boxSizing: "border-box",
              fontFamily: INTER,
            }}
          >
            <div style={{ transform: `scale(${1 + 0.04 * Math.sin((f - a) / 7)})` }}>
              <MIcon size={110} r={32} />
            </div>
            <div style={{ marginTop: 26, color: "#fff", fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              Day {day}
            </div>
            <div style={{ marginTop: 22, display: "flex", gap: 12 }}>
              {[0, 1, 2, 3].map((i) => {
                const on = ease(f, a + 10 + i * 7, a + 16 + i * 7);
                return (
                  <div
                    key={i}
                    style={{
                      width: 13,
                      height: 13,
                      borderRadius: "50%",
                      background: mix(on, 0, 1, "#3a3f4b", C.sky),
                      boxShadow: on > 0.5 ? `0 0 10px ${rgba(C.sky, 0.8)}` : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </At>
      </World>
    </div>
  );
};
