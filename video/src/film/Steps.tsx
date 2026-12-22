import React from "react";
import { AbsoluteFill } from "remotion";
import { Blob, GlowField, PASTEL as C } from "../design/glow";
import { useLay } from "../design/story/lay";
import { CallCard, MINI, PlanCard, STEPS, WorkTile } from "../design/story/ui";
import { K, TYPE } from "../design/tokens";
import { cl, click, dolly, ease, EZ, GLIDE, HALFWAY, lerp, Look, Pointer, Put, sp, speed, spline, swiped, swiper, wave, zoom } from "./kit";
import { Phone } from "./Phone";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** When the hand takes hold of each page, and when it opens the post. */
const GRAB = [T.define - HALFWAY, T.create - HALFWAY];
const B = { tap: T.phone - 46, go: T.phone - 38, full: T.phone + 38 };
export const STEPS_OUT = B.full;

/** Which step is in front: 0, 1, 2, pulled along by the hand. */
const pan = (f: number) => swiped(f, GRAB[0]) + swiped(f, GRAB[1]);

const GLOW = [C.peach, C.mint, C.pink];

/**
 * Three pages side by side, one thing on each. The hand pulls the next one in,
 * and on the last it taps the post: the camera goes into its picture.
 */
export const Steps: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const at = v ? { x: 540, y: 962, s: 0.95 } : { x: 1345, y: 596, s: 1.08 };
  const p = pan(f);
  const v1 = speed(pan, f); // pages a frame

  // The post's tile: where its picture sits, and the view from which it fills the frame.
  const tw = 310;
  const inner = (tw - 28) / MINI.w;
  const tile = { x: at.x - 165 * at.s, y: at.y + 135.6 * at.s };
  const pic = { x: tile.x, y: tile.y - 27 * at.s, w: MINI.w * inner * at.s };
  const go = ease(f, B.go, B.full, GLIDE);
  const cam = dolly({ x: W / 2, y: H / 2, z: 1 }, { x: pic.x, y: pic.y, z: W / pic.w }, go);
  const open = zoom(MINI.h, (MINI.w * H) / W, go);
  const k = Math.max(MINI.w / W, open / H);
  const seat = lerp(v ? 905 : H / 2, H / 2, go);
  const near = cam.z > 1.6;

  // The hand: twice across, then one tap.
  const s = v ? 1.3 : 1.45;
  const grip = v ? { x: 792, y: 1090 } : { x: 1560, y: 716 };
  const from = v ? { x: 250, y: 900 } : { x: 300, y: 470 };
  const spot = { x: pic.x + 40 * at.s, y: pic.y + 26 * at.s };
  const press = click(f, B.tap);
  const hand = (() => {
    const i = f < GRAB[0] + 60 ? 0 : f < GRAB[1] + 60 ? 1 : 2;
    if (i < 2) {
      const h = swiper(f, GRAB[i], W, from);
      return { x: grip.x + h.x, y: grip.y + h.y, s: s * h.s, o: h.o, down: h.down };
    }
    const key = (a: number, b: number): [number, number][] => [
      [B.tap - 56, a],
      [B.tap - 6, b],
      [B.full, b],
    ];
    return { x: spline(f, key(spot.x + from.x + 90, spot.x)), y: spline(f, key(spot.y + from.y, spot.y)), s: s * lerp(1, 0.88, (1 - press) / 0.08), o: f < B.tap - 56 ? 0 : 1 - ease(f, B.go + 2, B.go + 14), down: 0 };
  })();
  const held = 1 - 0.018 * hand.down;

  const page = (i: number, d = 1) => (i - p) * W * d;
  const visual = (i: number) => {
    if (i === 0) return <CallCard age={f - T.discover + 90} notes={[116, 132, 148]} />;
    if (i === 1) return <PlanCard age={f - T.define + 120} ticks={[156, 174, 192, 210]} />;
    return null;
  };

  const work = [0, 1, 2, 3].map((n) => {
    const post = n === 2;
    const t0 = T.create + 34 + n * 13;
    // Each tile trails the page a little more than the one before.
    const trail = v1 * W * (0.9 + n * 1.5);
    const done = t0 + 26;
    return (
      <Put
        key={n}
        x={at.x + (n % 2 ? 165 : -165) * at.s + trail}
        y={at.y + (n < 2 ? -135.6 : 135.6) * at.s + (near ? 0 : wave(f, 260, 2.2, n * 0.27) * (post ? 1 - ease(f, B.tap - 40, B.go) : 1))}
        rot={v1 * 40}
        s={at.s * held * (post ? lerp(press, 1, go) : 1)}
        q={near ? null : 2}
        style={{ zIndex: post ? 2 : 1 }}
      >
        <WorkTile
          i={n}
          w={tw}
          state="making"
          p={ease(f, t0 - 30, done, EZ.inOut)}
          readyAge={f - done}
          pictureH={open}
          picture={
            post ? (
              <div style={{ position: "absolute", inset: 0, borderRadius: MINI.r * (1 - ease(go, 0.5, 1, (t) => t)), overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${MINI.w / 2 - (W / 2) * k}px, ${open / 2 - seat * k}px) scale(${k})` }}>
                  <Phone f={f} />
                </div>
              </div>
            ) : undefined
          }
        />
      </Put>
    );
  });

  const blobs: Blob[] = [0, 1, 2]
    .map((i) => ({ x: at.x + page(i, 0.45) + wave(f, 300, 24), y: at.y + 10 + wave(f, 380, 18), r: v ? 800 : 840, c: GLOW[i], o: cl(1 - Math.abs(i - p)) * 0.5 }))
    .filter((b) => b.o > 0.01);
  blobs.push({ x: (v ? 980 : 180) + wave(f, 420, 20), y: v ? 260 : 980, r: v ? 560 : 680, c: C.lavender, o: 0.34 });

  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      {/* The colour comes once the page has filled the frame. */}
      <AbsoluteFill style={{ opacity: ease(f, T.discover + 8, T.discover + 44) }}>
        <GlowField blobs={blobs} />
      </AbsoluteFill>
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
        {[0, 1, 2]
          .filter((i) => Math.abs(i - p) < 0.995)
          .map((i) => (
            <React.Fragment key={i}>
              <AbsoluteFill style={{ transform: `translateX(${page(i)}px)` }}>
                <Put x={v ? cx : 150} y={v ? 500 : H / 2 + 26} ax={v ? 0.5 : 0} q={near ? null : 2}>
                  <div style={{ textAlign: v ? "center" : "left" }}>
                    <div style={{ ...TYPE.hero, fontSize: v ? 142 : 156, whiteSpace: "nowrap" }}>{STEPS[i].title}</div>
                    <div style={{ marginTop: v ? 24 : 30, fontSize: v ? 38 : 40, fontWeight: 500, color: K.muted, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{STEPS[i].line}</div>
                  </div>
                </Put>
              </AbsoluteFill>
              <AbsoluteFill style={{ transform: `translateX(${page(i)}px)` }}>
                {i < 2 ? (
                  <Put x={at.x + v1 * W * 1.2} y={at.y + wave(f, 280, 3, i * 0.3)} rot={v1 * 52} s={(v ? 0.94 : 1.08) * held}>
                    {visual(i)}
                  </Put>
                ) : (
                  work
                )}
              </AbsoluteFill>
            </React.Fragment>
          ))}
        {/* Where we are, always in the same place. */}
        <Put x={cx} y={v ? 322 : 104} q={near ? null : 2}>
          <FilmTracker p={p} compact={v} />
        </Put>
        <Pointer x={hand.x} y={hand.y} s={hand.s} o={hand.o} hold={hand.down} />
      </Look>
    </AbsoluteFill>
  );
};
