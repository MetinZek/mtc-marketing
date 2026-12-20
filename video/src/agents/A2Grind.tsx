import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Cursor, cursorAt } from "../components/Cursor";
import { At, Camera } from "../components/Layout";
import { enter, exitP, INTER, lerp, prog } from "../theme";
import { Canvas, useTall } from "./components";
import { A, A_COPY } from "./config";

const WW = 600;
const WH = 420;
const WY = -40; // window center y
const X = { sheet: -680, crm: 0, inbox: 680 };
const TOP = WY - WH / 2; // -250

export const T2 = { copy: 50, paste: 124, inbox: 230, pan1: [62, 120], pan2: [168, 226], exit: 262 } as const;

const Win: React.FC<{ title: string; icon: string; children: React.ReactNode; active: number }> = ({ title, icon, children, active }) => (
  <div
    style={{
      width: WW,
      height: WH,
      borderRadius: 22,
      background: A.surface,
      border: `1px solid ${active > 0.5 ? "rgba(124,92,255,0.45)" : A.line}`,
      boxShadow: `0 40px 80px -30px rgba(0,0,0,0.8)${active > 0.5 ? ", 0 0 0 4px rgba(124,92,255,0.12)" : ""}`,
      overflow: "hidden",
      fontFamily: INTER,
      position: "relative",
    }}
  >
    <div style={{ height: 44, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", borderBottom: `1px solid ${A.line}`, background: A.bg2 }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c, opacity: 0.85 }} />
      ))}
      <div style={{ marginLeft: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 600, color: A.text }}>
        <span style={{ fontSize: 15 }}>{icon}</span>
        {title}
      </div>
    </div>
    {children}
  </div>
);

const ROWS = [
  ["Jane Cooper", "Acme Corp", "jane@acme.com"],
  ["Wade Warren", "Northwind", "wade@nw.io"],
  ["Esther Howard", "Globex", "esther@globex.co"],
  ["Cody Fisher", "Initech", "cody@initech.com"],
  ["Kristin Watson", "Umbrella", "kristin@umb.co"],
  ["Robert Fox", "Hooli", "rob@hooli.com"],
];
const PICK = 2; // the row that gets copied

const Sheet: React.FC<{ f: number }> = ({ f }) => {
  const sel = prog(f, T2.copy, T2.copy + 6);
  const cols = [190, 160, 250];
  return (
    <div style={{ fontSize: 16, color: A.text }}>
      <div style={{ display: "flex", height: 40, alignItems: "center", background: A.bg2, color: A.muted, fontWeight: 600, borderBottom: `1px solid ${A.line}` }}>
        {["Name", "Company", "Email"].map((h, i) => (
          <div key={h} style={{ width: cols[i], paddingLeft: 16 }}>{h}</div>
        ))}
      </div>
      {ROWS.map((r, ri) => (
        <div
          key={ri}
          style={{
            display: "flex",
            height: 46,
            alignItems: "center",
            borderBottom: `1px solid ${A.line}`,
            background: ri === PICK ? `rgba(124,92,255,${0.22 * sel})` : "transparent",
            outline: ri === PICK && sel > 0 ? `2px dashed rgba(160,139,255,${sel})` : "none",
            outlineOffset: -3,
          }}
        >
          {r.map((c, i) => (
            <div key={i} style={{ width: cols[i], paddingLeft: 16, whiteSpace: "nowrap", overflow: "hidden", color: i === 2 ? A.muted : A.text }}>{c}</div>
          ))}
        </div>
      ))}
    </div>
  );
};

const ContactRow: React.FC<{ name: string; co: string; hot?: number }> = ({ name, co, hot = 0 }) => (
  <div
    style={{
      height: 56,
      margin: "0 16px 10px",
      borderRadius: 12,
      background: hot > 0 ? `rgba(124,92,255,${0.18 * hot})` : A.surface2,
      border: `1px solid ${hot > 0 ? `rgba(160,139,255,${0.6 * hot})` : A.line}`,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "0 16px",
      boxSizing: "border-box",
    }}
  >
    <div style={{ width: 32, height: 32, borderRadius: 16, background: "#2a3042", color: A.text, fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {name[0]}
    </div>
    <div style={{ fontSize: 17, fontWeight: 600, color: A.text }}>{name}</div>
    <div style={{ marginLeft: "auto", fontSize: 15, color: A.muted }}>{co}</div>
  </div>
);

const Crm: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const p = f >= T2.paste + 2 ? enter(f, fps, T2.paste + 2) : 0;
  const hot = prog(f, T2.paste + 2, T2.paste + 8) * (1 - prog(f, T2.paste + 40, T2.paste + 70));
  return (
    <div style={{ paddingTop: 16, position: "relative" }}>
      <div style={{ height: 66 * Math.min(1, p), overflow: "hidden", opacity: Math.min(1, p * 1.5), transform: `scale(${lerp(0.9, 1, p)})` }}>
        <ContactRow name={ROWS[PICK][0]} co={ROWS[PICK][1]} hot={hot} />
      </div>
      {[0, 1, 3, 4].map((i) => (
        <ContactRow key={i} name={ROWS[i][0]} co={ROWS[i][1]} />
      ))}
    </div>
  );
};

const MAILS = [
  ["Finance", "Invoice #2041 needs approval"],
  ["Sarah (Ops)", "Can you update the pipeline?"],
  ["Vendor", "Re: contract renewal"],
  ["Mark", "Weekly numbers?"],
];

const Inbox: React.FC<{ f: number }> = ({ f }) => {
  const sel = prog(f, T2.inbox, T2.inbox + 6);
  return (
    <div style={{ paddingTop: 16 }}>
      {MAILS.map(([from, sub], i) => (
        <div
          key={i}
          style={{
            height: 68,
            margin: "0 16px 10px",
            borderRadius: 12,
            padding: "0 16px",
            background: i === 1 ? `rgba(124,92,255,${0.18 * sel})` : A.surface2,
            border: `1px solid ${i === 1 && sel > 0 ? `rgba(160,139,255,${0.6 * sel})` : A.line}`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: A.text, display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: A.accent }} />
            {from}
          </div>
          <div style={{ fontSize: 15, color: A.muted, whiteSpace: "nowrap" }}>{sub}</div>
        </div>
      ))}
    </div>
  );
};

export const A2Grind: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = exitP(f, T2.exit);
  const tall = useTall();

  // Camera follows the cursor: sheet → CRM → inbox, easy-ease, ≥ 0.9 s per pan.
  const p1 = prog(f, ...T2.pan1);
  const p2 = prog(f, ...T2.pan2);
  const camX = lerp(lerp(-X.sheet, -X.crm, p1), -X.inbox, p2);

  const keys = [
    { f: 14, x: -420, y: 200 },
    { f: 46, x: -720, y: TOP + 44 + 40 + PICK * 46 + 24 },
    { f: 64, x: -720, y: TOP + 44 + 40 + PICK * 46 + 24 },
    { f: 118, x: -110, y: -118 },
    { f: 130, x: -110, y: -118 },
    // Hesitation between tabs: drifts toward the inbox, stops, pulls back…
    { f: 146, x: -40, y: -108 },
    { f: 158, x: -40, y: -108 },
    { f: 166, x: -64, y: -112 },
    // …then commits.
    { f: 228, x: 560, y: TOP + 44 + 16 + 78 + 34 },
  ];

  // Copied row rides with the cursor from copy to paste.
  const ghost = prog(f, T2.copy + 2, T2.copy + 10) * (1 - prog(f, T2.paste, T2.paste + 6));
  const words = [T2.copy + 2, T2.paste + 2, T2.inbox + 2];

  const wins = [
    { x: X.sheet, title: "Leads.xlsx", icon: "▦", el: <Sheet f={f} />, active: f < T2.pan1[0] + 20 ? 1 : 0 },
    { x: X.crm, title: "CRM · Contacts", icon: "◎", el: <Crm f={f} fps={fps} />, active: f >= T2.pan1[0] + 20 && f < T2.pan2[0] + 30 ? 1 : 0 },
    { x: X.inbox, title: "Inbox", icon: "✉", el: <Inbox f={f} />, active: f >= T2.pan2[0] + 30 ? 1 : 0 },
  ];

  return (
    <Canvas>
      <div style={{ position: "absolute", opacity: 1 - out, transform: `scale(${lerp(1, 0.95, out)})`, filter: `blur(${out * 6}px)` }}>
        <Camera x={camX} push={prog(f, 0, 280) * 0.04}>
          {wins.map((w, i) => {
            const p = enter(f, fps, i * 4);
            return (
              <At key={w.title} x={w.x} y={WY + lerp(60, 0, p)} style={{ opacity: Math.min(1, p * 1.5), transform: `translate(-50%, -50%) scale(${lerp(0.92, 1, p)})` }}>
                <Win title={w.title} icon={w.icon} active={w.active}>
                  {w.el}
                </Win>
              </At>
            );
          })}
          <Cursor frame={f} keys={keys} clicks={[T2.copy, T2.paste, T2.inbox]} light opacity={prog(f, 10, 18)} />
          {/* Copied-row ghost rides with the cursor */}
          <GhostChip f={f} keys={keys} opacity={ghost} />
        </Camera>

        {/* "Copy. Paste. Repeat." each word lands on its action */}
        <At y={tall ? 540 : 370}>
          <div style={{ display: "flex", gap: 28, fontFamily: INTER, fontWeight: 700, fontSize: tall ? 84 : 72, letterSpacing: "-0.04em", color: A.text, whiteSpace: "nowrap" }}>
            {A_COPY.grindWords.map((w, i) => {
              const p = f >= words[i] ? enter(f, fps, words[i]) : 0;
              return (
                <span key={w} style={{ display: "inline-block", opacity: Math.min(1, p * 1.4), transform: `translateY(${lerp(30, 0, p)}px)`, filter: `blur(${Math.max(0, 1 - p) * 8}px)`, color: i === 2 ? A.accent2 : A.text }}>
                  {w}
                </span>
              );
            })}
          </div>
        </At>
      </div>
    </Canvas>
  );
};

const GhostChip: React.FC<{ f: number; keys: { f: number; x: number; y: number }[]; opacity: number }> = ({ f, keys, opacity }) => {
  if (opacity <= 0) return null;
  const { x, y } = cursorAt(f, keys);
  return (
    <div
      style={{
        position: "absolute",
        left: x + 30,
        top: y + 34,
        opacity,
        transform: `scale(${lerp(0.85, 1, opacity)})`,
        transformOrigin: "0 0",
        padding: "8px 14px",
        borderRadius: 10,
        background: "rgba(124,92,255,0.9)",
        color: "#fff",
        fontFamily: INTER,
        fontSize: 15,
        fontWeight: 600,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 24px -8px rgba(124,92,255,0.7)",
      }}
    >
      {ROWS[PICK][0]} · {ROWS[PICK][1]}
    </div>
  );
};

