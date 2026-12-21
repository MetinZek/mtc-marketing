import React from "react";
import { Code, CurrencyDollar, Megaphone, PenNib, VideoCamera } from "@phosphor-icons/react";
import { DISPLAY, EASE, INTER, MONO } from "../theme";
import { Glow, Hand } from "../launch/ui";
import type { CursorKey } from "../components/Cursor";
import { EMAILS, K, ROLE_CLICKS, ROLES, TOTAL_COST } from "./config";
import type { Geo } from "./geo";
import { cardPoint } from "./card";
import { EmailRow, MORPH_AT, ROLE_EMAIL, rowGeom, rowStyle } from "./Inbox";
import { arc, bump, cl, Dot, ease, fmt, Glass, Ic, IconCircle, lerp, out, Place, Seg, sp, wave } from "./kit";

export const ROLE_ICONS = [PenNib, Code, Megaphone, VideoCamera];
export const ICON_LAND = (i: number) => 528 + i * 4; // icons land in the MTC card's team row

/** Where role i's icon sits on its card, and how big it is. */
const cardIcon = (g: Geo, i: number) => {
  const c = g.role(i);
  return g.v ? { x: c.x - c.w / 2 + 24 + 44, y: c.y, size: 88 } : { x: c.x - c.w / 2 + 26 + 48, y: c.y - c.h / 2 + 26 + 48, size: 96 };
};
export const teamIconSize = (g: Geo) => (g.v ? 50 : 52);

const CURSOR: { wide: CursorKey[]; tall: CursorKey[] } = {
  wide: [
    { f: 298, x: 820, y: 520 },
    { f: 328, x: -515, y: 150 },
    { f: 356, x: -160, y: 160 },
    { f: 380, x: 60, y: 200 },
    { f: 398, x: 330, y: 170 },
    { f: 414, x: 236, y: 220 },
    { f: 430, x: 200, y: 150 },
    { f: 452, x: 562, y: 160 },
    { f: 482, x: 860, y: 560 },
  ],
  tall: [
    { f: 298, x: 600, y: 560 },
    { f: 328, x: 250, y: -180 },
    { f: 356, x: 270, y: -20 },
    { f: 380, x: 200, y: 170 },
    { f: 398, x: 320, y: 240 },
    { f: 414, x: 230, y: 160 },
    { f: 430, x: 260, y: 135 },
    { f: 452, x: 280, y: 295 },
    { f: 482, x: 620, y: 600 },
  ],
};
export const cursorKeys = (g: Geo) => (g.v ? CURSOR.tall : CURSOR.wide);

/**
 * The four roles, from the moment they leave the inbox (scene 1) to the
 * moment they fold into MTC (scene 3). Scene 2 lives here: the org chart,
 * the salaries, the hand checking on each hire, the monthly total.
 */
export const Roles: React.FC<{ f: number; g: Geo }> = ({ f, g }) => {
  if (f < MORPH_AT || f > 560) return null;
  const linesO = 1 - ease(f, 466, 484);
  const tk = g.v ? 1 : 1;

  // Connectors (drawn under the cards).
  const lines: React.ReactNode[] = [];
  if (!g.v) {
    const p = ease(f, 190, 214, EASE.out);
    lines.push(<Seg key="bl" x1={0} y1={g.busY} x2={g.role(0).x} y2={g.busY} p={p} o={linesO} />);
    lines.push(<Seg key="br" x1={0} y1={g.busY} x2={g.role(3).x} y2={g.busY} p={p} o={linesO} />);
    ROLES.forEach((_, i) => {
      const c = g.role(i);
      lines.push(<Seg key={`d${i}`} x1={c.x} y1={g.busY} x2={c.x} y2={c.y - c.h / 2} p={ease(f, 204 + i * 3, 222 + i * 3, EASE.out)} o={linesO} />);
      lines.push(<Dot key={`o${i}`} x={c.x} y={g.busY} s={sp(f, 206 + i * 3, 12, 180)} o={linesO} />);
    });
  } else {
    const last = g.role(3);
    lines.push(<Seg key="bus" x1={0} y1={g.busY} x2={g.trunkX} y2={g.busY} p={ease(f, 190, 208, EASE.out)} o={linesO} />);
    lines.push(<Seg key="trunk" x1={g.trunkX} y1={g.busY} x2={g.trunkX} y2={last.y} p={ease(f, 202, 232, EASE.out)} o={linesO} />);
    lines.push(<Dot key="corner" x={g.trunkX} y={g.busY} s={sp(f, 204, 12, 180)} o={linesO} />);
    ROLES.forEach((_, i) => {
      const c = g.role(i);
      lines.push(<Seg key={`b${i}`} x1={g.trunkX} y1={c.y} x2={c.x - c.w / 2} y2={c.y} p={ease(f, 212 + i * 5, 226 + i * 5, EASE.out)} o={linesO} />);
      lines.push(<Dot key={`o${i}`} x={g.trunkX} y={c.y} s={sp(f, 214 + i * 5, 12, 180)} o={linesO} />);
    });
  }

  // Monthly total.
  const ta = sp(f, 226, 15, 130);
  const tOut = out(f, 466, 16);
  const total = TOTAL_COST * ease(f, 234, 298, EASE.out);
  const warn = bump(f, 296, 340);

  // Cursor.
  const handO = ease(f, 298, 310) * (1 - ease(f, 470, 482));
  const keys = cursorKeys(g).map((k) => ({ ...k, x: k.x + wave(k.f, 50, 3), y: k.y }));

  return (
    <>
      {lines}

      {ROLES.map((role, i) => {
        const email = EMAILS[ROLE_EMAIL(i)];
        const rg = rowGeom(g, ROLE_EMAIL(i), Math.min(f, 175));
        const c = g.role(i);
        const m = sp(f, MORPH_AT + 2 + i * 4, 17, 95);
        const mc = cl(m);
        // Fold into the MTC card.
        const col = ease(f, 474 + i * 3, 506 + i * 3, EASE.in);
        const target = cardPoint(g, f, 0, 0);
        const pos0 = arc(rg.x, rg.y, c.x, c.y, m, (i % 2 ? -1 : 1) * 50);
        const x = lerp(pos0.x, target.x, col);
        const y = lerp(pos0.y, target.y, col);
        const w = lerp(rg.w, c.w, m);
        const h = lerp(rg.h, c.h, m);
        const r = lerp(18 * g.inbox.k, 34, mc);
        const bodyO = 1 - ease(f, 490 + i * 3, 508 + i * 3);
        const rowO = 1 - ease(f, MORPH_AT + i * 4, MORPH_AT + 12 + i * 4);
        const ce = sp(f, 168 + i * 5, 15, 140);
        const cOut = ease(f, 462, 476);
        const clickAt = ROLE_CLICKS[i];
        const pressK = f >= clickAt && f < clickAt + 10 ? 1 - 0.03 * Math.sin(((f - clickAt) / 10) * Math.PI) : 1;
        const lift = bump(f, clickAt, clickAt + 22);
        const salary = role.salary * ease(f, 190 + i * 8, 240 + i * 8, EASE.out);
        const st = sp(f, clickAt + 2, 11, 200);
        const stOut = out(f, 460 + i * 3, 10);
        const breathe = 1 + wave(f, 200, 0.006, i * 0.25);
        const contentO = cl(ce * 1.5) * (1 - cOut);

        return (
          <Place key={i} x={x} y={y} o={bodyO} s={lerp(1, 0.5, col) * pressK * breathe} blur={col * 8}>
            <div style={{ position: "relative", width: w, height: h }}>
              <div style={{ ...rowStyle(g.inbox.k), opacity: 1 - mc }} />
              <div style={{ position: "absolute", inset: 0, opacity: mc }}>
                <Glass w={w} h={h} r={r} lift={lift} />
              </div>
              {rowO > 0 && <EmailRow email={email} w={rg.w} h={rg.h} k={g.inbox.k} o={rowO} />}
              {/* Card content (the icon is drawn separately so it can fly). */}
              <div style={{ position: "absolute", inset: 0, opacity: contentO, fontFamily: INTER, transform: `translateY(${(1 - ce) * 16}px)` }}>
                <div style={{ position: "absolute", right: 24, top: g.v ? 20 : 28, fontFamily: MONO, fontWeight: 500, fontSize: 18, color: K.text3 }}>
                  0{i + 1}
                </div>
                <div style={g.v ? { position: "absolute", left: 132, top: 28 } : { position: "absolute", left: 26, bottom: 36 }}>
                  <div style={{ fontWeight: 700, fontSize: 34, color: "#fff", lineHeight: 1.1, letterSpacing: "-0.01em" }}>{role.title}</div>
                  <div style={{ fontWeight: 600, fontSize: 25, color: K.text2, marginTop: 6, fontFeatureSettings: '"tnum" 1' }}>
                    ${fmt(salary)} <span style={{ opacity: 0.75 }}>/ mo</span>
                  </div>
                </div>
              </div>
              {st > 0.01 && stOut < 1 && (
                <div
                  style={{
                    position: "absolute",
                    ...(g.v ? { right: 24, bottom: 22, transformOrigin: "100% 50%" } : { left: "50%", bottom: 0, transformOrigin: "50% 50%" }),
                    transform: `${g.v ? "" : "translate(-50%, 50%) "}scale(${(0.4 + 0.6 * st) * (1 - stOut * 0.4)})`,
                    opacity: cl(st * 2) * (1 - stOut),
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "9px 16px",
                    borderRadius: 999,
                    background: "#fff",
                    color: K.ink,
                    fontWeight: 700,
                    fontSize: 20,
                    whiteSpace: "nowrap",
                    boxShadow: "0 14px 30px -12px rgba(6,14,110,0.6)",
                  }}
                >
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: K.pink, boxShadow: `0 0 8px ${K.pink}` }} />
                  {role.status}
                </div>
              )}
            </div>
          </Place>
        );
      })}

      {/* Role icons: on the cards, then flying into MTC's team row. */}
      {ROLES.map((_, i) => {
        if (f >= ICON_LAND(i)) return null;
        const ce = sp(f, 168 + i * 5, 13, 160);
        if (ce < 0.01) return null;
        const from = cardIcon(g, i);
        const q = ease(f, 474 + i * 4, ICON_LAND(i), EASE.inOut);
        const to = cardPoint(g, f, g.cin.teamXs[i], g.cin.team);
        const p = arc(from.x, from.y, to.x, to.y, q, (i < 2 ? 1 : -1) * 90);
        const size = lerp(from.size, teamIconSize(g) * to.s, q);
        const clickAt = ROLE_CLICKS[i];
        const pop = bump(f, clickAt, clickAt + 18);
        const I = ROLE_ICONS[i];
        return (
          <Place key={`i${i}`} x={p.x} y={p.y + (1 - ce) * 16} o={cl(ce * 1.5)} s={(size / from.size) * (0.6 + 0.4 * ce) * (1 + pop * 0.1)}>
            <IconCircle size={from.size} glow={pop + q * (1 - q) * 2}>
              <Ic I={I} size={from.size * 0.44} />
            </IconCircle>
          </Place>
        );
      })}

      {/* Monthly total. */}
      {ta > 0.01 && tOut < 1 && (
        <Place x={0} y={g.total.y + (1 - ta) * 30 + tOut * 30} o={cl(ta * 1.6) * (1 - tOut)} s={0.9 + 0.1 * ta} blur={(1 - cl(ta)) * 8}>
          {warn > 0 && <Glow x={g.total.w / 2} y={g.total.h / 2} size={g.total.w * 1.1} color={K.pink} opacity={warn * 0.35} blur={50} />}
          <Glass w={g.total.w} h={g.total.h} r={g.total.h / 2}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 30px 0 14px", gap: 16, fontFamily: INTER }}>
              <IconCircle size={60 * tk}>
                <Ic I={CurrencyDollar} size={28} />
              </IconCircle>
              <div style={{ fontWeight: 600, fontSize: 24, color: K.text2 }}>Total</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: "-0.01em", fontFeatureSettings: '"tnum" 1' }}>
                ${fmt(total)}
              </div>
              <div style={{ fontWeight: 600, fontSize: 22, color: K.text2, marginTop: 8 }}>/ month</div>
            </div>
          </Glass>
        </Place>
      )}

      {handO > 0 && <Hand frame={f} keys={keys} clicks={ROLE_CLICKS} opacity={handO} scale={g.v ? 1.25 : 1.15} />}
    </>
  );
};
