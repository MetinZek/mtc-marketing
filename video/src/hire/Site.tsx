import React from "react";
import { Coffee } from "@phosphor-icons/react";
import { COPY } from "./config";
import { INTER } from "./kit";

/** The client's new website (the thing MTC delivered), 1200 × 750. */
export const SITE = { w: 1200, h: 750 };

const BROWN = "#2b1d14";
const MUTED = "#6e5a4a";
const ACCENT = "#c8743a";

export const Site: React.FC<{ s?: number; style?: React.CSSProperties }> = ({ s = 1, style }) => (
  <div style={{ width: SITE.w * s, height: SITE.h * s, overflow: "hidden", position: "relative", ...style }}>
    <div
      style={{
        width: SITE.w,
        height: SITE.h,
        transform: `scale(${s})`,
        transformOrigin: "0 0",
        background: "linear-gradient(180deg,#f8f2ea 0%,#f3e9dc 100%)",
        fontFamily: INTER,
        position: "relative",
      }}
    >
      {/* Nav */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 26, height: 48, display: "flex", alignItems: "center" }}>
        <Coffee size={34} weight="fill" color={BROWN} />
        <div style={{ marginLeft: 10, fontSize: 26, fontWeight: 700, color: BROWN, letterSpacing: "-0.03em" }}>{COPY.site.brand}</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 38, fontSize: 18, fontWeight: 500, color: MUTED }}>
          {COPY.site.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ height: 46, padding: "0 24px", borderRadius: 23, background: BROWN, color: "#fff", fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center" }}>
          {COPY.site.cta}
        </div>
      </div>
      {/* Hero copy */}
      <div style={{ position: "absolute", left: 60, top: 190, width: 560 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: ACCENT, letterSpacing: "0.14em", textTransform: "uppercase" }}>Small-batch roasters</div>
        <div style={{ marginTop: 18, fontSize: 70, lineHeight: 1.02, fontWeight: 700, color: BROWN, letterSpacing: "-0.045em" }}>
          {COPY.site.head[0]}
          <br />
          {COPY.site.head[1]}
        </div>
        <div style={{ marginTop: 22, fontSize: 20, lineHeight: 1.45, color: MUTED, width: 470 }}>
          Fresh beans from our roastery to your cup, every single morning.
        </div>
        <div style={{ marginTop: 34, display: "flex", gap: 14 }}>
          <div style={{ height: 58, padding: "0 30px", borderRadius: 29, background: ACCENT, color: "#fff", fontSize: 19, fontWeight: 600, display: "flex", alignItems: "center" }}>
            {COPY.site.cta}
          </div>
          <div style={{ height: 58, padding: "0 28px", borderRadius: 29, border: `2px solid ${BROWN}`, color: BROWN, fontSize: 19, fontWeight: 600, display: "flex", alignItems: "center", boxSizing: "border-box" }}>
            Find us
          </div>
        </div>
      </div>
      {/* Hero visual */}
      <div
        style={{
          position: "absolute",
          left: 660,
          top: 110,
          width: 480,
          height: 580,
          borderRadius: 34,
          background: "radial-gradient(120% 90% at 35% 25%, #f0b27a 0%, #c87842 45%, #7d4426 100%)",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", opacity: 0.95 }}>
          <Coffee size={260} weight="fill" color="#fff7ee" />
        </div>
        <div
          style={{
            position: "absolute",
            left: 26,
            bottom: 26,
            height: 70,
            padding: "0 22px 0 14px",
            borderRadius: 20,
            background: "rgba(255,255,255,0.92)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ width: 44, height: 44, borderRadius: 12, background: BROWN, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Coffee size={26} weight="fill" color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: BROWN }}>Harbor Blend</div>
            <div style={{ fontSize: 14, color: MUTED }}>New this week</div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
