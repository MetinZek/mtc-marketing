import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { Pill, Tag } from "../design/story/ui";
import { K, ROLES } from "../design/tokens";
import { cl, creep, ease, EZ, float, lerp, Look, Pop, Put, rig, Shot, sp, wave, Word } from "./kit";
import { CHAIRS, FILM } from "./photos";
import { T } from "./time";

/** Four chairs to fill: each one lands on its own role. */
const LAND = [32, 74, 116, 158];
const FALL = 20;

/** Free fall, two small bounces, and the squash that sells the weight. */
const drop = (f: number, land: number, from: number) => {
  const t = (f - (land - FALL)) / FALL;
  if (t < 0) return null;
  if (t < 1) return { y: -from * (1 - t * t), sx: 1 - 0.03 * t, sy: 1 + 0.05 * t, rot: 1 - t, shade: ease(t, 0.55, 1) };
  const a = f - land;
  const arc = (u: number) => 4 * u * (1 - u);
  const y = a < 14 ? -32 * arc(a / 14) : a < 24 ? -9 * arc((a - 14) / 10) : 0;
  const q = 0.13 * Math.exp(-a / 7) * Math.sin(a * 0.52 + 0.5);
  return { y, sx: 1 + q * 0.55, sy: 1 - q, rot: 0.16 * Math.exp(-a / 9) * Math.sin(a * 0.45), shade: 1 + y / 70 };
};

/** One layer of a falling chair: its shadow on the floor, or the chair itself. */
const Chair: React.FC<{ f: number; i: number; shadow?: boolean }> = ({ f, i, shadow = false }) => {
  const { v, W, H } = useLay();
  const c = v ? CHAIRS.vert : CHAIRS.land;
  const p = v ? FILM.room.vert : FILM.room.land;
  const k = Math.max(W / p.w, H / p.h);
  const d = drop(f, LAND[i], v ? 1300 : 980);
  if (!d) return null;
  const box: React.CSSProperties = {
    position: "absolute",
    left: (W - p.w * k) / 2 + c.x[i] * k,
    top: (H - p.h * k) / 2 + c.y * k,
    width: c.w[i] * k,
    height: c.h * k,
  };
  const src = `story/chair-${c.fmt}-${i}`;
  return shadow ? (
    <Img src={staticFile(`${src}-shadow.png`)} style={{ ...box, opacity: cl(d.shade) }} />
  ) : (
    <Img
      src={staticFile(`${src}.png`)}
      style={{
        ...box,
        transformOrigin: `${(c.mid[i] - c.x[i]) * k}px ${c.feet * k}px`,
        transform: `translateY(${d.y * k}px) rotate(${d.rot * [-9, 7, -7, 9][i]}deg) scale(${d.sx}, ${d.sy})`,
      }}
    />
  );
};

/** A role's sticker, thrown into the sentence as its chair lands. */
const Role: React.FC<{ f: number; i: number; size: number; rot: number }> = ({ f, i, size, rot }) => {
  const at = LAND[i] - 5;
  const p = f < at ? 0 : sp(f, at, 9.5, 180, 0.8);
  return (
    <span style={{ display: "inline-flex", opacity: ease(f, at, at + 5, EZ.out), transform: `scale(${lerp(0.2, 1, p)}) rotate(${(1 - p) * (i % 2 ? 16 : -16)}deg)` }}>
      <Tag tone={ROLES[i].tone} size={size} rot={rot} shine={lerp(60, [-10, 8, -4, 12][i], ease(f, at, at + 40, EZ.out)) + wave(f, 300, 3, i * 0.2)}>
        {ROLES[i].label}
      </Tag>
    </span>
  );
};

/** Somebody waves: there is a question. */
export const Asking: React.FC<{ f: number; v: boolean }> = ({ f, v }) => (
  <Pill size={v ? 28 : 24}>
    <span style={{ display: "inline-block", transform: `rotate(${wave(f, 34, 14) * (1 - ease(f, 50, 80))}deg)`, transformOrigin: "70% 80%" }}>
      <EmojiSticker name="waving-hand" size={v ? 46 : 40} edge={0} />
    </span>
    Quick question
  </Pill>
);

/** The question, with the four roles in it. */
export const Question: React.FC<{ f: number; v: boolean }> = ({ f, v }) => {
  const ts = v ? 56 : 54;
  const w = (s: string, at: number, tight = false) => (
    <Word f={f} at={at} fresh={K.blue} color={K.ink} tilt={5} style={tight ? { marginLeft: "-0.13em" } : undefined}>
      {s}
    </Word>
  );
  const role = (i: number, rot: number) => <Role f={f} i={i} size={ts} rot={rot} />;
  const lines: React.ReactNode[][] = v
    ? [
        [w("Need a ", 6), role(0, -4), w(",", LAND[0] + 4, true)],
        [w("a ", LAND[1] - 15), role(1, 3), w(",", LAND[1] + 4, true)],
        [w("a ", LAND[2] - 15), role(2, -3)],
        [w("manager ", LAND[2] + 7), w("and a", LAND[3] - 19)],
        [role(3, 4), w("?", LAND[3] + 6, true)],
      ]
    : [
        [w("Need a ", 6), role(0, -4), w(",", LAND[0] + 4, true), w(" a ", LAND[1] - 15), role(1, 3), w(",", LAND[1] + 4, true)],
        [w("a ", LAND[2] - 15), role(2, -3), w(" manager", LAND[2] + 7)],
        [w("and a ", LAND[3] - 19), role(3, 4), w("?", LAND[3] + 6, true)],
      ];
  return (
    <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: v ? 26 : 22 }}>
      {lines.map((ln, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", whiteSpace: "pre" }}>
          {ln.map((n, j) => (
            <React.Fragment key={j}>{n}</React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const pic = (b: { land: (typeof FILM.room)["land"]; vert: (typeof FILM.room)["vert"] }) => (v ? b.vert : b.land);

  // The camera swings along from chair to chair and backs off as the row fills up. Each landing gives it a small, soft dip.
  const hit = LAND.reduce((k, at) => k + (f < at ? 0 : 4.5 * Math.exp(-(f - at) / 9) * Math.sin((f - at) * 0.42)), 0);
  const base = rig(f, { x: cx - W * 0.05, y: H / 2 + (v ? 0.022 : 0.014) * H, z: v ? 1.18 : 1.145 }, [
    { at: LAND[1] - 6, d: 84, x: cx - W * 0.014, z: v ? 1.15 : 1.125, swing: [0, -26], roll: 0.5 },
    { at: LAND[2] - 6, d: 84, x: cx + W * 0.03, z: v ? 1.115 : 1.1, swing: [0, 24], roll: -0.5 },
    { at: LAND[3] - 6, d: 84, x: cx, y: H / 2, z: 1.05, swing: [10, -24], roll: 0.4 },
  ]);
  const cam = float({ ...base, y: base.y - hit / base.z, z: base.z / creep(f, 90, T.pain + 40, 0.018) }, f, W, 0.6);
  const gone = ease(f, T.pain - 20, T.pain - 2);
  const rest = ease(f, LAND[3] + 24, LAND[3] + 34);
  return (
    <AbsoluteFill>
      <Shot photo={pic(FILM.room)} z={cam.z} at={[cx, H / 2]} look={[cam.x, cam.y]} rot={cam.rot}>
        {rest < 1 && [0, 1, 2, 3].map((i) => <Chair key={i} f={f} i={i} shadow />)}
        {rest < 1 && [0, 1, 2, 3].map((i) => <Chair key={i} f={f} i={i} />)}
        {/* Once everything is still, the untouched photo takes over. */}
        {rest > 0 && (
          <AbsoluteFill style={{ opacity: rest }}>
            <Shot photo={pic(FILM.chairs)} />
          </AbsoluteFill>
        )}
      </Shot>
      {gone < 1 && (
        <Look x={cam.x} y={cam.y} z={cam.z} ax={cx} ay={H / 2} rot={cam.rot} o={1 - gone}>
          <Pop f={f} at={0} x={cx} y={v ? 330 : 146} from={0.5} dx={-70} dy={-30} spin={-9} bow={0.3} damping={10.5} drift={3}>
            <Asking f={f} v={v} />
          </Pop>
          <Put x={cx} y={v ? 756 : 382}>
            <Question f={f} v={v} />
          </Put>
          <Pop f={f} at={LAND[3] + 14} x={v ? 900 : 1500} y={v ? 1010 : 516} rot={10} dx={90} dy={70} spin={-60} bow={0.3} damping={8.5} drift={3}>
            <EmojiSticker name="eyes" size={v ? 128 : 124} />
          </Pop>
        </Look>
      )}
    </AbsoluteFill>
  );
};
