import React from "react";
import { ArrowRight, CalendarCheck } from "@phosphor-icons/react";
import { DISPLAY, INTER } from "../theme";
import { Glow } from "../launch/ui";
import { CTA, K, TAGLINE } from "./config";
import type { Geo } from "./geo";
import { cl, ease, Glass, Ic, IconCircle, Place, sp, wave, Words } from "./kit";

export const TAG_AT = 1096;
export const CTA_AT = 1106;
const CTA_H = 84;
const CTA_FONT = 28;

/** Scene 5 · tagline under the logo, then the call to action. */
export const Finale: React.FC<{ f: number; g: Geo; ctaW: number[] }> = ({ f, g, ctaW }) => {
  if (f < TAG_AT - 4) return null;
  const ce = sp(f, CTA_AT, 15, 130);
  const icon = CTA_H - 20;
  const w = 10 + icon + 18 + ctaW[0] + 22 + 8 + 22 + ctaW[1] + 14 + 26 + 30;
  return (
    <>
      <Place x={0} y={g.fin.tagY}>
        <Words
          lines={[TAGLINE]}
          f={f}
          inAt={TAG_AT}
          size={g.fin.tagSize}
          family={DISPLAY}
          weight={700}
          ls={-0.015}
          stagger={3}
          align="center"
          shadow="0 6px 24px rgba(8,16,120,0.4)"
        />
      </Place>
      {ce > 0.01 && (
        <Place x={0} y={g.fin.ctaY + (1 - ce) * 24} o={cl(ce * 1.6)} s={0.88 + 0.12 * ce} blur={(1 - cl(ce)) * 8}>
          <Glow x={w / 2} y={CTA_H / 2} size={w * 1.2} color="rgba(255,255,255,0.7)" opacity={0.16 + 0.08 * Math.sin(f / 14)} blur={50} />
          <Glass w={w} h={CTA_H} r={CTA_H / 2} sweep={ease(f, 1134, 1180)} lift={0.15}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                padding: "0 0 0 10px",
                fontFamily: INTER,
                fontSize: CTA_FONT,
                whiteSpace: "nowrap",
              }}
            >
              <IconCircle size={icon}>
                <Ic I={CalendarCheck} size={icon * 0.46} />
              </IconCircle>
              <div style={{ marginLeft: 18, fontWeight: 700, color: "#fff" }}>{CTA.label}</div>
              <div style={{ margin: "0 22px", width: 8, height: 8, borderRadius: "50%", background: K.text3 }} />
              <div style={{ fontWeight: 600, color: K.text2 }}>{CTA.url}</div>
              <div style={{ marginLeft: 14, display: "flex", transform: `translateX(${wave(f, 48, 4)}px)` }}>
                <ArrowRight size={26} weight="bold" color="#fff" />
              </div>
            </div>
          </Glass>
        </Place>
      )}
    </>
  );
};
