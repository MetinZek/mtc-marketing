import React from "react";
import { Easing, interpolate, useVideoConfig } from "remotion";
import { Cursor } from "../components/Cursor";
import { At, Camera } from "../components/Layout";
import { EASE, enter, INTER, lerp, press, prog } from "../theme";
import { Counter, countValue, LogoMark, TaskCard } from "./components";
import { A, A_COPY, PRODUCT } from "./config";

/**
 * The product dashboard, shared by scenes 3–5 so the board is continuous.
 * `t` = frames since scene 3 started (scene 3: 0–320, scene 4: 320–560,
 * scene 5: 560–760).
 */

// Board geometry (canvas units, origin = canvas center).
const BW = 1000;
const BH = 860;
const PROMPT = { y: -270, h: 84, w: 920 };
const RUN = { x: 395, y: -270, w: 112, h: 60 };
const COUNTER = { x: 290, y: -378 };
const CARD = { w: 445, h: 200 };
const SLOTS = [
  { x: -235, y: -48 },
  { x: 235, y: -48 },
  { x: -235, y: 182 },
  { x: 235, y: 182 },
];

export const TD = {
  click1: 48,
  typeA: 52,
  typeB: 104,
  zoomA: 110,
  zoomB: 142,
  run: 146,
  backA: 154,
  backB: 204,
  cardIn: (i: number) => 168 + i * 12, // one by one
  start: (i: number) => 168 + i * 12 + 28, // after landing: pulse + work
  done: (i: number) => 336 + i * 8, // checkmark cascade
  countA: 344, // counter 200 → 0 over 1 s
  zero: 404, // counter hits zero → pull back
  pullB: 466,
  headline: 414,
  headlineExit: 542,
};

const Check: React.FC<{ size: number; s: number }> = ({ size, s }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${s})` }}>
    <circle cx={12} cy={12} r={12} fill={A.green} />
    <path d="M7 12.5l3.2 3.2L17 9" stroke="#0a0c11" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const AgentCard: React.FC<{ i: number; t: number; fps: number }> = ({ i, t, fps }) => {
  const a = A_COPY.agents[i];
  const start = TD.start(i);
  const done = TD.done(i);
  const working = t >= start && t < done;
  const isDone = t >= done;
  const fill = interpolate(t, [start, done - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.3, 1) });
  // Pulse when the card starts working.
  const pulse = prog(t, start, start + 34, EASE.out);
  const pulseOn = t >= start && t < start + 34;
  const ck = isDone ? enter(t, fps, done, 11) : 0;
  const dot = 0.6 + 0.4 * Math.sin((t / 12) * Math.PI);

  return (
    <div
      style={{
        width: CARD.w,
        height: CARD.h,
        borderRadius: 22,
        background: A.surface2,
        border: `1px solid ${isDone ? "rgba(47,209,137,0.45)" : working ? `${a.color}66` : A.line}`,
        boxShadow: [
          "0 30px 60px -30px rgba(0,0,0,0.8)",
          pulseOn ? `0 0 0 ${pulse * 26}px ${a.color}${Math.round((1 - pulse) * 0.5 * 255).toString(16).padStart(2, "0")}` : "",
          isDone ? `0 0 40px -10px rgba(47,209,137,${0.5 * ck})` : "",
        ]
          .filter(Boolean)
          .join(", "),
        padding: 26,
        boxSizing: "border-box",
        fontFamily: INTER,
        position: "relative",
        transform: `scale(${1 + (pulseOn ? Math.sin(pulse * Math.PI) * 0.025 : 0)})`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 13, background: `${a.color}26`, border: `1px solid ${a.color}55`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 16, height: 16, borderRadius: 5, background: a.color }} />
        </div>
        <div style={{ fontSize: 25, fontWeight: 700, color: A.text, letterSpacing: "-0.02em" }}>{a.name}</div>
        <div style={{ marginLeft: "auto", position: "relative", height: 36, display: "flex", alignItems: "center" }}>
          {isDone ? (
            <Check size={36} s={ck} />
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 15,
                fontWeight: 600,
                color: working ? a.color : A.muted,
                background: working ? `${a.color}1f` : "rgba(255,255,255,0.05)",
                padding: "7px 12px",
                borderRadius: 10,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 4, background: working ? a.color : A.muted, opacity: working ? dot : 0.6 }} />
              {working ? "Working" : "Queued"}
            </div>
          )}
        </div>
      </div>
      <div style={{ marginTop: 24, fontSize: 19, color: A.muted, fontWeight: 500 }}>{isDone ? "Done" : a.task}</div>
      <div style={{ position: "absolute", left: 26, right: 26, bottom: 30, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 4, background: isDone ? A.green : a.color, boxShadow: `0 0 12px ${a.color}` }} />
      </div>
    </div>
  );
};

/** Tasks fly from the open-task pile (counter) into an agent card. */
const Flyers: React.FC<{ t: number }> = ({ t }) => (
  <>
    {SLOTS.map((s, i) =>
      [0, 1, 2].map((k) => {
        const a = TD.start(i) - 8 + k * 6;
        const p = prog(t, a, a + 26, EASE.inOut);
        if (t < a || p >= 1) return null;
        const from = { x: COUNTER.x - 40, y: COUNTER.y + 40 };
        const cx = (from.x + s.x) / 2 + (s.x < 0 ? -120 : 120);
        const cy = Math.min(from.y, s.y) - 60;
        const u = 1 - p;
        const x = u * u * from.x + 2 * u * p * cx + p * p * s.x;
        const y = u * u * from.y + 2 * u * p * cy + p * p * s.y;
        return (
          <At key={`${i}-${k}`} x={x} y={y} style={{ opacity: Math.min(1, p * 4) * (1 - prog(t, a + 18, a + 26)), transform: `translate(-50%, -50%) scale(${lerp(1, 0.5, p)})` }}>
            <TaskCard label={A_COPY.tasks[(i * 3 + k) % A_COPY.tasks.length]} w={220} small />
          </At>
        );
      }),
    )}
  </>
);

export const Dashboard: React.FC<{ t: number; fps: number; exit?: number }> = ({ t, fps, exit = 0 }) => {
  const board = enter(t, fps, 0);
  // Narrow cutdowns (1:1, 9:16) only show the center 1080: zoom less there.
  const narrow = useVideoConfig().width < 1920;
  const ZOOM = narrow ? { s: 1.12, x: -60 } : { s: 1.3, x: 0 };

  // Camera: zoom into the prompt bar for the click (130%), ease back to frame
  // the cards (112%), pull back to reveal the board when the counter hits 0.
  const zin = prog(t, TD.zoomA, TD.zoomB);
  const zback = prog(t, TD.backA, TD.backB);
  const pull = prog(t, TD.zero, TD.pullB);
  const z = zin * (1 - zback);
  let scale = lerp(lerp(1, ZOOM.s, z), 1.12, zback);
  let cx = lerp(ZOOM.x * z, 0, zback);
  let cy = lerp(270 * z, -20, zback);
  scale = lerp(scale, 0.8, pull);
  cx = lerp(cx, 0, pull);
  cy = lerp(cy, -120, pull);

  // Prompt typing
  const chars = Math.floor(interpolate(t, [TD.typeA, TD.typeB], [0, A_COPY.prompt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = t >= TD.click1 && t < TD.run && (t < TD.typeB || Math.floor(t / 15) % 2 === 0);
  const runP = press(t, TD.run);
  const runGlow = prog(t, TD.run, TD.run + 6) * (1 - prog(t, TD.run + 20, TD.run + 50));

  // Counter: 200 until the payoff, then 200 → 0 over ~1 s.
  const value = countValue(t, TD.countA, A_COPY.openTasks, 0);
  const done = prog(t, TD.zero - 6, TD.zero + 10);
  const glow = lerp(1, 0.6, done);

  const cursorKeys = [
    { f: 14, x: 320, y: 320 },
    { f: 46, x: -300, y: PROMPT.y + 8 },
    { f: 106, x: -300, y: PROMPT.y + 8 },
    { f: 138, x: RUN.x - 6, y: RUN.y + 10 },
  ];
  const cursorOp = prog(t, 10, 18) * (1 - prog(t, TD.run + 16, TD.run + 30));

  return (
    <div style={{ position: "absolute", opacity: 1 - exit, transform: `scale(${lerp(1, 0.86, exit)})`, filter: `blur(${exit * 8}px)` }}>
      <Camera scale={scale} x={cx} y={cy} push={prog(t, 0, 560) * 0.03}>
        <div style={{ position: "absolute", opacity: Math.min(1, board * 1.5), transform: `translateY(${lerp(50, 0, board)}px) scale(${lerp(0.94, 1, board)})` }}>
          {/* Board */}
          <div
            style={{
              position: "absolute",
              left: -BW / 2,
              top: -BH / 2,
              width: BW,
              height: BH,
              borderRadius: 32,
              background: "rgba(17,20,27,0.94)",
              border: `1px solid ${A.line}`,
              boxShadow: "0 60px 120px -40px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          />
          {/* Header */}
          <At x={-BW / 2 + 40} y={-378} style={{ transform: "translate(0, -50%)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: INTER }}>
              <LogoMark size={42} />
              <div style={{ fontSize: 26, fontWeight: 700, color: A.text, letterSpacing: "-0.03em" }}>{PRODUCT}</div>
              <div style={{ fontSize: 20, color: A.muted, marginLeft: 8 }}>/ Agents</div>
            </div>
          </At>
          <At x={COUNTER.x} y={COUNTER.y}>
            <Counter value={value} glow={glow} done={done} scale={0.85} />
          </At>
          {/* Prompt bar */}
          <At y={PROMPT.y}>
            <div
              style={{
                width: PROMPT.w,
                height: PROMPT.h,
                borderRadius: 20,
                background: A.surface,
                border: `1.5px solid ${t >= TD.click1 ? "rgba(124,92,255,0.7)" : A.line}`,
                boxShadow: t >= TD.click1 ? "0 0 0 5px rgba(124,92,255,0.12)" : "none",
                display: "flex",
                alignItems: "center",
                padding: "0 12px 0 28px",
                boxSizing: "border-box",
                fontFamily: INTER,
                position: "relative",
              }}
            >
              <span style={{ fontSize: 22, color: A.accent2, marginRight: 14 }}>✦</span>
              <span style={{ fontSize: 26, fontWeight: 500, color: chars ? A.text : A.muted, whiteSpace: "nowrap" }}>
                {chars ? A_COPY.prompt.slice(0, chars) : "Ask your agents…"}
              </span>
              <span style={{ width: 3, height: 30, marginLeft: 2, background: A.accent2, opacity: caret ? 1 : 0 }} />
            </div>
          </At>
          <At x={RUN.x} y={RUN.y} style={{ transform: `translate(-50%, -50%) scale(${runP})` }}>
            <div
              style={{
                width: RUN.w,
                height: RUN.h,
                borderRadius: 14,
                background: `linear-gradient(180deg, ${A.accent2}, ${A.accent})`,
                color: "#fff",
                fontFamily: INTER,
                fontWeight: 700,
                fontSize: 23,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: `0 10px 24px -8px rgba(124,92,255,0.8), 0 0 ${40 * runGlow}px rgba(124,92,255,${0.8 * runGlow})`,
              }}
            >
              {A_COPY.run} <span style={{ fontSize: 16 }}>▶</span>
            </div>
          </At>
          {/* Agent cards, one by one */}
          {SLOTS.map((s, i) => {
            const at = TD.cardIn(i);
            const p = t >= at ? enter(t, fps, at) : 0;
            return (
              <At key={i} x={s.x} y={s.y + lerp(70, 0, p)} style={{ opacity: Math.min(1, p * 1.6), transform: `translate(-50%, -50%) scale(${lerp(0.86, 1, p)})` }}>
                <AgentCard i={i} t={t} fps={fps} />
              </At>
            );
          })}
          {/* Footer */}
          <At y={360}>
            <div style={{ fontFamily: INTER, fontSize: 18, color: A.muted, whiteSpace: "nowrap" }}>
              {t >= TD.zero ? "All caught up · 200 tasks handled by 4 agents" : t >= TD.cardIn(0) ? "4 agents assigned · working through 200 tasks" : "Connected: CRM · Sheets · Gmail · Slack"}
            </div>
          </At>
          <Flyers t={t} />
          <Cursor frame={t} keys={cursorKeys} clicks={[TD.click1, TD.run]} light opacity={cursorOp} />
        </div>
      </Camera>
    </div>
  );
};
