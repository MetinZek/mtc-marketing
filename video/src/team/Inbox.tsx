import React from "react";
import { EnvelopeSimple } from "@phosphor-icons/react";
import { DISPLAY, INTER, MONO } from "../theme";
import { ARRIVE, Email, EMAILS, K, UNREAD } from "./config";
import type { Geo, Rect } from "./geo";
import { bump, cl, ease, fmt, Glass, Ic, IconCircle, out, Place, sp, wave } from "./kit";

export const ROLE_EMAIL = (i: number) => EMAILS.length - 1 - i; // role 0 = newest email
export const MORPH_AT = 140; // rows hand over to Roles.tsx here

/** Where email `i` sits in the list at frame f. Shared with Roles.tsx for the morph. */
export const rowGeom = (g: Geo, i: number, f: number): Rect & { e: number } => {
  const I = g.inbox;
  const pitch = I.rowH + I.gap;
  let slot = 0;
  for (let j = i + 1; j < EMAILS.length; j++) slot += sp(f, ARRIVE[j], 15, 150);
  const e = sp(f, ARRIVE[i], 15, 150);
  const listTop = I.y - I.h / 2 + I.head;
  const y = listTop + I.gap / 2 + slot * pitch + I.rowH / 2 - (1 - e) * pitch * 0.85 + wave(f, 240, 3);
  return { x: 0, y, w: I.w - I.inset * 2, h: I.rowH, e };
};

/** One email row. Also drawn by Roles.tsx while it morphs into a role card. */
export const EmailRow: React.FC<{ email: Email; w: number; h: number; k: number; flash?: number; o?: number }> = ({
  email,
  w,
  h,
  k,
  flash = 0,
  o = 1,
}) => (
  <div style={{ position: "absolute", inset: 0, opacity: o, fontFamily: INTER }}>
    {flash > 0 && <div style={{ position: "absolute", inset: 0, borderRadius: 18 * k, background: `rgba(255,255,255,${0.22 * flash})` }} />}
    <div
      style={{
        position: "absolute",
        left: 18 * k,
        top: h / 2 - 5 * k,
        width: 10 * k,
        height: 10 * k,
        borderRadius: "50%",
        background: "#fff",
        boxShadow: `0 0 ${10 + 14 * flash}px rgba(255,255,255,0.9)`,
      }}
    />
    <div style={{ position: "absolute", left: 40 * k, top: h / 2 - 25 * k }}>
      <div
        style={{
          width: 50 * k,
          height: 50 * k,
          borderRadius: "50%",
          border: "1.5px solid rgba(255,255,255,0.45)",
          background: "linear-gradient(145deg, rgba(255,255,255,0.32), rgba(255,255,255,0.08))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: 18 * k,
          color: "#fff",
          boxSizing: "border-box",
        }}
      >
        {email.ini}
      </div>
    </div>
    <div style={{ position: "absolute", left: 108 * k, top: h / 2 - 27 * k, width: w - 340 * k }}>
      <div style={{ fontWeight: 700, fontSize: 23 * k, color: "#fff", lineHeight: 1.15, whiteSpace: "nowrap" }}>{email.name}</div>
      <div style={{ fontWeight: 500, fontSize: 20 * k, color: K.text2, lineHeight: 1.3, whiteSpace: "nowrap" }}>{email.subj}</div>
    </div>
    <div style={{ position: "absolute", right: 22 * k, top: h / 2 - 17 * k, display: "flex", alignItems: "center", gap: 14 * k }}>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: 14 * k,
          letterSpacing: "0.06em",
          color: "#fff",
          padding: `${7 * k}px ${12 * k}px`,
          borderRadius: 999,
          border: "1.4px solid rgba(255,255,255,0.42)",
          textTransform: "uppercase",
        }}
      >
        {email.tag}
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 15 * k, color: K.text3 }}>{email.t}</div>
    </div>
  </div>
);

/** Row glass: lighter than a card, so the inbox reads as one object. */
export const rowStyle = (k: number): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  borderRadius: 18 * k,
  background: "linear-gradient(145deg, rgba(255,255,255,0.13), rgba(255,255,255,0.05))",
  border: "1.4px solid rgba(255,255,255,0.22)",
  boxSizing: "border-box",
});

/**
 * Scene 1 · the hook. Applications flood in faster and faster, each one pushing
 * the list down with a spring, while the unread counter races to 147.
 */
export const Inbox: React.FC<{ f: number; g: Geo }> = ({ f, g }) => {
  if (f > 180) return null;
  const I = g.inbox;
  const k = I.k;
  const a = sp(f, 0, 15, 110);
  const gone = ease(f, 146, 172);
  const headOut = out(f, MORPH_AT - 2, 14);
  const count = Math.round(UNREAD * ease(f, 24, 124));
  const lastArrival = [...ARRIVE].reverse().find((t) => f >= t) ?? -99;
  const tick = bump(f, lastArrival, lastArrival + 12);
  const listTop = -I.h / 2 + I.head;

  return (
    <Place x={0} y={I.y + (1 - a) * 70 + wave(f, 240, 3)} o={cl(a * 1.6) * (1 - gone)} s={(0.9 + 0.1 * a) * (1 + gone * 0.04)} blur={(1 - cl(a)) * 14 + gone * 6}>
      <Glass w={I.w} h={I.h} r={40}>
        {/* Header: Inbox + live unread counter. */}
        <div style={{ position: "absolute", left: 26, right: 26, top: 0, height: I.head, display: "flex", alignItems: "center", opacity: 1 - headOut }}>
          <IconCircle size={56 * k}>
            <Ic I={EnvelopeSimple} size={26 * k} />
          </IconCircle>
          <div style={{ marginLeft: 16, fontFamily: DISPLAY, fontWeight: 800, fontSize: 34 * k, color: "#fff", letterSpacing: "-0.01em" }}>Inbox</div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: `${10 * k}px ${18 * k}px`,
              borderRadius: 999,
              background: "#fff",
              color: K.ink,
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: 22 * k,
              transform: `scale(${1 + tick * 0.06})`,
              boxShadow: `0 0 ${24 * tick}px rgba(255,255,255,0.6)`,
              fontFeatureSettings: '"tnum" 1',
            }}
          >
            <div style={{ width: 10 * k, height: 10 * k, borderRadius: "50%", background: K.pink, boxShadow: `0 0 10px ${K.pink}` }} />
            {fmt(count)} new
          </div>
        </div>
        <div style={{ position: "absolute", left: 26, right: 26, top: I.head - 1, height: 1.5, background: "rgba(255,255,255,0.22)", opacity: 1 - headOut }} />

        {/* The list, masked under the header and faded at the bottom. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: I.head,
            bottom: 0,
            overflow: "hidden",
            WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 72%, transparent 100%)",
          }}
        >
          {EMAILS.map((email, i) => {
            const isRole = i >= EMAILS.length - 4;
            if (isRole && f >= MORPH_AT) return null;
            if (f < ARRIVE[i] - 1) return null;
            const r = rowGeom(g, i, f);
            const slot = Math.round((r.y - (I.y + listTop + I.gap / 2 + I.rowH / 2)) / (I.rowH + I.gap));
            const x = isRole ? 0 : out(f, MORPH_AT - 2 + Math.max(0, slot) * 2, 16);
            const flash = bump(f, ARRIVE[i], ARRIVE[i] + 26);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: I.inset,
                  width: r.w,
                  height: r.h,
                  top: r.y - (I.y + wave(f, 240, 3)) + I.h / 2 - I.head - r.h / 2 + x * 26,
                  opacity: cl(r.e * 1.4) * (1 - x),
                  transform: `scale(${0.96 + 0.04 * r.e})`,
                  filter: x > 0.02 ? `blur(${x * 6}px)` : undefined,
                }}
              >
                <div style={rowStyle(k)} />
                <EmailRow email={email} w={r.w} h={r.h} k={k} flash={flash} />
              </div>
            );
          })}
        </div>
      </Glass>
    </Place>
  );
};
