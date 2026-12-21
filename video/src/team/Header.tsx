import React from "react";
import { Img, staticFile } from "remotion";
import { Check, EnvelopeSimple, Warning } from "@phosphor-icons/react";
import { DISPLAY, EASE } from "../theme";
import { Glow } from "../launch/ui";
import { HEAD_END, HEADS } from "./config";
import type { Geo } from "./geo";
import { bump, cl, Dot, ease, Glass, Ic, IconCircle, lerp, out, Place, Seg, sp, wave, Words } from "./kit";

const ICONS = { mail: EnvelopeSimple, warn: Warning, check: Check } as const;
const M_RATIO = 690 / 436; // m-mark-white.png
const LOGO_RATIO = 1903 / 545; // mtc-logo-white.png

// Icon states: the headline icons, then the M again as the pill becomes the logo.
const ICON_STATES = [...HEADS.map((h) => ({ at: h.at, icon: h.icon as string })), { at: HEAD_END + 2, icon: "m" }];

/**
 * The headline pill, on screen from the first second to the logo. It is the
 * parent of the whole video: the headline rolls word by word, the icon swaps,
 * the pill springs to the new width, a connector drops to whatever is below,
 * and at the end it shrinks into the M, which opens up into the MTC logo.
 */
export const Header: React.FC<{ f: number; g: Geo; lineW: number[] }> = ({ f, g, lineW }) => {
  const P = g.pill;
  const LW = g.fin.logoW;
  const LH = LW / LOGO_RATIO;
  const textLeft = P.pad + P.circle + 30;

  // Width springs to each headline.
  const Ws = lineW.map((w) => textLeft + w + 62);
  let Wp = Ws[0];
  for (let i = 1; i < HEADS.length; i++) Wp += (Ws[i] - Ws[i - 1]) * sp(f, HEADS[i].at + 4, 17, 110);
  Wp = lerp(Wp, P.circle + P.pad * 2, sp(f, HEAD_END + 8, 17, 110));

  const a = sp(f, 8, 15, 120);
  const y = P.y + wave(f, 260, 3);
  const bodyO = cl(a * 1.4) * (1 - ease(f, HEAD_END + 16, HEAD_END + 36));
  const latest = [...HEADS].reverse().find((h) => f >= h.at) ?? HEADS[0];
  const sweep = ease(f, latest.at + 10, latest.at + 50);

  // Finale: the circle travels to the center and bursts open into the logo.
  const travel = ease(f, HEAD_END + 22, HEAD_END + 64, EASE.inOut);
  const burst = ease(f, HEAD_END + 56, HEAD_END + 80, EASE.out);
  const reveal = ease(f, HEAD_END + 70, HEAD_END + 102, EASE.inOut);
  const pulse = ICON_STATES.slice(1).reduce((acc, s) => acc + bump(f, s.at + 4, s.at + 26), 0);
  const cx = lerp(-Wp / 2 + P.pad + P.circle / 2, 0, travel);
  const cy = lerp(y, g.fin.logoY, travel);
  const cs = (0.55 + 0.45 * a) * lerp(1, 1.6, travel) * (1 + 0.07 * pulse);

  // Stem: from the pill down to the content below it.
  const pillBottom = y + P.h / 2;
  let stemTo = g.inbox.y - g.inbox.h / 2;
  stemTo = lerp(stemTo, g.busY, ease(f, 150, 196));
  stemTo = lerp(stemTo, g.card.y - g.card.h / 2, ease(f, 478, 514));
  const stem = ease(f, 26, 48, EASE.out) * (1 - ease(f, HEAD_END - 6, HEAD_END + 12, EASE.in));

  // The M: in the circle while it travels, then grows to the logo's M.
  const mGrow = ease(f, HEAD_END + 56, HEAD_END + 80, EASE.out);
  const mW = lerp(P.circle * 0.5 * cs, LH * 0.98 * M_RATIO, mGrow);
  const mX = cx - 0.3 * LW * reveal;
  const wordO = ease(f, HEAD_END + 70, HEAD_END + 80);
  const shine = ease(f, HEAD_END + 110, HEAD_END + 160);

  return (
    <>
      <Seg x1={0} y1={pillBottom} x2={0} y2={stemTo} p={stem} />
      {stem > 0.02 && <Dot x={0} y={lerp(pillBottom, stemTo, stem)} s={0.9 + 0.1 * a} />}

      {/* Pill body + headline. */}
      <Place x={0} y={y} o={bodyO} s={0.86 + 0.14 * a} blur={(1 - cl(a)) * 10}>
        <Glass w={Wp} h={P.h} r={P.h / 2} sweep={sweep}>
          {HEADS.map((h, i) => {
            const next = i + 1 < HEADS.length ? HEADS[i + 1].at : HEAD_END;
            if (f < h.at || f > next + 34) return null;
            return (
              <div key={i} style={{ position: "absolute", left: textLeft, top: P.h / 2 - P.font * 0.97 + P.font * 0.02 }}>
                <Words
                  lines={h.lines}
                  f={f}
                  inAt={h.at + (i === 0 ? 12 : 14)}
                  outAt={next}
                  size={P.font}
                  family={DISPLAY}
                  weight={800}
                  ls={-0.02}
                  lh={0.94}
                  shadow="0 6px 26px rgba(8,16,120,0.45)"
                />
              </div>
            );
          })}
        </Glass>
      </Place>

      {/* Icon circle. */}
      {burst > 0.05 && <Glow x={0} y={g.fin.logoY} size={P.circle * 5} color="rgba(255,255,255,0.9)" opacity={bump(f, HEAD_END + 54, HEAD_END + 96) * 0.55} blur={50} />}
      <Place x={cx} y={cy} o={cl(a * 1.4) * (1 - burst)} s={cs * (1 + burst * 0.9)}>
        <IconCircle size={P.circle} glow={travel * 0.6} />
      </Place>
      {ICON_STATES.map((s, i) => {
        const next = ICON_STATES[i + 1]?.at ?? 99999;
        if (f < s.at - 2 || f > next + 14) return null;
        const e = i === 0 ? sp(f, s.at + 4, 13, 150) : sp(f, s.at + 6, 12, 170);
        const x = out(f, next, 10);
        const o = cl(e * 1.5) * (1 - x) * cl(a * 1.4);
        const rot = 30 * (1 - e) - 40 * x;
        const k = (0.4 + 0.6 * e) * (1 - 0.5 * x);
        if (s.icon === "m") {
          const last = i === ICON_STATES.length - 1;
          const mo = last ? o * (1 - ease(f, HEAD_END + 74, HEAD_END + 82)) : o;
          return (
            <Place key={i} x={last ? mX : cx} y={cy} o={mo} s={last ? 1 : k * cs} rot={last ? 0 : rot}>
              <Img
                src={staticFile("m-mark-white.png")}
                style={{ width: last ? mW : P.circle * 0.5, display: "block", filter: "drop-shadow(0 4px 12px rgba(6,14,110,0.3))" }}
              />
            </Place>
          );
        }
        const I = ICONS[s.icon as keyof typeof ICONS];
        return (
          <Place key={i} x={cx} y={cy} o={o} s={k * cs} rot={rot}>
            <Ic I={I} size={P.circle * 0.44} />
          </Place>
        );
      })}

      {/* The MTC logo: the M stays put while "TC" slides out beside it. */}
      {wordO > 0 && (
        <Place x={0.3 * LW * (1 - reveal)} y={g.fin.logoY} o={wordO}>
          <div style={{ position: "relative", width: LW, height: LH, clipPath: `inset(-20% ${(1 - reveal) * 57}% -20% -20%)` }}>
            <Img src={staticFile("mtc-logo-white.png")} style={{ width: LW, height: LH, display: "block", filter: "drop-shadow(0 10px 30px rgba(6,14,110,0.35))" }} />
            {shine > 0 && shine < 1 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  WebkitMaskImage: `url(${staticFile("mtc-logo-white.png")})`,
                  WebkitMaskSize: "100% 100%",
                  background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 140 - 30}%, rgba(170,200,255,0.95) ${shine * 140 - 15}%, rgba(255,255,255,0) ${shine * 140}%)`,
                }}
              />
            )}
          </div>
        </Place>
      )}
    </>
  );
};
