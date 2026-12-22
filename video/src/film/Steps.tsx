import React from "react";
import { AbsoluteFill } from "remotion";
import { Blob, GlowField, PASTEL as C, Sparkle } from "../design/glow";
import { EmojiName, EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CallCard, PlanCard, SPARK, STEPS, Tag, WorkTile } from "../design/story/ui";
import { K, TYPE } from "../design/tokens";
import { cursor } from "../hire/kit";
import { CAM, cl, click, dolly, ease, EZ, iris, lerp, Letters, Look, Pointer, Pop, Put, Smear, sp, speed, wave } from "./kit";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** Which step the camera is on: two whip pans, fastest right on the cut. */
const pan = (f: number) => ease(f, T.define - 17, T.define + 23, CAM) + ease(f, T.create - 17, T.create + 23, CAM);

/** The white scene opens out of the blue button. */
export const STEPS_IN = 588;
const TICK = 740; // the hand ticks the last line of the plan
const PICK = 843; // the hand picks the post
/** From here the frame is all flower; the phone takes over inside it. */
export const MATCH = 868;

const GLOW = [C.peach, C.mint, C.pink];
const SPARKS = [SPARK.amber, SPARK.green, SPARK.pink];
const EMOJI: EmojiName[] = ["light-bulb", "bullseye", "artist-palette"];

/**
 * The macro view of the brand's flower shared by the post on its tile and the
 * post on the phone: photo width on screen, and the photo point at its centre.
 */
export const macro = (v: boolean) => (v ? { w: 4400, u: 0.691, v: 0.45 } : { w: 4700, u: 0.691, v: 0.36 });

const vis = (v: boolean) => (v ? { x: 540, y: 968, s: 0.95 } : { x: 1345, y: 606, s: 1.08 });

/**
 * The camera of the third step: a slow push, then all the way into the flower on
 * the post. `spot` is where the flower sits in the frame and how close to the
 * full macro it is, so the phone can pick the move up without a jump.
 */
export const dive = (f: number, v: boolean, W: number, H: number) => {
  const t = vis(v);
  // The post's photo on its tile, in frame pixels (see MiniPost and WorkTile).
  const pw = 290 * 0.94 * t.s;
  const m = macro(v);
  const flower = {
    x: t.x + (-(310 + 10) + 14 + (12 - 127) * 0.94) * t.s + m.u * pw,
    y: t.y + (10 + 14 + (12 - 7) * 0.94) * t.s + m.v * pw * (941 / 1672),
    z: m.w / pw,
  };
  const go = ease(f, PICK + 2, MATCH + 4, CAM);
  const cam = dolly({ x: W / 2, y: H / 2, z: 1 + 0.025 * ease(f, T.create + 20, PICK, EZ.inOut) }, flower, go);
  return { go, cam, spot: { x: W / 2 + (flower.x - cam.x) * cam.z, y: H / 2 + (flower.y - cam.y) * cam.z, k: cam.z / flower.z } };
};

export const Steps: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const at = vis(v);
  const c0 = { x: cx, y: v ? 758 : H / 2 };
  const p = pan(f);
  const vx = speed(pan, f) * W;

  const { cam, go } = dive(f, v, W, H);
  const near = cam.z > 1.6;
  const shed = 1 - ease(cam.z, 1.1, 1.55, (t) => t); // everything but the post lets go as the camera dives

  const R = Math.hypot(W, H) * 0.56;
  const open = ease(f, STEPS_IN, STEPS_IN + 30, CAM);
  const page = (i: number, k = 1) => (i - p) * W * k;
  const seen = (i: number) => Math.abs(i - p) < 0.98;

  const hand = (() => {
    const s = v ? 1.3 : 1.45;
    if (f < T.create) {
      const pt = v ? { x: 268, y: 1140 } : { x: 1060, y: 818 };
      const h = cursor(f, [
        { f: 706, x: pt.x + 330, y: pt.y + (v ? 700 : 460) },
        { f: TICK - 5, x: pt.x, y: pt.y },
        { f: TICK + 40, x: pt.x + 6, y: pt.y + 8 },
      ]);
      return { x: h.x + page(1), y: h.y, s: s * lerp(1, 0.88, (1 - click(f, TICK)) / 0.08), o: f >= 706 ? 1 - ease(f, TICK + 16, TICK + 24) : 0 };
    }
    const pt = v ? { x: 400, y: 1110 } : { x: 1190, y: 770 };
    const h = cursor(f, [
      { f: 812, x: pt.x + 300, y: pt.y + (v ? 760 : 460) },
      { f: PICK - 5, x: pt.x, y: pt.y },
      { f: PICK + 40, x: pt.x, y: pt.y },
    ]);
    return { x: h.x + page(2), y: h.y, s: s * lerp(1, 0.88, (1 - click(f, PICK)) / 0.08), o: f >= 812 ? 1 - ease(f, PICK + 6, PICK + 13) : 0 };
  })();

  const starts = [T.discover + 4, T.define - 4, T.create - 4];
  const line = (i: number, size: number) => (
    <div
      style={{
        fontSize: size,
        fontWeight: 500,
        color: K.muted,
        letterSpacing: "-0.02em",
        opacity: ease(f, starts[i] + 14, starts[i] + 26, EZ.out),
        transform: `translateY(${(1 - sp(f, starts[i] + 14, 14, 140, 0.8)) * 24}px)`,
        willChange: "transform",
      }}
    >
      {STEPS[i].line}
    </div>
  );
  const tag = (i: number, size: number) => {
    const q = f < starts[i] ? 0 : sp(f, starts[i], 10, 180, 0.8);
    return (
      <div style={{ display: "inline-block", opacity: ease(f, starts[i], starts[i] + 5, EZ.out), transform: `scale(${lerp(0.3, 1, q)}) rotate(${(1 - q) * -22}deg)`, transformOrigin: v ? "50% 50%" : "20% 60%" }}>
        <Tag tone={STEPS[i].tone} size={size} rot={-3} shine={lerp(60, 0, ease(f, starts[i], starts[i] + 40, EZ.out))}>
          Step {STEPS[i].n}
        </Tag>
      </div>
    );
  };
  const title = (i: number) => <Letters f={f} at={starts[i] + 3} text={STEPS[i].title} fresh={["#f59a00", "#12b886", "#ff5b47"][i]} color={K.ink} />;

  const visual = (i: number) => {
    if (i === 0)
      return (
        <Pop f={f} at={T.discover + 6} x={at.x} y={at.y} s={v ? 0.94 : 1.08} from={0.55} dy={90} spin={5} damping={11.5} drift={4}>
          <CallCard age={f - T.discover - 10} />
        </Pop>
      );
    if (i === 1)
      return (
        <Pop f={f} at={T.define - 12} x={at.x} y={at.y} s={v ? 0.94 : 1.08} from={0.72} spin={-5} damping={10.5} drift={4}>
          <PlanCard age={f - T.define + 4} lastAt={TICK - T.define + 4} />
        </Pop>
      );
    const ready = T.create + 54;
    return [0, 1, 2, 3].map((k) => {
      const t0 = T.create - 6 + k * 7;
      if (f < t0) return null;
      const post = k === 2;
      const q = sp(f, t0, 10, 170, 0.8);
      const calm = post ? 1 - ease(f, PICK - 20, PICK + 4) : 1;
      const rest = [-2, 1.5, 1.5, -1.5][k] * (post ? 1 - ease(f, PICK, PICK + 10) : 1);
      const pressed = post ? lerp(click(f, PICK, 0.06), 1, go) : 1;
      return (
        <Put
          key={k}
          x={at.x + (k % 2 ? 165 : -165) * at.s}
          y={at.y + (k < 2 ? -135.6 : 135.6) * at.s + (1 - q) * 70 + (near ? 0 : wave(f, 220, 2.5, k * 0.27) * calm)}
          rot={rest + (1 - q) * (k % 2 ? 14 : -14)}
          s={at.s * lerp(0.4, 1, q) * pressed}
          q={near ? null : 2}
          style={{ opacity: ease(f, t0, t0 + 6, EZ.out) }}
        >
          <WorkTile
            i={k}
            w={310}
            state={k === 3 ? "making" : "done"}
            p={k === 3 ? ease(f, T.create + 22, ready, EZ.inOut) : undefined}
            readyAge={k === 3 ? f - ready : f - t0 - 14}
            flat={near}
          />
        </Put>
      );
    });
  };

  const blobs: Blob[] = [];
  [0, 1, 2].forEach((i) => {
    const o = cl(1 - Math.abs(i - p)) * 0.5;
    if (o > 0.01) blobs.push({ x: (v ? 540 : 1345) + page(i, 0.45) + wave(f, 300, 24), y: (v ? 980 : 610) + wave(f, 380, 18), r: v ? 800 : 840, c: GLOW[i], o });
  });
  blobs.push({ x: (v ? 980 : 180) + wave(f, 420, 20), y: v ? 260 : 980, r: v ? 560 : 680, c: C.lavender, o: 0.38 });

  return (
    <AbsoluteFill>
      {open < 1 && <AbsoluteFill style={{ background: "#9fb9ff", clipPath: iris(R * 1.14 * ease(f, STEPS_IN - 4, STEPS_IN + 25, CAM), c0.x, c0.y) }} />}
      <AbsoluteFill style={{ background: "#ffffff", clipPath: open < 1 ? iris(R * open, c0.x, c0.y) : undefined }}>
        {!near && (
          <AbsoluteFill style={{ opacity: shed }}>
            <GlowField blobs={blobs} />
          </AbsoluteFill>
        )}
        <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
          <Smear bx={vx * 0.28}>
            {[0, 1, 2].filter(seen).map((i) => (
              <React.Fragment key={i}>
                {!near && (
                  <AbsoluteFill style={{ transform: `translateX(${page(i, 0.92)}px)`, opacity: shed }}>
                    {v ? (
                      <Put x={cx} y={520}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                          {tag(i, 26)}
                          <div style={{ ...TYPE.hero, fontSize: 136, marginTop: 22, whiteSpace: "nowrap" }}>{title(i)}</div>
                          <div style={{ marginTop: 18 }}>{line(i, 34)}</div>
                        </div>
                      </Put>
                    ) : (
                      <Put x={150} y={H / 2 + 45} ax={0}>
                        <div>{tag(i, 28)}</div>
                        <div style={{ ...TYPE.hero, fontSize: 150, marginTop: 30, whiteSpace: "nowrap" }}>{title(i)}</div>
                        <div style={{ marginTop: 26, width: 660 }}>{line(i, 36)}</div>
                      </Put>
                    )}
                  </AbsoluteFill>
                )}
                <AbsoluteFill style={{ transform: `translateX(${page(i, 1.08)}px)` }}>
                  {visual(i)}
                  {!near && (
                    <AbsoluteFill style={{ opacity: shed }}>
                      <Pop
                        f={f}
                        at={[T.discover + 34, T.define + 18, T.create + 26][i]}
                        x={v ? (i === 2 ? 930 : 918) : 1728}
                        y={v ? (i === 2 ? 734 : 838) : [318, 310, 300][i]}
                        rot={[12, -8, 10][i]}
                        spin={[-60, 90, -60][i]}
                        damping={9}
                        drift={6}
                      >
                        <EmojiSticker name={EMOJI[i]} size={v ? 104 : 118} edge={4} />
                      </Pop>
                      {[
                        { x: v ? 118 : 1815, y: v ? 770 : 470, s: 38, d: 26, c: SPARKS[i] },
                        { x: v ? 990 : 1000, y: v ? 1296 : 306, s: v ? 46 : 30, d: 32, c: SPARK.violet },
                      ].map((k, n) => {
                        const at = [T.discover, T.define - 4, T.create - 4][i] + k.d;
                        const q = f < at ? 0 : sp(f, at, 9, 170, 0.8);
                        return q > 0 ? <Sparkle key={n} x={k.x} y={k.y} size={k.s * q * (1 + wave(f, 70, 0.12, n * 0.4))} color={k.c} rot={(1 - q) * 90 + wave(f, 160, 10)} /> : null;
                      })}
                    </AbsoluteFill>
                  )}
                </AbsoluteFill>
              </React.Fragment>
            ))}
          </Smear>
          <Pointer x={hand.x} y={hand.y} s={hand.s} o={hand.o} />
        </Look>
        {/* The progress pill stays put while the steps fly past. */}
        <Look x={cam.x} y={cam.y} z={Math.min(cam.z, 3)} ax={W / 2} ay={H / 2} o={1 - ease(cam.z, 1.1, 1.9, (t) => t)}>
          <Pop f={f} at={T.discover + 2} x={cx} y={v ? 322 : 104} from={0.5} dy={-70} damping={12} drift={0}>
            <FilmTracker p={p} compact={v} />
          </Pop>
        </Look>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
