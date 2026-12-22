import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { Pill, Tag } from "../design/story/ui";
import { K, ROLES } from "../design/tokens";
import { cl, ease, EZ, LEAVE, lerp, Look, Pop, Put, Shot, sp, wave, Word, zoom } from "./kit";
import { CHAIRS, FILM } from "./photos";
import { T } from "./time";

/** Four chairs to fill: each one lands on its own role. */
const LAND = [30, 60, 90, 120];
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

export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const pic = (b: { land: (typeof FILM.room)["land"]; vert: (typeof FILM.room)["vert"] }) => (v ? b.vert : b.land);
  const ts = v ? 56 : 54;
  const w = (s: string, at: number, tight = false) => (
    <Word f={f} at={at} fresh={K.blue} color={K.ink} style={tight ? { marginLeft: "-0.13em" } : undefined}>
      {s}
    </Word>
  );
  const role = (i: number, rot: number) => <Role f={f} i={i} size={ts} rot={rot} />;
  const lines: React.ReactNode[][] = v
    ? [
        [w("Need a ", 5), role(0, -4), w(",", 34, true)],
        [w("a ", 46), role(1, 3), w(",", 64, true)],
        [w("a ", 76), role(2, -3)],
        [w("manager ", 96), w("and a", 103)],
        [role(3, 4), w("?", 126, true)],
      ]
    : [
        [w("Need a ", 5), role(0, -4), w(",", 34, true), w(" a ", 46), role(1, 3), w(",", 64, true)],
        [w("a ", 76), role(2, -3), w(" manager", 96)],
        [w("and a ", 103), role(3, 4), w("?", 126, true)],
      ];

  // The camera leans in all the way, then dives through "Designer" into its job post.
  const tag = v ? { x: 660, y: 520 } : { x: 890, y: 208 };
  const back = ease(f, T.pain - 26, T.pain - 16) * 0.02;
  const go = LEAVE(cl((f - (T.pain - 18)) / 18));
  const z = (1 + 0.035 * ease(f, 0, 170, (t) => t) - back) * zoom(1, 3.4, go);
  const at: [number, number] = [W / 2, v ? 700 : H / 2];
  const x = lerp(at[0], tag.x, Math.min(1, go * 2.2));
  const y = lerp(at[1], tag.y, Math.min(1, go * 2.2));
  const blur = go * 16;
  const rest = ease(f, 146, 158);
  const pz = 1.004 + (z - 1) * 0.45;
  return (
    <AbsoluteFill style={{ filter: blur > 0.4 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <Shot photo={pic(FILM.room)} z={pz} at={[cx, H * 0.72]}>
        {rest < 1 && [0, 1, 2, 3].map((i) => <Chair key={i} f={f} i={i} shadow />)}
        {rest < 1 && [0, 1, 2, 3].map((i) => <Chair key={i} f={f} i={i} />)}
        {/* Once everything is still, the untouched photo takes over. */}
        {rest > 0 && (
          <AbsoluteFill style={{ opacity: rest }}>
            <Shot photo={pic(FILM.chairs)} />
          </AbsoluteFill>
        )}
      </Shot>
      <Look x={x} y={y} z={z} ax={at[0]} ay={at[1]}>
        <Pop f={f} at={1} x={cx} y={v ? 330 : 88} from={0.5} dy={-30}>
          <Pill size={v ? 28 : 24}>
            <span style={{ display: "inline-block", transform: `rotate(${wave(f, 34, 14) * (1 - ease(f, 60, 90))}deg)`, transformOrigin: "70% 80%" }}>
              <EmojiSticker name="waving-hand" size={v ? 46 : 40} edge={0} />
            </span>
            Quick question
          </Pill>
        </Pop>
        <Put x={cx} y={v ? 756 : 326}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: v ? 26 : 22 }}>
            {lines.map((ln, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", whiteSpace: "pre" }}>
                {ln.map((n, j) => (
                  <React.Fragment key={j}>{n}</React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </Put>
        <Pop f={f} at={134} x={v ? 900 : 1500} y={v ? 1010 : 462} rot={10} spin={-40}>
          <EmojiSticker name="eyes" size={v ? 128 : 124} />
        </Pop>
      </Look>
    </AbsoluteFill>
  );
};
