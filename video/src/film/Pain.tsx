import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { Inbox, Interviews, JobPost } from "../design/story/ui";
import { TYPE } from "../design/tokens";
import { CAM, ease, EZ, lerp, Look, Put, Shot, sp, wave, Words, zoom } from "./kit";
import { FILM } from "./photos";
import { T } from "./time";

/**
 * The job post, close: applicants keep counting. The camera backs off, and the
 * rest of the pile comes with it. Then the whole mess gets pulled into MTC.
 */
export const Pain: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const at: [number, number] = [cx, v ? 700 : H / 2];
  const job = v ? { x: 540, y: 1012 } : { x: 960, y: 784 };
  const wide = ease(f, 244, 280, CAM);
  const close = zoom(v ? 2.3 : 2.5, 1.74, ease(f, T.pain, 208, EZ.out)) * (1 + 0.03 * ease(f, 200, 244, EZ.inOut));
  const z = zoom(close, 1 + 0.025 * ease(f, 276, 350, (t) => t), wide);
  const x = lerp(job.x, at[0], wide);
  const y = lerp(job.y - 6, at[1], wide);
  const blurIn = (1 - ease(f, T.pain, T.pain + 16, EZ.out)) * 14;

  // The pull: everything spirals into the centre, the front card last.
  const sink = v ? 758 : H / 2;
  const pull = (d: number) => ease(f, 340 + d, 358 + d, EZ.in);
  const held = (p: { x: number; y: number; rot: number; s: number }, d: number, spin: number) => {
    const q = pull(d);
    return { x: lerp(p.x, cx, q), y: lerp(p.y, sink, q), rot: p.rot + spin * q, s: p.s * lerp(1, 0.06, q) };
  };
  const card = (start: number, to: { x: number; y: number; rot: number }, s: number, d: number, spin: number, body: (age: number) => React.ReactNode) => {
    if (f < start) return null;
    const p = sp(f, start, 12, 130, 0.8);
    const a = f - start;
    const h = held({ x: lerp(job.x, to.x, p), y: lerp(job.y, to.y, p) + wave(a, 230, 4), rot: lerp(0, to.rot, p) + wave(a, 280, 0.5), s: s * lerp(0.7, 1, p) }, d, spin);
    return (
      <Put x={h.x} y={h.y} rot={h.rot} s={h.s} style={{ opacity: ease(f, start, start + 6, EZ.out) }}>
        {body(a)}
      </Put>
    );
  };
  const emoji = (start: number, x: number, y: number, rot: number, size: number, name: "face-with-spiral-eyes" | "hourglass-not-done", d: number) => {
    if (f < start) return null;
    const p = sp(f, start, 9.5, 180, 0.8);
    const a = f - start;
    const h = held({ x, y: y + wave(a, 170, 6), rot: rot + (1 - p) * -50 + wave(a, 120, 5), s: lerp(0.2, 1, p) }, d, 120);
    return (
      <Put x={h.x} y={h.y} rot={h.rot} s={h.s} style={{ opacity: ease(f, start, start + 5, EZ.out) }}>
        <EmojiSticker name={name} size={size} edge={Math.max(4, Math.round(size / 26))} />
      </Put>
    );
  };

  // The 99+ badge lands and knocks the card a little.
  const hit = f - 242;
  const jolt = hit < 0 ? 0 : Math.exp(-hit / 8) * Math.sin(hit * 0.55) * 1.6;
  const jp = held({ x: job.x, y: job.y + wave(f, 260, 3), rot: jolt, s: v ? 0.98 : 1 }, 6, -40);
  const t = pull(2);
  return (
    <AbsoluteFill>
      <Shot photo={v ? FILM.desk.vert : FILM.desk.land} z={1.05 + (z - 1) * 0.28 + pull(4) * 0.22} at={[cx, H / 2]} blur={blurIn * 0.8 + pull(4) * 7} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(38,14,2,0.56) 0%, rgba(38,14,2,0.26) 55%, rgba(38,14,2,0.14) 100%)", opacity: lerp(0.75, 1, wide) }} />
      {/* The warm flash of the cut, like a photo coming up from overexposure. */}
      <AbsoluteFill style={{ background: "#ffb27a", mixBlendMode: "screen", opacity: 0.55 * (1 - ease(f, T.pain, T.pain + 26, EZ.out)) }} />
      <AbsoluteFill style={{ filter: blurIn > 0.4 ? `blur(${blurIn.toFixed(2)}px)` : undefined }}>
        <Look x={x} y={y} z={z} ax={at[0]} ay={at[1]}>
          <Put x={lerp(cx, cx, t)} y={lerp(v ? 492 : 290, sink, t)} s={lerp(1, 0.1, t)} style={{ opacity: 1 - t * t }}>
            <Words
              f={f}
              at={v ? [262, 274, 283] : [262, 278]}
              every={5}
              lines={v ? [["Hiring", "is", "a"], ["full-time"], ["job."]] : [["Hiring", "is", "a"], ["full-time", "job."]]}
              color="#ffffff"
              fresh="#ffb27a"
              style={{ ...TYPE.hero, fontSize: v ? 158 : 168, textShadow: "0 4px 40px rgba(40,14,0,0.5)" }}
            />
          </Put>
          {card(256, v ? { x: 300, y: 1000, rot: -8 } : { x: 560, y: 800, rot: -7 }, v ? 0.92 : 1, 0, -50, (a) => (
            <Interviews age={a} />
          ))}
          {card(263, v ? { x: 790, y: 1012, rot: 7 } : { x: 1362, y: 800, rot: 6 }, v ? 0.92 : 1, 2, 50, (a) => (
            <Inbox age={a} />
          ))}
          <Put x={jp.x} y={jp.y} rot={jp.rot} s={jp.s}>
            <JobPost age={f - 186} />
          </Put>
          {emoji(292, v ? 910 : 1652, v ? 780 : 520, 12, v ? 112 : 124, "face-with-spiral-eyes", 1)}
          {emoji(299, v ? 150 : 262, v ? 1226 : 540, -14, v ? 100 : 112, "hourglass-not-done", 3)}
        </Look>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
