import React from "react";
import { Warning } from "@phosphor-icons/react";
import { useCurrentFrame } from "remotion";
import { Frame, Hand, Logo, Place } from "./parts";
import { TeamCard } from "./StyleA";
import { K, TYPE } from "./tokens";

/*
 * Style B · "Night". MTC's black chapter: a statement that lights up word
 * by word (lit words in white, the rest at 40%), quiet dark UI, and the
 * logo blue as light.
 */

const lit = "#f5f5f7";
const unlit = "rgba(245,245,247,0.4)";

/** Statement set like the site's night paragraph. */
const Statement: React.FC<{ lines: { t: string; on: boolean }[]; size: number }> = ({ lines, size }) => (
  <div style={{ ...TYPE.statement, fontSize: size, whiteSpace: "nowrap" }}>
    {lines.map((l, i) => (
      <div key={i} style={{ color: l.on ? lit : unlit }}>
        {l.t}
      </div>
    ))}
  </div>
);

const Glow: React.FC<{ x: number; y: number; r: number; color: string; o: number }> = ({ x, y, r, color, o }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      opacity: o,
      background: `radial-gradient(closest-side, ${color} 0%, ${color}88 35%, ${color}22 65%, ${color}00 100%)`,
    }}
  />
);

const CANDIDATES = [
  { init: "EC", name: "Emily Carter", role: "Graphic designer", status: "Interview 3 of 5", fg: "#ffc45c", bg: "rgba(255,178,30,0.14)", hue: "#ffd9b8" },
  { init: "JM", name: "Jason Miller", role: "Web developer", status: "No reply", fg: K.snowMuted, bg: "rgba(255,255,255,0.08)", hue: "#cfdcff" },
  { init: "SR", name: "Sofia Ramirez", role: "Social media", status: "Counter-offer", fg: "#ff7a6b", bg: "rgba(255,91,71,0.15)", hue: "#f6c9d6" },
  { init: "DB", name: "Daniel Brooks", role: "Video editor", status: "Offer sent", fg: "#6fb6ff", bg: "rgba(41,151,255,0.15)", hue: "#c8ecd9" },
];

/** B1 · The pain, in the dark. */
const Pain: React.FC = () => (
  <Frame bg={K.night}>
    <div style={{ position: "absolute", left: 150, top: 318 }}>
      <Statement
        size={88}
        lines={[
          { t: "Hiring is a", on: true },
          { t: "full-time job.", on: true },
          { t: "4 roles. 12 interviews.", on: false },
          { t: "4 salaries.", on: false },
        ]}
      />
    </div>

    <div style={{ position: "absolute", left: 1210, top: 236, display: "flex", flexDirection: "column", gap: 16 }}>
      {CANDIDATES.map((c) => (
        <div
          key={c.name}
          style={{
            width: 560,
            height: 112,
            borderRadius: 26,
            background: K.nightSoft,
            boxShadow: `inset 0 0 0 1px ${K.nightLine}`,
            display: "flex",
            alignItems: "center",
            padding: "0 26px",
            gap: 18,
            boxSizing: "border-box",
          }}
        >
          <div style={{ width: 56, height: 56, borderRadius: 28, background: c.hue, color: "#2a2a2e", fontWeight: 600, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {c.init}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <div style={{ fontSize: 26, fontWeight: 600, color: lit, letterSpacing: "-0.02em" }}>{c.name}</div>
            <div style={{ fontSize: 20, fontWeight: 500, color: K.snowMuted }}>{c.role}</div>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ height: 40, padding: "0 16px", borderRadius: 20, background: c.bg, color: c.fg, fontSize: 19, fontWeight: 600, display: "flex", alignItems: "center" }}>
            {c.status}
          </div>
        </div>
      ))}
      <div
        style={{
          marginTop: 14,
          alignSelf: "flex-start",
          height: 64,
          padding: "0 26px 0 20px",
          borderRadius: 18,
          background: "#2a1512",
          boxShadow: "inset 0 0 0 1px rgba(255,91,71,0.35)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 25,
          fontWeight: 600,
          color: lit,
          letterSpacing: "-0.015em",
        }}
      >
        <Warning size={28} weight="fill" color={K.amber} />
        4 salaries
        <span style={{ color: "rgba(245,245,247,0.35)" }}>·</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          $20,500<span style={{ color: K.snowMuted, fontWeight: 500 }}>/mo</span>
        </span>
      </div>
    </div>
  </Frame>
);

/** B2 · The fix: the MTC card arrives as the only light. */
const Fix: React.FC = () => (
  <Frame bg={K.night}>
    <Glow x={1400} y={560} r={820} color={K.blue} o={0.7} />
    <Glow x={1400} y={520} r={520} color={K.sky} o={0.38} />
    <div style={{ position: "absolute", left: 150, top: 318 }}>
      <Statement
        size={88}
        lines={[
          { t: "One team.", on: true },
          { t: "Four disciplines.", on: true },
          { t: "From the first idea", on: false },
          { t: "to launch day.", on: false },
        ]}
      />
    </div>
    <Place x={1400} y={540}>
      <TeamCard />
    </Place>
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <Hand x={1530} y={826} s={1.6} />
    </div>
  </Frame>
);

/** B3 · The payoff and the call. */
const Payoff: React.FC = () => (
  <Frame bg={K.night}>
    <Glow x={960} y={1180} r={900} color={K.blue} o={0.55} />
    <Place x={960} y={392}>
      <div style={{ ...TYPE.statement, fontSize: 176, letterSpacing: "-0.045em", lineHeight: 1, textAlign: "center", whiteSpace: "nowrap" }}>
        <div style={{ color: lit }}>Hire less.</div>
        <div style={{ color: K.sky }}>Grow more.</div>
      </div>
    </Place>
    <Place x={960} y={714}>
      <Logo h={84} />
    </Place>
    <Place x={960} y={862}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, whiteSpace: "nowrap" }}>
        <div
          style={{
            height: 80,
            padding: "0 42px",
            borderRadius: 999,
            background: "#ffffff",
            color: K.ink,
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
          }}
        >
          Book a free call
        </div>
        <div style={{ fontSize: 30, fontWeight: 500, color: K.snowMuted, letterSpacing: "-0.015em" }}>mtcmarketing.co</div>
      </div>
    </Place>
  </Frame>
);

export const StyleB: React.FC = () => {
  const f = useCurrentFrame();
  return f === 0 ? <Pain /> : f === 1 ? <Fix /> : <Payoff />;
};
