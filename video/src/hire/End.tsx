import React from "react";
import { Img, staticFile } from "remotion";
import { C, COPY, T } from "./config";
import { At, cl, ease, EZ, INTER, lerp, rgba, Typed, useFmt, wave, World } from "./kit";

/*
 * Shot F (1008 → 1200): a blue wash blooms over the project page, the
 * tagline types itself word by word, hard cut to the end card.
 */

export const End: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H } = useFmt();
  const wash = ease(f, T.wash, T.wash + 20, EZ.soft);
  const clear = ease(f, T.wash + 22, T.tagline + 18, EZ.soft);
  const end = f >= T.endCard;
  const e = ease(f, T.endCard, T.endCard + 20, EZ.out);
  const cta = ease(f, T.cta, T.cta + 22, EZ.out);
  const sweep = ease(f, T.cta + 20, T.cta + 52, EZ.soft);
  // 9:16 sets the tagline on two lines, bigger, well inside the side margins.
  const size = v ? 118 : 78;
  const words = COPY.tagline;
  const line = v ? `${words[0]} ${words[1]} \n ${words[2]} ${words[3]}` : words.join(" ");
  // Never settles before the cut: the ease window runs past the end card.
  const push = 1 + 0.16 * ease(f, T.tagline - 10, T.endCard + 50, EZ.soft);
  const drift = ease(f, T.wash, T.endCard + 20, (t) => t);
  // End card: a push and a light that are still travelling on the last frame.
  const endPush = 1 + 0.07 * ease(f, T.endCard, T.endCard + 150, EZ.soft);
  const light = ease(f, T.endCard - 20, T.endCard + 130, (t) => t);
  const logoW = v ? 600 : 560;
  const logoH = (logoW * 545) / 1903;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* The wash: an overexposed bloom in the brand colour, then it clears to white. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: wash,
          background: `radial-gradient(120% 120% at 70% 85%, ${rgba("#5aa2ff", 1 - clear)} 0%, ${rgba("#a9ccff", 1 - clear * 0.9)} 45%, #ffffff 100%), #ffffff`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: clear,
          background: `linear-gradient(180deg, ${rgba(C.sky, 0.16)} 0%, rgba(255,255,255,0) 45%)`,
        }}
      />

      {/* A soft brand light drifts behind the tagline. */}
      {!end && (
        <div
          style={{
            position: "absolute",
            left: W * lerp(0.18, 0.62, drift) - W * 0.35,
            top: H * lerp(0.62, 0.3, drift) - H * 0.4,
            width: W * 0.7,
            height: H * 0.8,
            opacity: clear * 0.9,
            background: `radial-gradient(closest-side, ${rgba(C.sky, 0.16)}, ${rgba(C.sky, 0)})`,
          }}
        />
      )}

      {/* Tagline. */}
      {!end && f >= T.tagline - 4 && (
        <World x={0} y={0} z={push}>
          <At x={0} y={wave(f, 300, 2)}>
            <Typed
              text={line}
              lh={v ? 1.1 : 1.35}
              f={f}
              at={T.tagline}
              every={11}
              size={size}
              weight={500}
              ls={-0.04}
              color={C.ink}
              fresh={C.blue}
              hold={8}
              fadeFor={16}
              align="center"
            />
          </At>
        </World>
      )}

      {/* End card: brand gradient, white logo, call to action. */}
      {end && (
        <div style={{ position: "absolute", inset: 0 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(180deg, #1667ff 0%, ${C.blue} 30%, #0838c9 62%, ${C.navy} 100%)`,
            }}
          />
          {/* A slow light that keeps the card alive. */}
          <div
            style={{
              position: "absolute",
              left: W * lerp(0.24, 0.7, light) - W * 0.5,
              top: -H * 0.25,
              width: W,
              height: H * 0.9,
              background: "radial-gradient(closest-side, rgba(120,180,255,0.32), rgba(120,180,255,0))",
            }}
          />
          {/* The tagline hangs on for a beat across the cut, like the reference. */}
          <World x={0} y={0} z={push}>
            <At x={0} y={0} o={1 - ease(f, T.endCard, T.endCard + 8)}>
              <div
                style={{
                  fontFamily: INTER,
                  fontSize: size,
                  fontWeight: 500,
                  lineHeight: v ? 1.1 : 1.35,
                  letterSpacing: "-0.04em",
                  color: "rgba(255,255,255,0.5)",
                  whiteSpace: "nowrap",
                  textAlign: "center",
                }}
              >
                {v ? (
                  <>
                    {words[0]} {words[1]}
                    <br />
                    {words[2]} {words[3]}
                  </>
                ) : (
                  words.join(" ")
                )}
              </div>
            </At>
          </World>
          <World x={0} y={0} z={endPush}>
            <At x={0} y={v ? -50 : -40} s={lerp(1.06, 1, e)} o={cl(e * 1.5)} blur={(1 - e) * 10}>
              <div style={{ position: "relative", width: logoW, height: logoH }}>
                <Img src={staticFile("mtc-logo-white.png")} style={{ width: logoW, height: logoH, display: "block" }} />
                {sweep > 0 && sweep < 1 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      WebkitMaskImage: `url(${staticFile("mtc-logo-white.png")})`,
                      WebkitMaskSize: "100% 100%",
                      background: `linear-gradient(100deg, rgba(255,255,255,0) ${sweep * 140 - 40}%, rgba(180,215,255,0.95) ${sweep * 140 - 20}%, rgba(255,255,255,0) ${sweep * 140}%)`,
                    }}
                  />
                )}
              </div>
            </At>
            <At x={0} y={(v ? 120 : 112) + (1 - cta) * 18} o={cta}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  fontFamily: INTER,
                  fontSize: v ? 40 : 34,
                  fontWeight: 500,
                  letterSpacing: "-0.015em",
                  color: "#fff",
                  whiteSpace: "nowrap",
                }}
              >
                <span>{COPY.cta.label}</span>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.6)" }} />
                <span style={{ color: "rgba(255,255,255,0.78)" }}>{COPY.cta.url}</span>
              </div>
            </At>
          </World>
        </div>
      )}
    </div>
  );
};
