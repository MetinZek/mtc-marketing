import React from "react";
import { AbsoluteFill } from "remotion";
import { Blob, GlowField, PASTEL as C } from "../design/glow";
import { EmojiName, EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CallCard, PlanCard, STEPS, WorkTile } from "../design/story/ui";
import { K, TYPE } from "../design/tokens";
import { bend, cl, click, ease, EZ, flick, HAND, land, lerp, Letters, Look, Point, Pointer, Pop, Put, ramp, rig, Rig, seen, sp, speed, View, wave } from "./kit";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** Frames of the beats; the camera's are the peaks of its moves. */
const B = {
  // The notes are there before the camera goes in on the one who speaks; from then on only the voice moves.
  notes: [T.discover + 22, T.discover + 28, T.discover + 34],
  call: T.discover + 60,
  talk: T.discover + 53,
  come: T.discover + 126,
  // The plan ticks itself off, quickly; the hand does the last line.
  ticks: [T.define + 12, T.define + 19, T.define + 26, T.define + 74],
  plan: T.define + 42,
  ready: T.create + 26,
  work: T.create + 42,
  tap: T.phone - 44,
  dive: T.phone - 20,
};
const TICK = B.ticks[3];
const GO_IN = 62;
const DIVE = 62;
/** From here the frame is all flower; the phone takes over inside it. */
export const MATCH = T.phone + 2;

/** The hand takes hold of the page as it starts to go, pulls, and lets go at full speed. */
const GRAB = [T.define - 14, T.create - 14];
const HOLD = 11;

/** Which step is in front: 0, 1, 2. */
const pan = (f: number) => flick(f, T.define) + flick(f, T.create);
/** Where a page is, `d` pages from the one in front, in frame widths. What leaves goes quicker than what comes. */
const slot = (d: number) => (d < 0 ? 1.35 * d : d) * 1.07;

const GLOW = [C.peach, C.mint, C.pink];
const EMOJI: EmojiName[] = ["light-bulb", "bullseye", "artist-palette"];

/** Where the card of each page sits. */
const vis = (v: boolean) => (v ? { x: 540, y: 1068, s: 1.28 } : { x: 1402, y: 596, s: 1.2 });

/**
 * The macro view of the brand's flower, shared by the post on its tile and the post
 * on the phone: photo width on screen, and the photo point at its centre.
 */
export const macro = (v: boolean) => (v ? { w: 4400, u: 0.691, v: 0.45 } : { w: 4700, u: 0.691, v: 0.36 });

/**
 * The camera: a look at the whole page, a rush to what matters on it, a hold, and out
 * again with the swipe; at the end all the way into the flower on the post. `spot` is where that
 * flower is in the frame and how close to the full macro, so the phone can pick the
 * move up without a jump.
 */
export const view = (f: number, v: boolean, W: number, H: number) => {
  const t = vis(v);
  // The post's photo on its tile (see MiniPost and WorkTile).
  const pw = 290 * 0.94 * t.s;
  const m = macro(v);
  const flower: View = {
    x: t.x + (-(310 + 10) + 14 + (12 - 127) * 0.94) * t.s + m.u * pw,
    y: t.y + (10 + 14 + (12 - 7) * 0.94) * t.s + m.v * pw * (941 / 1672),
    z: m.w / pw,
  };
  const wide: View = { x: W / 2, y: H / 2, z: v ? 0.985 : 1 };
  // First the one who speaks, up close; then a list and a set of four, whole.
  const close: View[] = v
    ? [
        { x: 668, y: 1010, z: 1.66 },
        { x: 540, y: 890, z: 1.2 },
        { x: 540, y: 890, z: 1.2 },
      ]
    : [
        { x: 1522, y: 540, z: 2 },
        { x: 1396, y: 556, z: 1.46 },
        { x: 1396, y: 556, z: 1.46 },
      ];
  const go = ramp(f, B.dive, DIVE);
  const base = rig(f, wide, [
    { at: B.call, d: GO_IN, ...close[0] },
    { at: T.define, by: flick, ...wide },
    { at: B.plan, d: GO_IN, ...close[1] },
    { at: T.create, by: flick, ...wide },
    { at: B.work, d: GO_IN, ...close[2] },
    { at: B.dive, d: DIVE, ...flower },
  ]);
  // While it waits it keeps leaning in, until the next move takes over.
  const lead = (from: number, to: number, next: number) => 1 + 0.045 * ease(f, from, to, EZ.inOut) * (1 - next);
  const push =
    lead(T.discover - 20, B.call, ramp(f, B.call, GO_IN)) *
    lead(B.call, T.define, flick(f, T.define)) *
    lead(T.define, B.plan, ramp(f, B.plan, GO_IN)) *
    lead(B.plan, T.create, flick(f, T.create)) *
    lead(T.create, B.work, ramp(f, B.work, GO_IN)) *
    lead(B.work, B.dive, ramp(f, B.dive, DIVE));
  const cam: Rig = { ...base, z: base.z * push };
  return { go, cam, spot: { ...seen(flower, cam, W, H), k: cam.z / flower.z } };
};

/**
 * Three steps, one thing on each, and one hand that goes through all of them: it
 * pulls the next page in, ticks the last line of the plan, pulls again, and taps
 * the post. The camera follows it into the picture.
 */
export const Steps: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const at = vis(v);
  const p = pan(f);
  const v1 = speed(pan, f); // pages a frame
  const { cam, go } = view(f, v, W, H);
  const deep = cam.z > 2.4;
  const shed = 1 - ease(go, 0.05, 0.3, (t) => t); // everything but the post lets go as the camera dives

  /** A point of page `i`, seen in the frame at time `t`. */
  const onPage = (t: number, i: number, q: Point): Point => seen({ x: q.x + slot(i - pan(t)) * W, y: q.y }, view(t, v, W, H).cam, W, H);
  /** The other way round: what the finger touches on a page at rest. */
  const under = (q: Point, c: View): Point => ({ x: c.x + (q.x - W / 2) / c.z, y: c.y + (q.y - H / 2) / c.z });

  // The hand, the one thing that goes on arcs. It holds on to the page it pulls, lets go, and swings round to the next thing to do.
  const grip: Point[] = v
    ? [
        { x: 850, y: 1476 },
        { x: 800, y: 1330 },
      ]
    : [
        { x: 1430, y: 836 },
        { x: 1290, y: 838 },
      ];
  const swipe = (n: number, t: number): Point => {
    if (t <= GRAB[n]) return grip[n];
    const held = under(grip[n], view(GRAB[n], v, W, H).cam);
    const off = GRAB[n] + HOLD;
    if (t <= off) return onPage(t, n, held);
    const a = onPage(off, n, held);
    const b = onPage(off - 0.5, n, held);
    const k = 2 * 4 * (1 - Math.exp((off - t) / 4));
    return { x: a.x + (a.x - b.x) * k, y: a.y + (a.y - b.y) * k - 26 * ease(t, off, off + 18, EZ.out) };
  };
  const aside: Point = v ? { x: 330, y: 1690 } : { x: 900, y: 960 };
  const rest: Point = v ? { x: 800, y: 1640 } : { x: 1130, y: 966 };
  const line = (t: number) => onPage(t, 1, { x: at.x - 260 * at.s, y: at.y + 200 * at.s });
  const post = (t: number) => onPage(t, 2, { x: at.x - 138 * at.s, y: at.y + 152 * at.s });
  const reach = (t: number, a: number, b: number) => ease(t, a, b, HAND);
  const hand = (t: number): Point => {
    if (t < GRAB[0]) return bend(v ? { x: W + 60, y: 1660 } : { x: W + 80, y: 960 }, grip[0], reach(t, B.come, GRAB[0] - 2), 0.24);
    // Out of the way while the plan ticks itself off, and up for its last line.
    if (t < TICK + 8) return bend(bend(swipe(0, t), aside, reach(t, GRAB[0] + HOLD + 2, TICK - 38), -0.3), line(t), reach(t, TICK - 40, TICK - 3), 0.34);
    if (t < GRAB[1]) return bend(line(t), grip[1], reach(t, TICK + 8, GRAB[1] - 4), v ? 0.26 : -0.2);
    // Out of the way while the work comes in, and back for the post.
    const waits = bend(swipe(1, t), rest, reach(t, GRAB[1] + HOLD + 2, B.tap - 40), -0.4);
    return bend(waits, post(t), reach(t, B.tap - 42, B.tap - 2), v ? 0.3 : 0.24);
  };
  const h = hand(f);
  const drag = (hand(f + 1).x - hand(f - 1).x) / 2;
  const down = Math.max(...GRAB.map((g) => ease(f, g - 6, g) * (1 - ease(f, g + HOLD - 1, g + HOLD + 7))));
  const pressed = Math.min(click(f, TICK), click(f, B.tap));

  const starts = [T.discover - 6, T.define - 4, T.create - 4];
  const ink = ["#f59a00", "#12b886", "#ff5b47"];
  // How far the camera has gone in on what a page shows. Beside it the words leave quicker, as something nearer would.
  const inn = [ramp(f, B.call, GO_IN), ramp(f, B.plan, GO_IN) - flick(f, T.create), ramp(f, B.work, GO_IN)];
  const words = (i: number) => (
    <Put x={v ? cx : 140 - 170 * inn[i]} y={v ? 530 : H / 2 + 26} ax={v ? 0.5 : 0} q={deep ? null : 2} style={{ opacity: i ? 1 : 1 - ease(inn[0], 0.06, 0.5, (t) => t) }}>
      <div style={{ textAlign: v ? "center" : "left" }}>
        <div style={{ ...TYPE.hero, fontSize: v ? 150 : 156, whiteSpace: "nowrap" }}>
          <Letters f={f} at={starts[i]} text={STEPS[i].title} fresh={ink[i]} color={K.ink} />
        </div>
        <div
          style={{
            marginTop: v ? 24 : 30,
            fontSize: v ? 42 : 40,
            fontWeight: 500,
            color: K.muted,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            opacity: ease(f, starts[i] + 13, starts[i] + 23, EZ.out),
            transform: `translateY(${((1 - sp(f, starts[i] + 13, 14, 140, 0.8)) * 30).toFixed(3)}px)`,
            willChange: "transform",
          }}
        >
          {STEPS[i].line}
        </div>
      </div>
    </Put>
  );

  /** What is on each page. The first card rises with its page; the others come in sideways with theirs, a little behind it. */
  const visual = (i: number) => {
    if (i < 2)
      return (
        <Put x={at.x + v1 * W * 0.3} y={at.y + (i ? 0 : 170 * (1 - land(f, T.discover - 4, 56)))} s={at.s * (1 - 0.02 * down)}>
          {i === 0 ? (
            <CallCard age={f - T.discover + 10} talk={B.talk - T.discover + 10} focus={ramp(f, B.call - 2, 54)} hush={ease(f, B.call - 8, B.call + 22) * (1 - flick(f, T.define))} notes={B.notes.map((n) => n - T.discover + 10)} />
          ) : (
            <PlanCard age={f - T.define + 12} ticks={B.ticks.map((n) => n - T.define + 12)} />
          )}
        </Put>
      );
    return [0, 1, 2, 3].map((n) => {
      const main = n === 2;
      const ready = B.ready + n * 7;
      return (
        <Put
          key={n}
          x={at.x + (n % 2 ? 165 : -165) * at.s + v1 * W * (0.2 + n * 0.32)}
          y={at.y + (n < 2 ? -135.6 : 135.6) * at.s}
          s={at.s * (1 - 0.02 * down) * (main ? lerp(click(f, B.tap, 0.07), 1, go) : 1)}
          q={deep ? null : 2}
          style={{ opacity: main ? 1 : shed, zIndex: main ? 2 : 1 }}
        >
          <WorkTile i={n} w={310} state="making" p={ease(f, T.create - 12, ready, EZ.inOut)} readyAge={f - ready} flat={deep} />
        </Put>
      );
    });
  };

  const corner = v ? [{ x: 930, y: 728 }, { x: 902, y: 712 }, { x: 902, y: 730 }] : [{ x: 1804, y: 372 }, { x: 1786, y: 304 }, { x: 1796, y: 292 }];
  const emoji = [T.discover + 18, TICK + 13, B.ready + 28];

  const page = (d: number) => `translateX(${(slot(d) * W).toFixed(3)}px)`;
  const blobs: Blob[] = [0, 1, 2]
    .map((i) => ({ x: at.x + (i - p) * W * 0.45 + wave(f, 300, 24), y: at.y + 10 + wave(f, 380, 18), r: v ? 800 : 840, c: GLOW[i], o: cl(1 - Math.abs(i - p)) * 0.5 }))
    .filter((b) => b.o > 0.01);
  blobs.push({ x: (v ? 980 : 180) + wave(f, 420, 20), y: v ? 260 : 980, r: v ? 560 : 680, c: C.lavender, o: 0.34 });

  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      {/* The colour comes once the page has filled the frame. */}
      {shed > 0 && (
        <AbsoluteFill style={{ opacity: ease(f, T.discover + 4, T.discover + 34) * shed }}>
          <GlowField blobs={blobs} />
        </AbsoluteFill>
      )}
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
        {[0, 1, 2]
          .filter((i) => Math.abs(i - p) < 0.995)
          .map((i) => (
            <React.Fragment key={i}>
              {shed > 0 && <AbsoluteFill style={{ transform: page(i - p), opacity: shed }}>{words(i)}</AbsoluteFill>}
              <AbsoluteFill style={{ transform: page(i - p) }}>
                {visual(i)}
                {shed > 0 && f >= emoji[i] && (
                  <AbsoluteFill style={{ opacity: shed, zIndex: 3 }}>
                    <Pop f={f} at={emoji[i]} x={corner[i].x} y={corner[i].y} rot={[12, -8, 10][i]} damping={10.5}>
                      <EmojiSticker name={EMOJI[i]} size={v ? 118 : 116} edge={4} />
                    </Pop>
                  </AbsoluteFill>
                )}
              </AbsoluteFill>
            </React.Fragment>
          ))}
      </Look>
      {/* Where we are, always in the same place. It clears the way before the camera dives. */}
      {f < B.dive && (
        <AbsoluteFill style={{ transform: `translateY(${(-(v ? 440 : 220) * ease(f, B.tap - 16, B.tap + 4, EZ.in)).toFixed(3)}px)` }}>
          <Pop f={f} at={T.discover - 4} x={cx} y={v ? 322 : 92} from={0.8} dy={-60} damping={14}>
            <FilmTracker p={p} compact={v} />
          </Pop>
        </AbsoluteFill>
      )}
      <Pointer x={h.x + wave(f, 170, 2)} y={h.y + wave(f, 140, 2)} s={(v ? 1.75 : 1.8) * (1 - 0.12 * down) * lerp(1, 0.88, (1 - pressed) / 0.08)} rot={-6 + cl(drag * 0.35, -13, 13)} o={f >= B.come ? 1 - ease(f, B.tap + 7, B.tap + 17) : 0} hold={down} />
    </AbsoluteFill>
  );
};
