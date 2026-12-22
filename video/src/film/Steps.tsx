import React from "react";
import { AbsoluteFill } from "remotion";
import { Blob, GlowField, PASTEL as C } from "../design/glow";
import { EmojiName, EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CallCard, PlanCard, STEPS, WorkTile } from "../design/story/ui";
import { K, TYPE } from "../design/tokens";
import { bend, cl, click, ease, EZ, float, HAND, lean, lerp, Letters, Look, Point, Pointer, Pop, Put, ramp, rig, Rig, seen, sp, span, speed, View, wave } from "./kit";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** Frames of the beats; the camera's are the peaks of its rushes. */
const B = {
  talk: T.discover + 42,
  notes: [T.discover + 90, T.discover + 108, T.discover + 126],
  call: T.discover + 84,
  come: T.discover + 102,
  // The plan ticks itself off; the hand does the last line.
  ticks: [T.define + 18, T.define + 31, T.define + 44, T.define + 67],
  plan: T.define + 50,
  ready: T.create + 40,
  work: T.create + 58,
  tap: T.phone - 40,
  dive: T.phone - 20,
};
const TICK = B.ticks[3];
const SWIPE = 88;
const DIVE = 62;
/** From here the frame is all flower; the phone takes over inside it. */
export const MATCH = T.phone + 2;

/** The hand takes hold of the page as the ramp stirs, and lets go just before the rush. */
const GRAB = [span(T.define, SWIPE)[0], span(T.create, SWIPE)[0]];
const HOLD = 35;

/** Which step is in front: 0, 1, 2. */
const pan = (f: number) => ramp(f, T.define, SWIPE) + ramp(f, T.create, SWIPE);

/** The pages stand on the rim of a big wheel, so a swipe carries them round and never straight past. `d` pages from the front. */
const wheel = (d: number, v: boolean, W: number) => {
  const step = v ? 11 : 13;
  const a = (d * step * Math.PI) / 180;
  const R = (1.07 * W) / Math.sin((step * Math.PI) / 180);
  return { x: R * Math.sin(a), y: R * (1 - Math.cos(a)), rot: d * step };
};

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
 * The camera: a look at the whole page, a rush to what is on it, and out again with
 * the swipe; at the end all the way into the flower on the post. `spot` is where that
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
  const close: View[] = v
    ? [
        { x: 540, y: 882, z: 1.2 },
        { x: 540, y: 890, z: 1.2 },
        { x: 540, y: 890, z: 1.2 },
      ]
    : [
        { x: 1530, y: 560, z: 1.72 },
        { x: 1396, y: 556, z: 1.46 },
        { x: 1396, y: 556, z: 1.46 },
      ];
  const go = ramp(f, B.dive, DIVE);
  const base = rig(f, wide, [
    { at: B.call, d: 92, ...close[0], swing: v ? [44, -20] : [40, -110], roll: -1.6 },
    { at: T.define, d: SWIPE, ...wide },
    { at: B.plan, d: 82, ...close[1], swing: v ? [-44, -20] : [60, 90], roll: 1.6 },
    { at: T.create, d: SWIPE, ...wide },
    { at: B.work, d: 88, ...close[2], swing: v ? [44, 20] : [50, -80], roll: -1.4 },
    { at: B.dive, d: DIVE, ...flower, swing: v ? [90, -120] : [130, -90], rot: -10 },
  ]);
  // While it waits it keeps leaning in, until the next rush takes over.
  const lead = (from: number, to: number, d: number) => 1 + 0.045 * ease(f, from, to, EZ.inOut) * (1 - ramp(f, to, d));
  const push = lead(T.discover - 20, B.call, 92) * lead(B.call, T.define, SWIPE) * lead(T.define, B.plan, 82) * lead(B.plan, T.create, SWIPE) * lead(T.create, B.work, 88) * lead(B.work, B.dive, DIVE);
  const cam = float({ ...base, z: base.z * push }, f, W, 1 - go);
  return { go, cam, spot: { ...seen(flower, cam, W, H), k: cam.z / flower.z, rot: cam.rot } };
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
  const onPage = (t: number, i: number, q: Point): Point => {
    const w = wheel(i - pan(t), v, W);
    const a = (w.rot * Math.PI) / 180;
    const [x, y] = [q.x - W / 2, q.y - H / 2];
    return seen({ x: W / 2 + w.x + x * Math.cos(a) - y * Math.sin(a), y: H / 2 + w.y + x * Math.sin(a) + y * Math.cos(a) }, view(t, v, W, H).cam, W, H);
  };
  /** The other way round: what the finger touches on a page at rest. */
  const under = (q: Point, c: Rig): Point => {
    const a = (-c.rot * Math.PI) / 180;
    const [x, y] = [(q.x - W / 2) / c.z, (q.y - H / 2) / c.z];
    return { x: c.x + x * Math.cos(a) - y * Math.sin(a), y: c.y + x * Math.sin(a) + y * Math.cos(a) };
  };

  // The hand. It holds on to the page it pulls, lets go, and swings round to the next thing to do.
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
  const rest: Point = v ? { x: 800, y: 1640 } : { x: 1130, y: 966 };
  const line = (t: number) => onPage(t, 1, { x: at.x - 260 * at.s, y: at.y + 200 * at.s });
  const post = (t: number) => onPage(t, 2, { x: at.x - 138 * at.s, y: at.y + 152 * at.s });
  const reach = (t: number, a: number, b: number) => ease(t, a, b, HAND);
  const hand = (t: number): Point => {
    if (t < GRAB[0]) return bend(v ? { x: W + 60, y: 1660 } : { x: W + 80, y: 960 }, grip[0], reach(t, B.come, GRAB[0] - 3), 0.24);
    if (t < TICK + 6) return bend(swipe(0, t), line(t), reach(t, GRAB[0] + HOLD + 5, TICK - 3), v ? 0.3 : 0.14);
    if (t < GRAB[1]) return bend(line(t), grip[1], reach(t, TICK + 6, GRAB[1] - 2), v ? 0.26 : -0.2);
    // Out of the way while the work comes in, and back for the post.
    const waits = bend(swipe(1, t), rest, reach(t, GRAB[1] + HOLD + 2, B.tap - 62), -0.4);
    return bend(waits, post(t), reach(t, B.tap - 64, B.tap - 4), v ? 0.3 : 0.24);
  };
  const h = hand(f);
  const drag = (hand(f + 1).x - hand(f - 1).x) / 2;
  const down = Math.max(...GRAB.map((g) => ease(f, g - 6, g) * (1 - ease(f, g + HOLD - 1, g + HOLD + 7))));
  const pressed = Math.min(click(f, TICK), click(f, B.tap));

  const starts = [T.discover - 6, T.define - 6, T.create - 6];
  const ink = ["#f59a00", "#12b886", "#ff5b47"];
  // How far the camera has gone in on what a page shows. Beside it the words leave quicker, as something nearer would.
  const inn = [ramp(f, B.call, 92) - ramp(f, T.define, SWIPE), ramp(f, B.plan, 82) - ramp(f, T.create, SWIPE), ramp(f, B.work, 88)];
  const words = (i: number) => (
    <Put x={v ? cx : 140 - 170 * inn[i]} y={v ? 530 : H / 2 + 26} ax={v ? 0.5 : 0} q={deep ? null : 2}>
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
            transform: `translateY(${((1 - sp(f, starts[i] + 13, 13, 140, 0.8)) * 30).toFixed(3)}px) rotate(${((1 - sp(f, starts[i] + 13, 13, 140, 0.8)) * 2).toFixed(3)}deg)`,
            transformOrigin: "0 100%",
            willChange: "transform",
          }}
        >
          {STEPS[i].line}
        </div>
      </div>
    </Put>
  );

  /** What is on each page. It comes in behind the page and leans into the turn. */
  const visual = (i: number) => {
    if (i < 2) {
      const from = [T.discover - 2, T.define - 14][i];
      const q = f < from ? 0 : sp(f, from, 12, 105, 0.9);
      const way = bend({ x: at.x + 120 * at.s, y: at.y + 90 * at.s }, at, q, 0.3);
      return (
        <Put
          x={way.x + v1 * W * 0.55 + wave(f, 390, 4, i * 0.3)}
          y={way.y + wave(f, 280, 5, i * 0.3)}
          rot={lean(f, from + 5, i ? -7 : 7) + wave(f, 330, 0.4)}
          s={at.s * lerp(0.74, 1, q) * (1 - 0.02 * down)}
        >
          {i === 0 ? (
            <CallCard age={f - T.discover + 10} talk={B.talk - T.discover + 10} focus={ramp(f, B.talk + 16, 56)} notes={B.notes.map((n) => n - T.discover + 10)} />
          ) : (
            <PlanCard age={f - T.define + 12} ticks={B.ticks.map((n) => n - T.define + 12)} />
          )}
        </Put>
      );
    }
    return [0, 1, 2, 3].map((n) => {
      const main = n === 2;
      const from = T.create - 14 + n * 6;
      const q = f < from ? 0 : sp(f, from, 11, 120, 0.85);
      const ready = B.ready + n * 11;
      const calm = main ? 1 - ease(f, B.tap - 26, B.tap - 2) : 1;
      const spot = { x: at.x + (n % 2 ? 165 : -165) * at.s, y: at.y + (n < 2 ? -135.6 : 135.6) * at.s };
      const way = bend({ x: spot.x + 150, y: spot.y + 110 }, spot, q, 0.34);
      return (
        <Put
          key={n}
          x={way.x + v1 * W * (0.3 + n * 0.4)}
          y={way.y + wave(f, 240, 3.4, n * 0.27) * calm}
          rot={lean(f, from + 4, n % 2 ? 13 : -13) + wave(f, 300, 0.5, n * 0.21) * calm}
          s={at.s * lerp(0.45, 1, q) * (main ? lerp(click(f, B.tap, 0.07), 1, go) : 1)}
          q={deep ? null : 2}
          style={{ opacity: ease(f, from, from + 6, EZ.out) * (main ? 1 : shed), zIndex: main ? 2 : 1 }}
        >
          <WorkTile i={n} w={310} state="making" p={ease(f, T.create - 4, ready, EZ.inOut)} readyAge={f - ready} flat={deep} />
        </Put>
      );
    });
  };

  const corner = v ? [{ x: 922, y: 752 }, { x: 898, y: 738 }, { x: 902, y: 730 }] : [{ x: 1804, y: 372 }, { x: 1786, y: 304 }, { x: 1796, y: 292 }];
  const emoji = [T.discover + 26, TICK + 12, B.ready + 38];

  const page = (d: number) => {
    const w = wheel(d, v, W);
    return `translate(${w.x.toFixed(3)}px, ${w.y.toFixed(3)}px) rotate(${w.rot.toFixed(4)}deg)`;
  };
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
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2} rot={cam.rot}>
        {[0, 1, 2]
          .filter((i) => Math.abs(i - p) < 0.995)
          .map((i) => (
            <React.Fragment key={i}>
              {shed > 0 && <AbsoluteFill style={{ transform: page(i - p), opacity: shed }}>{words(i)}</AbsoluteFill>}
              <AbsoluteFill style={{ transform: page(i - p) }}>
                {visual(i)}
                {shed > 0 && f >= emoji[i] && (
                  <AbsoluteFill style={{ opacity: shed }}>
                    <Pop f={f} at={emoji[i]} x={corner[i].x} y={corner[i].y} rot={[12, -8, 10][i]} dx={-60} dy={70} spin={[-70, 90, -70][i]} damping={8.5} drift={6}>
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
          <Pop f={f} at={T.discover - 4} x={cx} y={v ? 322 : 92} from={0.6} dx={-60} dy={-70} spin={-6} damping={11} drift={1.5}>
            <FilmTracker p={p} compact={v} />
          </Pop>
        </AbsoluteFill>
      )}
      <Pointer x={h.x + wave(f, 170, 3)} y={h.y + wave(f, 140, 3)} s={(v ? 1.75 : 1.8) * (1 - 0.12 * down) * lerp(1, 0.88, (1 - pressed) / 0.08)} rot={-6 + cl(drag * 0.35, -13, 13)} o={f >= B.come ? 1 - ease(f, B.tap + 7, B.tap + 17) : 0} hold={down} />
    </AbsoluteFill>
  );
};
