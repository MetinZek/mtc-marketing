import React from "react";
import { Img, staticFile } from "remotion";
import {
  ArrowRight,
  Check,
  ClipboardText,
  EnvelopeSimple,
  Lightbulb,
  PaintBrush,
  RocketLaunch,
  Sparkle,
  UsersThree,
} from "@phosphor-icons/react";
import { DISPLAY, EASE, INTER, MONO } from "../theme";
import { Glow, Hand, Ripple } from "../launch/ui";
import type { CursorKey } from "../components/Cursor";
import { CHIPS, K, NODE_AT, PROMPT, START_CLICK, STEPS, TEAM, TYPE_AT, TYPE_GAPS, UNREAD } from "./config";
import type { Geo } from "./geo";
import { CARD_IN, cardXform } from "./card";
import { ICON_LAND, ROLE_ICONS, teamIconSize } from "./Roles";
import { arc, bump, cl, ease, fmt, Glass, Ic, IconCircle, lerp, out, Place, sp, wave } from "./kit";

const STEP_ICONS = [ClipboardText, Lightbulb, PaintBrush, RocketLaunch];
const CHIP_ICONS = [EnvelopeSimple, UsersThree, RocketLaunch];

const CHAR_AT = PROMPT.split("").map((_, i) => TYPE_AT + TYPE_GAPS.slice(0, i).reduce((a, b) => a + b, 0));
const TYPED_END = CHAR_AT[CHAR_AT.length - 1];

const CURSOR: { wide: CursorKey[]; tall: CursorKey[] } = {
  wide: [
    { f: 586, x: 840, y: 330 },
    { f: 622, x: 478, y: -40 },
    { f: 648, x: 500, y: -26 },
    { f: 686, x: 880, y: 430 },
  ],
  tall: [
    { f: 586, x: 620, y: 300 },
    { f: 622, x: 352, y: -92 },
    { f: 648, x: 372, y: -78 },
    { f: 686, x: 660, y: 430 },
  ],
};

const Spinner: React.FC<{ f: number; size: number; color: string }> = ({ f, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${f * 9}deg)` }}>
    <circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeOpacity={0.25} strokeWidth="3" />
    <path d="M12 3 a9 9 0 0 1 9 9" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const Star: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="-10 -10 20 20" style={{ display: "block", filter: "drop-shadow(0 0 6px rgba(255,255,255,0.9))" }}>
    <path d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z" fill="#fff" />
  </svg>
);

/**
 * Scenes 3 + 4. The roles fold into one MTC project card: type the brief,
 * hit Start, and the whole flow runs by itself, Brief → Strategy → Design →
 * Launch. Then the payoff chips: inbox back to zero, one team, launched.
 */
export const Project: React.FC<{ f: number; g: Geo }> = ({ f, g }) => {
  if (f < CARD_IN - 2 || f > 1060) return null;
  const C = g.card;
  const ci = g.cin;
  const k = ci.k;
  const t = cardXform(g, f);
  const L = (x: number) => x + C.w / 2; // card-local x → px from the card's left
  const T = (y: number) => y + C.h / 2; // card-local y → px from the card's top

  // Entrances, staggered like After Effects offsets.
  const eHead = sp(f, 512, 15, 140);
  const eBar = sp(f, 518, 15, 140);
  const eLine = ease(f, 528, 568, EASE.out);
  const eDiv = ease(f, 540, 574, EASE.out);
  const eTeam = sp(f, 546, 15, 140);

  // Prompt.
  const typed = CHAR_AT.filter((c) => f >= c).length;
  const caretOn = f < TYPED_END + 8 && f >= TYPE_AT ? true : f % 32 < 18;
  const caretO = cl(eBar) * (1 - ease(f, START_CLICK + 4, START_CLICK + 14));
  const phO = 1 - ease(f, TYPE_AT - 6, TYPE_AT + 2);
  const btnW = g.v ? 180 : 196;
  const btnH = ci.promptH - 22;
  const btnX = ci.promptW / 2 - 11 - btnW / 2; // card-local
  const pressK = f >= START_CLICK && f < START_CLICK + 10 ? 1 - 0.05 * Math.sin(((f - START_CLICK) / 10) * Math.PI) : 1;
  const working = ease(f, START_CLICK + 4, START_CLICK + 14);
  const live = ease(f, NODE_AT[3] + 12, NODE_AT[3] + 24);

  // Timeline.
  const xs = ci.nodeXs;
  let dotX = xs[0];
  for (let i = 0; i < 3; i++) if (f >= NODE_AT[i]) dotX = lerp(xs[i], xs[i + 1], ease(f, NODE_AT[i] + 4, NODE_AT[i + 1], EASE.inOut));

  // Cursor.
  const handO = ease(f, 586, 598) * (1 - ease(f, 668, 684));
  const keys = g.v ? CURSOR.tall : CURSOR.wide;

  const sweep = ease(f, 884, 944);
  const flash = bump(f, CARD_IN, CARD_IN + 40);
  const nodeSize = ci.nodeR * 2;

  return (
    <>
      {flash > 0.01 && <Glow x={t.x} y={t.y} size={C.w * 0.9} color="rgba(255,255,255,0.95)" opacity={flash * 0.5} blur={60} />}
      <Place x={t.x} y={t.y} o={t.o} s={t.s} blur={t.blur}>
        <Glass w={C.w} h={C.h} r={44} sweep={sweep} lift={flash * 0.6}>
          <div style={{ position: "absolute", inset: 0, fontFamily: INTER }}>
            {/* Header row. */}
            <div
              style={{
                position: "absolute",
                left: 40,
                right: 40,
                top: T(ci.head) - 20,
                height: 40,
                display: "flex",
                alignItems: "center",
                gap: 12,
                opacity: cl(eHead * 1.5),
                transform: `translateY(${(1 - eHead) * 14}px)`,
              }}
            >
              <Img src={staticFile("m-mark-white.png")} style={{ height: 24 * k, display: "block" }} />
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 26 * k, color: "#fff" }}>MTC</div>
              <div style={{ fontWeight: 600, fontSize: 23 * k, color: K.text2 }}>· Your creative team</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 16 * k, letterSpacing: "0.1em", color: K.text3 }}>NEW PROJECT</div>
            </div>

            {/* Prompt bar. */}
            <div
              style={{
                position: "absolute",
                left: L(-ci.promptW / 2),
                top: T(ci.prompt - ci.promptH / 2),
                width: ci.promptW,
                height: ci.promptH,
                borderRadius: ci.promptH / 2,
                background: "rgba(255,255,255,0.1)",
                border: "1.5px solid rgba(255,255,255,0.34)",
                boxShadow: "inset 0 3px 14px rgba(6,14,110,0.28)",
                boxSizing: "border-box",
                opacity: cl(eBar * 1.5),
                transform: `scale(${0.94 + 0.06 * eBar})`,
              }}
            >
              <div style={{ position: "absolute", left: 10, top: 10 }}>
                <IconCircle size={ci.promptH - 23} glow={bump(f, TYPE_AT, TYPED_END + 20) * 0.5}>
                  <Ic I={Sparkle} size={(ci.promptH - 23) * 0.46} />
                </IconCircle>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: ci.promptH + 6,
                  top: 0,
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  fontWeight: 600,
                  fontSize: 32 * k,
                  color: "#fff",
                  whiteSpace: "pre",
                }}
              >
                {phO > 0 && typed === 0 && <span style={{ position: "absolute", color: K.text3, opacity: phO }}>What should we build?</span>}
                <span>{PROMPT.slice(0, typed)}</span>
                <span
                  style={{
                    display: "inline-block",
                    width: 3,
                    height: 38 * k,
                    marginLeft: 3,
                    borderRadius: 2,
                    background: "#fff",
                    opacity: caretOn ? caretO : 0,
                  }}
                />
              </div>
              {/* Start → Working → Live. */}
              <div
                style={{
                  position: "absolute",
                  left: ci.promptW / 2 + btnX - btnW / 2 - 1.5,
                  top: 11 - 1.5,
                  width: btnW,
                  height: btnH,
                  borderRadius: btnH / 2,
                  background: "#fff",
                  boxShadow: `0 10px 26px -10px rgba(6,14,110,0.6), 0 0 ${30 * bump(f, START_CLICK, START_CLICK + 30)}px rgba(255,255,255,0.8)`,
                  transform: `scale(${pressK})`,
                  overflow: "hidden",
                  color: K.ink,
                  fontWeight: 700,
                  fontSize: 25 * k,
                }}
              >
                {[
                  { o: 1 - working, y: -working * 20, node: <>Start <ArrowRight size={22 * k} weight="bold" /></> },
                  { o: working * (1 - live), y: (1 - working) * 20 - live * 20, node: <><Spinner f={f} size={22 * k} color={K.ink} /> Working</> },
                  {
                    o: live,
                    y: (1 - live) * 20,
                    node: (
                      <>
                        <span
                          style={{
                            width: 11,
                            height: 11,
                            borderRadius: "50%",
                            background: "#19c37d",
                            boxShadow: `0 0 ${8 + 8 * (0.5 + 0.5 * Math.sin(f / 9))}px #19c37d`,
                          }}
                        />{" "}
                        Live
                      </>
                    ),
                  },
                ].map((s, i) =>
                  s.o > 0.01 ? (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                        opacity: s.o,
                        transform: `translateY(${s.y}px)`,
                      }}
                    >
                      {s.node}
                    </div>
                  ) : null,
                )}
              </div>
            </div>
            <Ripple frame={f} at={START_CLICK} x={L(btnX)} y={T(ci.prompt)} color="#ffffff" size={260} />

            {/* Timeline. */}
            <div
              style={{
                position: "absolute",
                left: L(xs[0]),
                top: T(ci.node) - 1.5,
                width: (xs[3] - xs[0]) * eLine,
                height: 3,
                borderRadius: 3,
                background: "rgba(255,255,255,0.26)",
              }}
            />
            {f >= NODE_AT[0] && (
              <div
                style={{
                  position: "absolute",
                  left: L(xs[0]),
                  top: T(ci.node) - 2,
                  width: dotX - xs[0],
                  height: 4,
                  borderRadius: 4,
                  background: "#fff",
                  boxShadow: "0 0 14px rgba(255,255,255,0.8)",
                }}
              />
            )}
            {/* Shimmer running along the finished line, so the board never freezes. */}
            {f > NODE_AT[3] + 20 &&
              (() => {
                const cyc = ((f - NODE_AT[3] - 20) % 80) / 80;
                return (
                  <div
                    style={{
                      position: "absolute",
                      left: L(lerp(xs[0], xs[3], cyc)) - 60,
                      top: T(ci.node) - 10,
                      width: 120,
                      height: 20,
                      borderRadius: 10,
                      background: "radial-gradient(closest-side, rgba(255,255,255,0.85), rgba(255,255,255,0))",
                      opacity: Math.sin(cyc * Math.PI),
                    }}
                  />
                );
              })()}

            {STEPS.map((step, i) => {
              const e = sp(f, 530 + i * 4, 14, 150);
              const fk = sp(f, NODE_AT[i], 13, 160);
              const fc = cl(fk);
              const pop = bump(f, NODE_AT[i], NODE_AT[i] + 18);
              const ring = ease(f, NODE_AT[i], NODE_AT[i] + 36, EASE.out);
              const cb = sp(f, NODE_AT[i] + 6, 11, 190);
              const le = sp(f, 536 + i * 4, 15, 140);
              const done = ease(f, NODE_AT[i] + 6, NODE_AT[i] + 16);
              const I = STEP_ICONS[i];
              const breathe = 1 + wave(f, 150, 0.015, i * 0.21) * fc;
              return (
                <React.Fragment key={step}>
                  {f >= NODE_AT[i] && ring < 1 && (
                    <div
                      style={{
                        position: "absolute",
                        left: L(xs[i]) - ci.nodeR,
                        top: T(ci.node) - ci.nodeR,
                        width: nodeSize,
                        height: nodeSize,
                        borderRadius: "50%",
                        border: "2.5px solid #fff",
                        transform: `scale(${1 + ring * (i === 3 ? 1.6 : 1)})`,
                        opacity: (1 - ring) * 0.7,
                        boxSizing: "border-box",
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: "absolute",
                      left: L(xs[i]) - ci.nodeR,
                      top: T(ci.node) - ci.nodeR,
                      opacity: cl(e * 1.5),
                      transform: `scale(${(0.5 + 0.5 * e) * (1 + pop * 0.14) * breathe})`,
                    }}
                  >
                    <IconCircle size={nodeSize} fill={fc} glow={pop}>
                      <div style={{ position: "relative", width: nodeSize * 0.44, height: nodeSize * 0.44 }}>
                        <div style={{ position: "absolute", inset: 0, opacity: 1 - fc }}>
                          <Ic I={I} size={nodeSize * 0.44} />
                        </div>
                        <div style={{ position: "absolute", inset: 0, opacity: fc }}>
                          <I size={nodeSize * 0.44} weight="fill" color={K.ink} />
                        </div>
                      </div>
                    </IconCircle>
                    {cb > 0.01 && (
                      <div
                        style={{
                          position: "absolute",
                          right: -6 * k,
                          top: -6 * k,
                          width: 34 * k,
                          height: 34 * k,
                          borderRadius: "50%",
                          background: K.ink,
                          border: "3px solid #fff",
                          boxSizing: "border-box",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: `scale(${cb})`,
                        }}
                      >
                        <Check size={17 * k} weight="bold" color="#fff" />
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: L(xs[i]) - 110,
                      width: 220,
                      top: T(ci.label) - 18,
                      textAlign: "center",
                      opacity: cl(le * 1.5),
                      transform: `translateY(${(1 - le) * 12}px)`,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 28 * k, color: "#fff", lineHeight: 1.2 }}>{step}</div>
                    <div style={{ position: "relative", height: 24, marginTop: 6, fontFamily: MONO, fontWeight: 500, fontSize: 16 * k, letterSpacing: "0.1em" }}>
                      <div style={{ position: "absolute", inset: 0, color: K.text3, opacity: 1 - done, transform: `translateY(${-done * 10}px)` }}>STEP 0{i + 1}</div>
                      <div style={{ position: "absolute", inset: 0, color: "#fff", opacity: done, transform: `translateY(${(1 - done) * 10}px)` }}>DONE ✓</div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}

            {/* Light particle: from Start down into the first step, then riding the line. */}
            {f >= START_CLICK + 2 && (
              <>
                {[6, 4, 2, 0].map((lag, j) => {
                  const pl = ease(f - lag, START_CLICK + 2, NODE_AT[0], EASE.inOut);
                  const head = arc(btnX, ci.prompt, xs[0], ci.node, pl, g.v ? -90 : -140);
                  let x = head.x;
                  let y = head.y;
                  if (f - lag >= NODE_AT[0]) {
                    x = xs[0];
                    for (let i = 0; i < 3; i++) if (f - lag >= NODE_AT[i]) x = lerp(xs[i], xs[i + 1], ease(f - lag, NODE_AT[i] + 4, NODE_AT[i + 1], EASE.inOut));
                    y = ci.node;
                  }
                  const fadeEnd = 1 - ease(f, NODE_AT[3] + 4, NODE_AT[3] + 20);
                  const size = j === 3 ? 18 : 12 - j * 2;
                  return (
                    <div
                      key={j}
                      style={{
                        position: "absolute",
                        left: L(x) - size / 2,
                        top: T(y) - size / 2,
                        width: size,
                        height: size,
                        borderRadius: "50%",
                        background: "#fff",
                        boxShadow: j === 3 ? "0 0 18px 6px rgba(255,255,255,0.75)" : "0 0 10px rgba(255,255,255,0.6)",
                        opacity: (j === 3 ? 1 : 0.25 + j * 0.2) * fadeEnd,
                      }}
                    />
                  );
                })}
              </>
            )}

            {/* Launch sparkles. */}
            {f >= NODE_AT[3] && f < NODE_AT[3] + 46 &&
              Array.from({ length: 8 }).map((_, j) => {
                const tt = ease(f, NODE_AT[3], NODE_AT[3] + 44, EASE.out);
                const ang = (j / 8) * Math.PI * 2 + 0.4;
                const dist = (70 + (j % 3) * 24) * k * tt + ci.nodeR * 0.6;
                return (
                  <div
                    key={j}
                    style={{
                      position: "absolute",
                      left: L(xs[3] + Math.cos(ang) * dist) - 9,
                      top: T(ci.node + Math.sin(ang) * dist) - 9,
                      opacity: 1 - tt,
                      transform: `scale(${(1 - tt) * (j % 2 ? 0.7 : 1)}) rotate(${tt * 90}deg)`,
                    }}
                  >
                    <Star size={18} />
                  </div>
                );
              })}

            {/* Divider + team row. */}
            <div
              style={{
                position: "absolute",
                left: L(0) - ((C.w - 80) / 2) * eDiv,
                width: (C.w - 80) * eDiv,
                top: T(ci.divider),
                height: 1.5,
                background: "rgba(255,255,255,0.2)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: T(ci.teamLabel) - 10,
                textAlign: "center",
                fontFamily: MONO,
                fontWeight: 500,
                fontSize: 16 * k,
                letterSpacing: "0.14em",
                color: K.text3,
                opacity: cl(eTeam * 1.5),
                transform: `translateY(${(1 - eTeam) * 10}px)`,
              }}
            >
              YOUR TEAM · ALL INCLUDED
            </div>
            {TEAM.map((name, i) => {
              if (f < ICON_LAND(i)) return null;
              const land = bump(f, ICON_LAND(i), ICON_LAND(i) + 18);
              const te = sp(f, ICON_LAND(i) + 2, 15, 150);
              const s = teamIconSize(g);
              const I = ROLE_ICONS[i];
              return (
                <React.Fragment key={name}>
                  <div style={{ position: "absolute", left: L(ci.teamXs[i]) - s / 2, top: T(ci.team) - s / 2, transform: `scale(${1 + land * 0.12})` }}>
                    <IconCircle size={s} glow={land}>
                      <Ic I={I} size={s * 0.46} />
                    </IconCircle>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: L(ci.teamXs[i]) + s / 2 + 12,
                      top: T(ci.team) - 16,
                      fontWeight: 700,
                      fontSize: 24 * k,
                      color: "#fff",
                      lineHeight: "32px",
                      opacity: cl(te * 1.5),
                      transform: `translateX(${(1 - te) * -12}px)`,
                      clipPath: `inset(0 ${(1 - cl(te)) * 100}% 0 0)`,
                    }}
                  >
                    {name}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </Glass>
      </Place>

      {/* Payoff chips. */}
      {CHIPS.map((label, i) => {
        const ce = sp(f, 868 + i * 6, 15, 140);
        if (ce < 0.01) return null;
        const x = out(f, 1020 + i * 3, 16);
        const count = Math.round(UNREAD * (1 - ease(f, 884, 944, EASE.out)));
        const zero = bump(f, 944, 974);
        const I = CHIP_ICONS[i];
        const ch = g.chips.h;
        return (
          <Place
            key={label}
            x={g.chips.xs[i]}
            y={g.chips.y + (1 - ce) * 40 + x * 30 + wave(f, 220, 2.5, i * 0.3)}
            o={cl(ce * 1.6) * (1 - x)}
            s={(0.9 + 0.1 * ce) * (1 + (i === 0 ? zero * 0.05 : 0))}
            blur={(1 - cl(ce)) * 8 + x * 6}
          >
            <Glass w={g.chips.w} h={ch} r={ch / 2} lift={i === 0 ? zero * 0.5 : 0}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 10px", fontFamily: INTER }}>
                <IconCircle size={ch - 20} glow={i === 0 ? zero : 0}>
                  <Ic I={I} size={(ch - 20) * 0.46} />
                </IconCircle>
                <div style={{ fontWeight: 700, fontSize: 28 * k, color: "#fff", whiteSpace: "nowrap", fontFeatureSettings: '"tnum" 1' }}>
                  {i === 0 ? (
                    <>
                      {label} <span style={{ fontFamily: DISPLAY, fontWeight: 800 }}>{fmt(count)}</span>
                    </>
                  ) : (
                    label
                  )}
                </div>
              </div>
            </Glass>
          </Place>
        );
      })}

      {handO > 0 && <Hand frame={f} keys={keys} clicks={[START_CLICK]} opacity={handO} scale={g.v ? 1.25 : 1.15} />}
    </>
  );
};
