import React from "react";
import { C, COPY } from "../config";
import { INTER, PACIFICO, PLAYFAIR, SHADOW } from "../theme";

export const CARD = 300;

const shell: React.CSSProperties = {
  width: CARD,
  height: CARD,
  borderRadius: 28,
  overflow: "hidden",
  boxShadow: SHADOW,
  position: "relative",
};

const BrowserBar: React.FC<{ bg: string }> = ({ bg }) => (
  <div style={{ height: 34, background: bg, display: "flex", alignItems: "center", gap: 7, padding: "0 14px" }}>
    {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
      <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
    ))}
  </div>
);

/* ---------- Before: three vendors, three different brands ---------- */

export const BadLogo: React.FC = () => (
  <div style={{ ...shell, background: "#f3e9dc", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
    <div style={{ width: 64, height: 64, borderRadius: 32, border: "6px solid #c2571a" }} />
    <div style={{ fontFamily: PLAYFAIR, fontWeight: 700, fontSize: 50, color: "#7a3b1c", letterSpacing: "0.01em" }}>
      {COPY.brandName}
    </div>
  </div>
);

export const BadWeb: React.FC = () => (
  <div style={{ ...shell, background: "#fff" }}>
    <BrowserBar bg="#eee" />
    <div style={{ background: "#1f8a4c", height: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, color: "#fff", letterSpacing: "0.12em" }}>
        {COPY.brandName.toUpperCase()}
      </div>
    </div>
    <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ height: 12, width: "80%", background: "#d9d9d9", borderRadius: 6 }} />
      <div style={{ height: 12, width: "60%", background: "#d9d9d9", borderRadius: 6 }} />
      <div style={{ height: 30, width: 110, background: "#e0b400", borderRadius: 4, marginTop: 6 }} />
    </div>
  </div>
);

export const BadSocial: React.FC = () => (
  <div
    style={{
      ...shell,
      background: "linear-gradient(140deg, #7b2ff7, #f107a3)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    }}
  >
    <div style={{ fontFamily: PACIFICO, fontSize: 50, color: "#ffe14d", transform: "rotate(-6deg)" }}>
      {COPY.brandName.toLowerCase()}!
    </div>
    <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 18, color: "#fff", opacity: 0.85 }}>♥ ♥ ♥ SALE ♥ ♥ ♥</div>
  </div>
);

/* ---------- After: one system, by MTC ---------- */

const Sun: React.FC<{ size: number; color: string; bg: string }> = ({ size, color, bg }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={18} fill={color} />
    <rect x={0} y={22} width={40} height={18} fill={bg} />
    <rect x={4} y={25} width={32} height={3} rx={1.5} fill={color} />
    <rect x={9} y={31} width={22} height={3} rx={1.5} fill={color} />
  </svg>
);

const Wordmark: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: size, color, letterSpacing: "-0.05em" }}>
    {COPY.brandName.toLowerCase()}
  </div>
);

export const GoodLogo: React.FC = () => (
  <div style={{ ...shell, background: C.bsCream, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <Sun size={78} color={C.bsCoral} bg={C.bsCream} />
    <Wordmark size={48} color={C.bsNavy} />
  </div>
);

export const GoodWeb: React.FC = () => (
  <div style={{ ...shell, background: C.bsCream }}>
    <BrowserBar bg="#f6e6da" />
    <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 8 }}>
      <Sun size={22} color={C.bsCoral} bg={C.bsCream} />
      <Wordmark size={18} color={C.bsNavy} />
    </div>
    <div style={{ padding: "18px 20px 0", fontFamily: INTER, fontWeight: 800, fontSize: 32, lineHeight: 1.02, letterSpacing: "-0.05em", color: C.bsNavy }}>
      Good days,
      <br />
      built in.
    </div>
    <div
      style={{
        margin: "18px 20px",
        height: 38,
        width: 128,
        borderRadius: 19,
        background: C.bsCoral,
        color: "#fff",
        fontFamily: INTER,
        fontWeight: 600,
        fontSize: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      Shop now
    </div>
  </div>
);

export const GoodSocial: React.FC = () => (
  <div style={{ ...shell, background: C.bsCoral, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <Sun size={78} color="#fff" bg={C.bsCoral} />
    <Wordmark size={48} color="#fff" />
    <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 18, color: C.bsNavy }}>New season. Same sun.</div>
  </div>
);
