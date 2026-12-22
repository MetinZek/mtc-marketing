import React from "react";
import { Check } from "@phosphor-icons/react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { cl, ease, EZ, sp } from "../hire/kit";
import { AppIcon, EmojiSticker, Frame, Hand, Lines, Logo, Place, RoleBadge, Sticker } from "./parts";
import { K, ROLES, TYPE } from "./tokens";

/*
 * Style A · "Keynote day". MTC's website brought to motion: white and Apple
 * grey grounds, heavy fitted Inter headlines, tilted stickers in MTC's four
 * colours, 3D emojis, and product UI with the logo blue as the only accent.
 */

/** A1 · The pain. */
const Pain: React.FC = () => (
  <Frame bg={K.canvas}>
    {/* Label pill, as on the site's hero. */}
    <Place x={960} y={232}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          height: 58,
          padding: "0 28px 0 24px",
          borderRadius: 999,
          background: K.mist,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: "-0.012em",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ width: 12, height: 12, borderRadius: 6, background: K.red, boxShadow: `0 0 0 5px rgba(255,91,71,0.18)` }} />
        Now hiring: 4 roles
      </div>
    </Place>

    <Place x={960} y={500}>
      <Lines lines={["Hiring is a", "full-time job."]} style={{ ...TYPE.hero, fontSize: 190 }} />
    </Place>

    {/* The four hires, as stickers on the headline's corners. */}
    <Place x={372} y={366} rot={-9}>
      <Sticker tone={ROLES[0].tone} shine={-12}>
        {ROLES[0].label}
      </Sticker>
    </Place>
    <Place x={1566} y={356} rot={7}>
      <Sticker tone={ROLES[1].tone} shine={8}>
        {ROLES[1].label}
      </Sticker>
    </Place>
    <Place x={404} y={716} rot={6}>
      <Sticker tone={ROLES[2].tone} shine={-4}>
        {ROLES[2].label}
      </Sticker>
    </Place>
    <Place x={1530} y={724} rot={-7}>
      <Sticker tone={ROLES[3].tone} shine={14}>
        {ROLES[3].label}
      </Sticker>
    </Place>

    <Place x={960} y={846}>
      <div style={{ fontSize: 36, fontWeight: 500, letterSpacing: "-0.018em", color: K.muted, whiteSpace: "nowrap" }}>
        4 job posts. 12 interviews. 4 salaries.
      </div>
    </Place>
  </Frame>
);

/**
 * The MTC project card. In the film `age` (frames since it opened) builds it up:
 * rows slide in, each role gets its check at `checksAt`, and the count follows.
 * Left out, the card is complete. With `over` (0–1 a row: how much the pointer is
 * on it) the rows light up under the pointer and stay selected.
 */
export const TeamCard: React.FC<{
  age?: number;
  w?: number;
  over?: number[];
  checksAt?: number[];
  press?: number;
  tilt?: number;
  label?: number;
  icon?: number;
  flat?: boolean;
  button?: React.ReactNode;
}> = ({ age = 9999, w = 720, over, checksAt = [26, 38, 50, 62], press = 1, tilt = 0, label = 1, icon = 1, flat = false, button }) => {
  const ready = checksAt.filter((at) => age >= at).length;
  const last = checksAt.filter((at) => age >= at).pop() ?? -99;
  const bump = 1 + 0.09 * (1 - cl((age - last) / 14)) * (ready ? 1 : 0);
  const all = ready === checksAt.length;
  return (
    <div
      style={{
        width: w,
        padding: 40,
        borderRadius: 36,
        background: "#ffffff",
        boxShadow: flat ? "none" : "0 2px 6px rgba(0,0,0,0.05), 0 40px 90px -30px rgba(0,0,0,0.22)",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 65 }}>
        <div style={{ opacity: icon }}>
          <AppIcon size={64} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, opacity: ease(age, 2, 14, EZ.out) }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>MTC</div>
          <div style={{ fontSize: 22, fontWeight: 500, color: K.muted, letterSpacing: "-0.01em" }}>Your project team</div>
        </div>
        <div style={{ flex: 1 }} />
        <div
          style={{
            height: 44,
            padding: "0 18px",
            borderRadius: 22,
            background: all ? "#e4f7ef" : K.mist,
            color: all ? "#0b7a55" : K.muted,
            fontSize: 20,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 8,
            opacity: ease(age, 6, 18, EZ.out),
            transform: `scale(${bump})`,
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: 5, background: all ? K.green : K.faint }} />
          {ready} of 4 ready
        </div>
      </div>
      <div style={{ height: 1, background: K.line, margin: "30px 0 26px" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {ROLES.map((r, i) => {
          const p = sp(age, 4 + i * 5, 15, 150, 0.8);
          const since = age - checksAt[i];
          const c = since >= 0 ? sp(age, checksAt[i], 10, 190, 0.7) : 0;
          const lit = over ? Math.max(over[i], 0.62 * cl(since / 10)) : 0;
          const swell = over && since >= 0 ? 0.2 * Math.exp(-since / 9) * Math.sin(Math.min(since * 0.24, Math.PI)) : 0;
          return (
            <div
              key={r.label}
              style={{
                height: 88,
                borderRadius: 22,
                background: interpolateColors(lit, [0, 1], [K.mist, "#dfecff"]),
                // The invisible outer line keeps the row's edge inside its own layer: right on the layer's rim it would step when the card turns.
                boxShadow: `0 0 0 4px rgba(255,255,255,0)${lit > 0 ? `, inset 0 0 0 2.5px rgba(41,140,255,${(0.85 * lit).toFixed(3)})` : ""}`,
                display: "flex",
                alignItems: "center",
                padding: "0 22px",
                gap: 20,
                opacity: ease(age, 4 + i * 5, 14 + i * 5, EZ.out),
                transform: `translateY(${(1 - p) * 34}px) scale(${1 + 0.022 * (over?.[i] ?? 0)})`,
                willChange: "transform",
              }}
            >
              <div style={{ transform: swell ? `scale(${(1 + swell).toFixed(4)})` : undefined }}>
                <RoleBadge tone={r.tone} size={52} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>{r.label}</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontSize: 21, fontWeight: 500, color: K.muted, opacity: cl(c * 1.4) }}>Included</div>
              <div style={{ width: 38, height: 38, borderRadius: 19, boxShadow: `inset 0 0 0 2.5px ${K.lineStrong}`, position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 19,
                    background: K.blue,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${c})`,
                  }}
                >
                  <Check size={22} weight="bold" color="#fff" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 30,
          opacity: ease(age, 22, 34, EZ.out),
          transform: `translateY(${(1 - sp(age, 22, 14, 150, 0.8)) * 30}px) scale(${press}) rotate(${tilt}deg)`,
          willChange: "transform",
        }}
      >
        {button ?? (
          <div
            style={{
              height: 84,
              borderRadius: 22,
              background: K.blue,
              color: "#fff",
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: flat ? "none" : "0 18px 34px -16px rgba(11,69,255,0.7)",
            }}
          >
            <span style={{ opacity: label }}>Start a project</span>
          </div>
        )}
      </div>
    </div>
  );
};

/** A2 · The fix: one team, all four disciplines. */
const Fix: React.FC = () => (
  <Frame bg={K.mist}>
    <div style={{ position: "absolute", left: 150, top: 300 }}>
      <Logo h={52} />
      <Lines lines={["One team.", "Four", "disciplines."]} align="left" style={{ ...TYPE.hero, fontSize: 116, marginTop: 40 }} />
      <div style={{ marginTop: 40, width: 640, fontSize: 30, fontWeight: 500, letterSpacing: "-0.018em", lineHeight: 1.38, color: K.muted }}>
        Brand, website, social and content. One team, from the first idea to launch day.
      </div>
    </div>

    <Place x={1400} y={540}>
      <TeamCard />
    </Place>
    <Place x={1640} y={170} rot={6}>
      <Sticker tone="blue" size={28} shine={10}>
        Ready when you are
      </Sticker>
    </Place>
    <Place x={1052} y={858} rot={-12}>
      <EmojiSticker name="rocket" size={132} />
    </Place>
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <Hand x={1530} y={826} s={1.6} />
    </div>
  </Frame>
);

/** A3 · The payoff and the call. */
const Payoff: React.FC = () => (
  <Frame bg={K.canvas}>
    <Place x={960} y={380}>
      <Lines lines={["Hire less.", <span style={{ color: K.blue }}>Grow more.</span>]} style={{ ...TYPE.hero, fontSize: 200 }} />
    </Place>
    <Place x={460} y={222} rot={-10}>
      <Sticker tone="red" size={34} shine={-10}>
        Say hi!
      </Sticker>
    </Place>
    <Place x={1576} y={260} rot={14}>
      <EmojiSticker name="waving-hand" size={156} />
    </Place>
    <Place x={960} y={714}>
      <Logo h={84} />
    </Place>
    <Place x={960} y={858}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, whiteSpace: "nowrap" }}>
        <div
          style={{
            height: 80,
            padding: "0 42px",
            borderRadius: 999,
            background: K.ink,
            color: "#fff",
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
          }}
        >
          Book a free call
        </div>
        <div style={{ fontSize: 30, fontWeight: 500, color: K.muted, letterSpacing: "-0.015em" }}>mtcmarketing.co</div>
      </div>
    </Place>
  </Frame>
);

export const StyleA: React.FC = () => {
  const f = useCurrentFrame();
  return f === 0 ? <Pain /> : f === 1 ? <Fix /> : <Payoff />;
};
