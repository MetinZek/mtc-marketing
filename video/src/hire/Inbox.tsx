import React from "react";
import { Briefcase, CornersOut, Minus, Trash, Warning, X } from "@phosphor-icons/react";
import { Easing } from "remotion";
import { C, COPY, PHOTOS, T } from "./config";
import {
  At,
  bump,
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
  mix,
  PhotoSlot,
  press,
  rgba,
  Ring,
  sp,
  Typed,
  useFmt,
  Wash,
  wave,
  World,
} from "./kit";

/*
 * Shot A — the pain (0 → 506).
 * Mail icon floods to 147 → "Hiring" pill → applications stack in → click
 * the last one → overexposed reveal → offer email types itself → whip zoom
 * to Send → the hand hesitates over "4 salaries · $20,500/mo" → trash.
 */

const ICON = 236;
const ROW_W = 760;
const ROW_H = 88;
const rowY = (i: number) => 190 + i * (ROW_H + 18); // 190 296 402 508
const BAR = { y: 508, w: 800, h: 100 };
const WIN = { x: 0, y: 600, w: 860, h: 560 };
const SEND = { x: -326, y: WIN.y + 222 };
const TRASH = { x: 372, y: WIN.y + 222 };

// The opening push is already moving on frame 0, then settles.
const OPEN = Easing.bezier(0.2, 0.25, 0.35, 1);

const camKeys = (v: boolean): Key[] =>
  v
    ? [
        { f: 0, x: 0, y: 0, z: 1.08 },
        { f: 98, x: 0, y: -6, z: 1.42, e: OPEN },
        { f: 128, x: 0, y: 0, z: 1.6 },
        { f: 156, x: 0, y: 190, z: 1.16 },
        { f: 204, x: 0, y: 352, z: 1.1 },
        { f: 222, x: 0, y: 420, z: 1.14 },
        { f: 250, x: 0, y: BAR.y, z: 1.06 },
        { f: 274, x: 0, y: BAR.y + 12, z: 1.04 },
        { f: 302, x: 0, y: WIN.y, z: 1.02 },
        { f: 350, x: 0, y: WIN.y + 4, z: 1.06, e: EZ.soft },
        { f: 364, x: -214, y: 764, z: 1.95, e: EZ.whip },
        { f: 388, x: -222, y: 770, z: 2.0, e: EZ.out },
        { f: 440, x: -200, y: 776, z: 2.05, e: EZ.soft },
        { f: 476, x: 346, y: 798, z: 1.95 },
        { f: 506, x: 366, y: 806, z: 2.05, e: EZ.soft },
      ]
    : [
        { f: 0, x: 0, y: 0, z: 1.08 },
        { f: 98, x: 0, y: -6, z: 1.42, e: OPEN },
        { f: 128, x: 0, y: 0, z: 1.6 },
        { f: 156, x: 0, y: 190, z: 1.5 },
        { f: 204, x: 0, y: 352, z: 1.42 },
        { f: 222, x: 24, y: 420, z: 1.5 },
        { f: 250, x: 0, y: BAR.y, z: 1.32 },
        { f: 274, x: 0, y: BAR.y + 12, z: 1.26 },
        { f: 302, x: 0, y: WIN.y, z: 1.13 },
        { f: 350, x: 0, y: WIN.y + 4, z: 1.2, e: EZ.soft },
        { f: 364, x: -175, y: 762, z: 2.5, e: EZ.whip },
        { f: 388, x: -192, y: 770, z: 2.56, e: EZ.out },
        { f: 440, x: -168, y: 776, z: 2.62, e: EZ.soft },
        { f: 476, x: 286, y: 798, z: 2.44 },
        { f: 506, x: 322, y: 806, z: 2.56, e: EZ.soft },
      ];

const HAND = [
  { f: 166, x: 700, y: 700 },
  { f: 196, x: 150, y: 418 },
  { f: 207, x: 166, y: 414 },
  { f: 215, x: 142, y: 516 },
  { f: 246, x: 300, y: 540 },
  { f: 270, x: 372, y: 524 },
  { f: 302, x: 330, y: 836 },
  { f: 352, x: 280, y: 846 },
  { f: 384, x: SEND.x + 6, y: SEND.y + 6 },
  { f: 404, x: SEND.x + 14, y: SEND.y + 2 },
  { f: 440, x: SEND.x + 120, y: SEND.y + 16 },
  { f: 474, x: TRASH.x - 2, y: TRASH.y + 4 },
  { f: 506, x: TRASH.x + 18, y: TRASH.y + 30 },
];
const CLICKS = [T.rowClick, T.barClick, T.trashClick];

const tones: Record<string, { bg: string; fg: string }> = {
  amber: { bg: "#fff2dc", fg: "#b05d00" },
  grey: { bg: "#eff0f4", fg: "#69707e" },
  red: { bg: "#ffe7e5", fg: "#d4332a" },
  green: { bg: "#e1f5ea", fg: "#11804a" },
};

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

// ------------------------------------------------------------- pieces ----
const MailIcon: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.235,
      background: "linear-gradient(180deg,#ffffff 0%,#eef0f4 100%)",
      boxShadow: "0 26px 50px -18px rgba(20,24,40,0.30), 0 2px 6px rgba(20,24,40,0.06), inset 0 0 0 1.5px rgba(20,24,40,0.05)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 100 100">
      <defs>
        <linearGradient id="mailflap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ff2d55" />
        </linearGradient>
      </defs>
      <rect x="9" y="21" width="82" height="60" rx="11" fill="#fff" stroke="#1b2030" strokeWidth="6" />
      <path d="M19 32 L50 56 L81 32" fill="none" stroke="url(#mailflap)" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

const Badge: React.FC<{ n: number; h: number }> = ({ n, h }) => {
  const digits = String(n).length;
  return (
    <div
      style={{
        height: h,
        minWidth: h,
        padding: `0 ${h * 0.3}px`,
        borderRadius: h / 2,
        background: "linear-gradient(180deg,#ff4d42,#ff2f25)",
        boxShadow: `0 ${h * 0.16}px ${h * 0.4}px -${h * 0.1}px rgba(255,47,37,0.55), inset 0 1px 0 rgba(255,255,255,0.35)`,
        color: "#fff",
        fontFamily: INTER,
        fontWeight: 600,
        fontSize: h * 0.56,
        letterSpacing: "-0.01em",
        fontVariantNumeric: "tabular-nums",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        width: h * (0.62 + digits * 0.36),
      }}
    >
      {n}
    </div>
  );
};

const Avatar: React.FC<{ init: string; hue: string; size: number }> = ({ init, hue, size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: hue,
      color: C.ink2,
      fontFamily: INTER,
      fontWeight: 600,
      fontSize: size * 0.36,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {init}
  </div>
);

const Row: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const r = COPY.rows[i];
  const t0 = T.rowsIn + i * 5;
  const land = sp(f, t0, 15, 170);
  const load = ease(f, t0 + 12, t0 + 24, EZ.out);
  const shimmer = ease(f, t0 + 2, t0 + 26, EZ.soft);
  const hover = i === 2 ? ease(f, 192, 198) * (1 - ease(f, 208, 213)) : i === 3 ? ease(f, 210, 215) : 0;
  const s = (0.95 + 0.05 * land) * press(f, T.rowClick) ** (i === 3 ? 1 : 0);
  const tone = tones[r.tone];
  return (
    <At x={0} y={rowY(i) + (1 - land) * 70} o={cl(land * 1.4)} s={s}>
      <div
        style={{
          width: ROW_W,
          height: ROW_H,
          borderRadius: 20,
          background: mix(hover, 0, 1, "#ffffff", "#f3f7ff"),
          boxShadow: `0 14px 30px -16px rgba(20,28,60,0.22), 0 0 0 1.5px ${mix(hover, 0, 1, "rgba(20,28,60,0.06)", "rgba(10,91,254,0.28)")}`,
          position: "relative",
          overflow: "hidden",
          fontFamily: INTER,
        }}
      >
        {/* Skeleton first, like the reference, then the real row loads in. */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - load }}>
          <div style={{ position: "absolute", left: 22, top: 20, width: 48, height: 48, borderRadius: "50%", background: "#eceef3" }} />
          <div style={{ position: "absolute", left: 86, top: 24, width: 210, height: 14, borderRadius: 7, background: "#eceef3" }} />
          <div style={{ position: "absolute", left: 86, top: 50, width: 300, height: 12, borderRadius: 6, background: "#f1f2f6" }} />
          <div style={{ position: "absolute", right: 22, top: 28, width: 130, height: 32, borderRadius: 16, background: "#f1f2f6" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: load, display: "flex", alignItems: "center", padding: "0 22px", gap: 16 }}>
          <Avatar init={r.init} hue={r.hue} size={48} />
          <div style={{ display: "flex", flexDirection: "column", gap: 3, transform: `translateX(${(1 - load) * 10}px)` }}>
            <div style={{ fontSize: 23, fontWeight: 600, color: C.ink, letterSpacing: "-0.015em" }}>{r.role}</div>
            <div style={{ fontSize: 18, fontWeight: 400, color: C.grey, letterSpacing: "-0.005em" }}>{r.name} · Application</div>
          </div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              height: 36,
              padding: "0 16px",
              borderRadius: 18,
              background: tone.bg,
              color: tone.fg,
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "-0.005em",
              display: "flex",
              alignItems: "center",
            }}
          >
            {r.status}
          </div>
        </div>
        {shimmer > 0 && shimmer < 1 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 220,
              left: -260 + shimmer * (ROW_W + 300),
              background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.75), rgba(255,255,255,0))",
            }}
          />
        )}
      </div>
    </At>
  );
};

/** Row 4 → subject bar → compose window: one rectangle that keeps morphing. */
const Morph: React.FC<{ f: number }> = ({ f }) => {
  const r = COPY.rows[3];
  // Row → bar.
  const toBar = ease(f, T.rowClick + 4, T.rowClick + 30, EZ.out);
  // Bar → window, with a 3D tilt like the reference.
  const toWin = ease(f, T.barClick + 2, T.barClick + 30, EZ.out);
  const tilt = 1 - ease(f, T.barClick + 2, T.barClick + 34, EZ.out);
  const lift = Math.sin(Math.PI * toWin);
  const w = lerp(lerp(ROW_W, BAR.w, toBar), WIN.w, toWin);
  const h = lerp(lerp(ROW_H, BAR.h, toBar), WIN.h, toWin);
  const y = lerp(BAR.y, WIN.y, toWin);
  const rad = lerp(lerp(20, 24, toBar), 18, toWin);
  const s = press(f, T.rowClick) * press(f, T.barClick, 0.03) * (1 + wave(f, 260, 0.004));
  const barContent = cl((toBar - 0.45) / 0.55) * (1 - ease(f, T.barClick + 1, T.barClick + 9));
  // The window content unfolds with the window (top-anchored), staggered.
  const winIn = (d: number) => ease(f, T.barClick + 3 + d, T.barClick + 17 + d, EZ.out);
  const unfold = lerp(0.94, 1, toWin);
  // The window wears the email; the trash click shrinks it away.
  const gone = ease(f, T.trashClick + 6, T.trashClick + 26, EZ.in);
  const bodyAt = T.bodyType;
  const trashLit = ease(f, T.trashClick, T.trashClick + 20, EZ.out);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 0, height: 0, perspective: 1600 }}>
      <div
        style={{
          position: "absolute",
          left: -w / 2,
          top: -h / 2,
          width: w,
          height: h,
          transform: `rotateX(${tilt * toWin * 12}deg) rotateY(${-tilt * toWin * 14}deg) rotateZ(${-tilt * toWin * 2.2}deg) scale(${s * (1 - gone * 0.06)})`,
          transformOrigin: "50% 40%",
          opacity: 1 - gone * 0.0,
          filter: lift > 0.05 ? `blur(${lift * 2.2}px)` : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: rad,
            overflow: "hidden",
            background: `linear-gradient(90deg, ${rgba(C.sky, 0.22 * toBar * (1 - toWin))} 0%, rgba(255,255,255,0) ${lerp(0, 46, toBar)}%), #ffffff`,
            boxShadow: `0 ${lerp(14, 40, toWin)}px ${lerp(30, 90, toWin)}px -${lerp(16, 30, toWin)}px rgba(12,20,50,${lerp(0.22, 0.32, toWin)}), 0 0 0 1.5px rgba(20,28,60,0.06)`,
            fontFamily: INTER,
          }}
        >
          {/* Row content (fades as it becomes the bar). */}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 22px", gap: 16, opacity: 1 - cl(toBar / 0.4) }}>
            <Avatar init={r.init} hue={r.hue} size={48} />
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ fontSize: 23, fontWeight: 600, color: C.ink, letterSpacing: "-0.015em" }}>{r.role}</div>
              <div style={{ fontSize: 18, color: C.grey }}>{r.name} · Application</div>
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ height: 36, padding: "0 16px", borderRadius: 18, background: tones.green.bg, color: tones.green.fg, fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center" }}>
              {r.status}
            </div>
          </div>
          {/* Subject bar: name, then the subject types itself in blue. */}
          {barContent > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: lerp(h, BAR.h, toWin),
                display: "flex",
                alignItems: "center",
                padding: "0 30px",
                gap: 18,
                opacity: barContent,
                transform: `translateY(${-toWin * 18}px) scale(${1 - toWin * 0.06})`,
                transformOrigin: "0% 50%",
              }}
            >
              <Avatar init={r.init} hue={r.hue} size={56} />
              <div style={{ fontSize: 34, fontWeight: 500, color: C.ink, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>{r.name}</div>
              <Typed text={COPY.barSubject.join(" ")} f={f} at={T.barType} every={5} size={34} weight={400} color={C.grey} ls={-0.025} />
            </div>
          )}
          {/* Compose window. */}
          {toWin > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: (w - WIN.w) / 2,
                top: 0,
                width: WIN.w,
                height: WIN.h,
                transform: `scale(${unfold})`,
                transformOrigin: "50% 0%",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  height: 58,
                  background: "#f3f4f8",
                  borderBottom: "1px solid #eceef3",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 26px",
                  opacity: winIn(0),
                }}
              >
                <div style={{ fontSize: 19, fontWeight: 600, color: C.ink, letterSpacing: "-0.01em" }}>{COPY.mailTitle}</div>
                <div style={{ flex: 1 }} />
                <div style={{ display: "flex", gap: 18, color: C.grey2 }}>
                  <Minus size={20} weight="bold" />
                  <CornersOut size={20} weight="bold" />
                  <X size={20} weight="bold" />
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 26,
                  right: 26,
                  top: 58,
                  height: 62,
                  borderBottom: "1px solid #eceef3",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  opacity: winIn(3),
                }}
              >
                <div style={{ fontSize: 19, color: C.grey }}>To</div>
                <div style={{ height: 38, padding: "0 16px", borderRadius: 19, border: "1.5px solid #d6d9e0", display: "flex", alignItems: "center", fontSize: 18, fontWeight: 500, color: C.ink2 }}>
                  {COPY.to}
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 26,
                  right: 26,
                  top: 120,
                  height: 62,
                  borderBottom: "1px solid #eceef3",
                  display: "flex",
                  alignItems: "center",
                  opacity: winIn(6),
                  fontSize: 23,
                  fontWeight: 500,
                  color: C.ink,
                  letterSpacing: "-0.015em",
                }}
              >
                {COPY.subject}
              </div>
              <div style={{ position: "absolute", left: 26, top: 206, opacity: winIn(8) }}>
                <Typed text={COPY.body} f={f} at={bodyAt} every={3} size={22} color={C.ink2} lh={1.6} caret />
              </div>
              {/* Footer: Send + trash. */}
              <SendButton f={f} o={winIn(10)} />
              {/* The trash click lights the window from inside (clipped by it). */}
              <Glow x={WIN.w / 2 + TRASH.x} y={WIN.h / 2 + 222} r={lerp(80, 360, trashLit)} color="#ff5470" o={trashLit * 0.55} />
              <div style={{ position: "absolute", left: WIN.w / 2 + TRASH.x - 20, top: WIN.h / 2 + 222 - 20, opacity: winIn(12) }}>
                <Trash size={40} weight="regular" color={mix(f, T.trashClick, T.trashClick + 6, "#9aa0ad", C.red)} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SendButton: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const hover = ease(f, T.sendHover - 4, T.sendHover + 4) * (1 - ease(f, T.leave + 6, T.leave + 16));
  return (
    <div
      style={{
        position: "absolute",
        left: WIN.w / 2 + SEND.x - 78,
        top: WIN.h / 2 + 222 - 27,
        height: 54,
        display: "flex",
        borderRadius: 27,
        overflow: "hidden",
        opacity: o,
        boxShadow: `0 10px 24px -10px ${rgba(C.blue, 0.6 + hover * 0.3)}`,
        transform: `scale(${1 + hover * 0.03})`,
      }}
    >
      <div
        style={{
          width: 116,
          background: mix(hover, 0, 1, "#1a63ff", "#3a7bff"),
          color: "#fff",
          fontSize: 21,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          letterSpacing: "-0.01em",
        }}
      >
        Send
      </div>
      <div style={{ width: 1.5, background: "rgba(255,255,255,0.45)" }} />
      <div style={{ width: 46, background: mix(hover, 0, 1, "#1a63ff", "#3a7bff"), display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={14} height={10} viewBox="0 0 14 10">
          <path d="M1 1.5 L7 8 L13 1.5 Z" fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

/** Hover tooltip on Send: the moment the cost adds up. */
const Tip: React.FC<{ f: number }> = ({ f }) => {
  const inn = sp(f, T.tip, 13, 180);
  const leave = ease(f, T.leave + 26, T.leave + 40, EZ.in);
  const n = lerp(COPY.tip.from, COPY.tip.to, ease(f, T.tip + 8, T.tip + 70, EZ.out));
  if (f < T.tip) return null;
  return (
    <At x={SEND.x + 112} y={SEND.y - 78 - (1 - inn) * 14} s={0.9 + 0.1 * inn} o={cl(inn * 1.5) * (1 - leave)}>
      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            height: 58,
            padding: "0 22px 0 18px",
            borderRadius: 16,
            background: "#15171d",
            boxShadow: "0 18px 36px -14px rgba(0,0,0,0.45)",
            fontFamily: INTER,
            whiteSpace: "nowrap",
          }}
        >
          <Warning size={26} weight="fill" color="#ffb020" />
          <span style={{ color: "#fff", fontSize: 23, fontWeight: 600, letterSpacing: "-0.015em" }}>{COPY.tip.label}</span>
          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 23 }}>·</span>
          <span style={{ color: "#fff", fontSize: 23, fontWeight: 600, letterSpacing: "-0.015em", fontVariantNumeric: "tabular-nums" }}>
            {fmt(n)}
            <span style={{ color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>/mo</span>
          </span>
        </div>
        <div style={{ position: "absolute", left: 36, bottom: -7, width: 16, height: 16, background: "#15171d", transform: "rotate(45deg)", borderRadius: 3 }} />
      </div>
    </At>
  );
};

// --------------------------------------------------------------- shot ----
export const Inbox: React.FC<{ f: number }> = ({ f }) => {
  const { v } = useFmt();
  const k = keyed(f, camKeys(v));
  // Always alive: a slow drift on top of every camera move.
  const cam = { x: k.x + wave(f, 420, 5), y: k.y + wave(f, 560, 4, 0.3), z: k.z * (1 + wave(f, 700, 0.006)) };
  // Whip zoom motion blur (screen px), from the zoom speed.
  const whipBlur = Math.sin(Math.PI * ease(f, T.whip, T.whip + 14, EZ.inOut)) * 9;
  const panBlur = Math.sin(Math.PI * ease(f, T.leave + 6, 476, EZ.inOut)) * 2.5;

  // Hook.
  const iconIn = ease(f, 0, 20, EZ.out);
  const iconPop = sp(f, 0, 12, 110);
  const iconOut = ease(f, T.pillIn, T.pillIn + 18, EZ.in);
  const sat = ease(f, 4, 46);
  const count = Math.round(lerp(1, COPY.unread, ease(f, T.countA, T.countB, EZ.out)));
  const badgePop = sp(f, T.badgeIn, 10, 190);
  // Overload: two notification nudges as the count tops out.
  const nudge = (t0: number) => (f < t0 ? 0 : Math.exp(-(f - t0) / 9) * Math.sin(((f - t0) * Math.PI * 2) / 12));
  const shake = 4.5 * (nudge(60) + nudge(80));
  const kick = 1 + 0.12 * (bump(f, 60, 72) + bump(f, 80, 92));
  const toPill = ease(f, T.pillIn, T.pillIn + 26, EZ.inOut);
  const pillIn = sp(f, T.pillIn + 4, 15, 150);
  const pillOut = ease(f, T.pillOut, T.pillOut + 22, EZ.in);
  const bx = lerp(ICON / 2 - 26, 112, toPill);
  const by = lerp(-ICON / 2 + 20, 0, toPill) - pillOut * 150;
  const bh = lerp(64, 46, toPill);
  const glowRed = ease(f, 16, 80, EZ.soft) * (1 - ease(f, 104, 136));
  const bloomRed = Math.sin(Math.PI * ease(f, 62, 124, EZ.soft));

  // Overexposed reveal.
  const flash = ease(f, T.rowClick + 2, T.rowClick + 14, EZ.out) * (1 - ease(f, T.rowClick + 16, T.rowClick + 50, EZ.out));
  const photoIn = ease(f, T.rowClick + 10, T.rowClick + 12);
  const rowsGone = ease(f, T.rowClick + 4, T.rowClick + 14);
  const trashGlow = ease(f, T.trashClick, T.trashClick + 20, EZ.out);
  const photoBlur = lerp(2, 16, ease(f, T.whip - 2, T.whip + 12));
  const handO = ease(f, 166, 172) * (1 - ease(f, T.cutA - 2, T.cutA));
  const hp = cursor(f, HAND);
  const hs = CLICKS.reduce((a, c) => a * press(f, c, 0.12), 1);
  const hj = f > T.sendHover && f < T.leave ? { x: wave(f, 34, 3), y: wave(f, 46, 2) } : { x: 0, y: 0 };

  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      {/* Backgrounds (screen space). */}
      <Wash color="#f6f7fb" o={ease(f, 104, 134)} />
      <Wash color={rgba(C.pink, 1)} o={bloomRed * 0.1} />
      <PhotoSlot
        key="sky"
        photo={PHOTOS.sky}
        standIn="linear-gradient(180deg,#5b97e2 0%,#a9cdf1 38%,#e7f0f6 55%,#d9cf9f 60%,#a99b5a 78%,#7d7d42 100%)"
        o={photoIn}
        z={1.06 + ease(f, T.rowClick, T.cutA, EZ.soft) * 0.1 - (cam.z - 1) * 0.02}
        x={-cam.x * 0.06}
        y={-(cam.y - 500) * 0.05}
        blur={photoBlur}
      />

      {/* Overexposure: the frame burns to white, then the photo comes through. */}
      <Wash
        color="radial-gradient(120% 90% at 50% 55%, #ffffff 0%, #f2f7ff 55%, #dfeaff 100%)"
        o={ease(f, T.rowClick + 2, T.rowClick + 10, EZ.out) * (1 - ease(f, T.rowClick + 14, T.rowClick + 56, EZ.out))}
      />
      <World x={cam.x} y={cam.y} z={cam.z} blur={whipBlur + panBlur}>
        {/* Hook glow, then the icon. */}
        <Glow x={0} y={0} r={lerp(260, 620, glowRed)} color="#ff4b5c" o={glowRed * 0.55} />
        <At x={0} y={wave(f, 300, 3)} rot={shake} o={iconIn * (1 - iconOut)} s={(0.84 + 0.16 * iconPop) * (1 - iconOut * 0.12)} blur={(1 - iconIn) * 14 + iconOut * 16}>
          <div style={{ filter: `saturate(${sat})` }}>
            <MailIcon size={ICON} />
          </div>
        </At>

        {/* "Hiring" pill: crossfades in where the icon was. */}
        {f >= T.pillIn && (
          <At x={0} y={-pillOut * 150} o={cl(pillIn * 1.4) * (1 - pillOut)} s={0.9 + 0.1 * pillIn} blur={(1 - cl(pillIn)) * 12 + pillOut * 8}>
            <div
              style={{
                padding: 2,
                borderRadius: 46,
                background: `linear-gradient(90deg, rgba(10,91,254,0) 30%, ${rgba(C.blue, 0.85)} 100%)`,
              }}
            >
              <div
                style={{
                  width: 336,
                  height: 86,
                  borderRadius: 44,
                  background: "#eef1f8",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 22px 0 28px",
                  boxSizing: "border-box",
                  gap: 14,
                  fontFamily: INTER,
                }}
              >
                <div style={{ clipPath: `inset(0 ${(1 - ease(f, T.pillIn + 8, T.pillIn + 24, EZ.out)) * 100}% 0 0)` }}>
                  <Briefcase size={36} weight="regular" color={C.ink} />
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 500,
                    color: C.ink,
                    letterSpacing: "-0.025em",
                    opacity: ease(f, T.pillIn + 10, T.pillIn + 22),
                    transform: `translateX(${(1 - ease(f, T.pillIn + 10, T.pillIn + 26, EZ.out)) * 12}px)`,
                  }}
                >
                  {COPY.pill}
                </div>
              </div>
            </div>
          </At>
        )}

        {/* The red badge: pops on the icon, counts, then rides into the pill. */}
        <At
          x={bx * Math.cos((shake * Math.PI) / 180) - by * Math.sin((shake * Math.PI) / 180)}
          y={bx * Math.sin((shake * Math.PI) / 180) + by * Math.cos((shake * Math.PI) / 180) + wave(f, 300, 3)}
          rot={shake}
          s={badgePop * kick}
          o={(f >= T.badgeIn ? 1 : 0) * (1 - pillOut)}
        >
          <Badge n={count} h={bh} />
        </At>

        {/* Applications. */}
        {f >= T.rowsIn && f < T.rowClick + 16 && (
          <div style={{ opacity: 1 - rowsGone }}>
            {[0, 1, 2].map((i) => (
              <Row key={i} i={i} f={f} />
            ))}
          </div>
        )}
        {/* The flash that overexposes into the photo (behind the bar). */}
        <Glow x={0} y={BAR.y} r={lerp(300, 1500, flash)} color="#ffffff" o={flash} />
        <Glow x={0} y={BAR.y} r={lerp(200, 900, flash)} color={C.sky} o={flash * 0.35} />
        {f >= T.rowsIn && f < T.rowClick + 2 && <Row i={3} f={f} />}
        {f >= T.rowClick + 2 && <Morph f={f} />}

        <Tip f={f} />
        <Ring f={f} at={T.rowClick} x={HAND[3].x} y={HAND[3].y} color={C.blue} r={44} w={2.5} />
        <Ring f={f} at={T.barClick} x={HAND[5].x} y={HAND[5].y} color="#ffffff" r={64} w={3} />
        <Glow x={TRASH.x} y={TRASH.y} r={lerp(40, 120, trashGlow)} color="#ff5470" o={trashGlow * 0.35} />
        <Hand x={hp.x + hj.x} y={hp.y + hj.y} s={hs} o={handO} />
      </World>

      <Wash color={rgba("#ff4d6d", 1)} o={trashGlow * 0.05} />
    </div>
  );
};
