import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { COVER, Inbox, Interviews, JobPost } from "../design/story/ui";
import { TYPE } from "../design/tokens";
import { Hook } from "./Hook";
import { bend, cl, creep, ease, EZ, float, lean, lerp, Look, Put, ramp, rig, Shot, sp, span, View, wave, Words, zoom } from "./kit";
import { FILM } from "./photos";
import { T } from "./time";

/** The camera backs off from the chairs to the job post, and backs off again: when each rush peaks. */
const B = { post: T.pain, wide: T.pain + 80 };
const BACK = 100;
/** At the very end everything gets a little smaller, quicker and quicker, and the cut to the logo takes over. */
const SHRINK = 30;
export const PAIN_IN = span(B.post, BACK)[0];

/**
 * One long pull-back. The four chairs turn out to be the picture on a job post,
 * the applicants count up, and further back lies the rest of the pile. The desk is
 * larger than the frame, so it still fills it when the camera backs off once more.
 */
export const Pain: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const job = v ? { x: 540, y: 1010, s: 0.98 } : { x: 960, y: 772, s: 1 };
  const post = f - B.post;

  // At first the picture is the whole frame: the camera is only too close to see the rest.
  const full: View = { x: job.x, y: job.y + COVER.dy * job.s, z: W / (COVER.w * job.s) };
  const near: View = v ? { x: job.x, y: job.y + (H / 2 - 730) / 1.52, z: 1.52 } : { x: job.x, y: job.y - 6, z: 1.7 };
  const back = ramp(f, B.post, BACK);
  const off = ramp(f, B.wide);
  const base = rig(f, full, [
    { at: B.post, d: BACK, ...near, swing: v ? [-46, 20] : [-90, 16], roll: -2.6 },
    { at: B.wide, x: W / 2, y: H / 2, z: 1.03, swing: v ? [70, -30] : [130, -26], roll: 2.2 },
  ]);
  const cam = float({ ...base, z: base.z / creep(f, B.post, T.logo + 30, 0.05) }, f, W, back);
  const z = cam.z;
  const away = Math.pow(cl((f - T.logo + SHRINK) / SHRINK), 3);
  // Towards the point where the logo will be.
  const shrink: React.CSSProperties = { transformOrigin: `${cx}px ${v ? 758 : H / 2}px`, transform: `scale(${zoom(1, 0.8, away).toFixed(5)})` };

  // The picture starts in the frame's own shape and closes to the card's, settling on the chairs.
  const k = COVER.w / W;
  const open = zoom((H / W) * COVER.w, COVER.h, back);
  const seat = lerp(H / 2, v ? 1345 : 668, back);
  const cover = (
    <div
      style={{
        position: "absolute",
        left: 14,
        top: 14,
        width: COVER.w,
        height: open,
        borderRadius: COVER.r * ease(back, 0, 0.5, (t) => t),
        overflow: "hidden",
        background: "#e9ddd0",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translateY(${open / 2 - seat * k}px) scale(${k})` }}>
        <Hook f={f} />
      </div>
    </div>
  );

  // The rest of the pile swings out from behind the job post, one to each side.
  const card = (start: number, to: { x: number; y: number; rot: number }, s: number, body: (age: number) => React.ReactNode) => {
    if (f < start) return null;
    const p = sp(f, start, 12, 105, 0.9);
    const a = f - start;
    const at = bend(job, to, p, to.x < job.x ? 0.34 : -0.34);
    return (
      <Put x={at.x + wave(a, 340, 4)} y={at.y + wave(a, 260, 5)} rot={to.rot - lean(f, start, to.rot * 1.9) + wave(a, 320, 0.5)} s={s * lerp(0.72, 1, p)} style={{ opacity: ease(f, start, start + 5, EZ.out) }}>
        {body(a - 4)}
      </Put>
    );
  };

  // The 99+ badge lands and knocks the card a little.
  const hit = post - 52;
  const jolt = hit < 0 ? 0 : Math.exp(-hit / 11) * Math.sin(hit * 0.42) * 2;
  const dizzy = B.wide + 46;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={shrink}>
        <Shot photo={v ? FILM.desk.vert : FILM.desk.land} z={1.36 + Math.max(0, z - 1) * 0.3} at={[cx, H / 2]} look={[cx + (cam.x - W / 2) * 0.3, H / 2 + (cam.y - H / 2) * 0.12]} rot={cam.rot * 0.4} blur={7 * (1 - off)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(38,14,2,0.56) 0%, rgba(38,14,2,0.26) 55%, rgba(38,14,2,0.14) 100%)", opacity: lerp(0.6, 1, off) }} />
      <AbsoluteFill style={shrink}>
        <Look x={cam.x} y={cam.y} z={z} ax={W / 2} ay={H / 2} rot={cam.rot}>
          <Put x={cx} y={v ? 492 : 284}>
            <Words
              f={f}
              at={v ? [B.wide + 1, B.wide + 16, B.wide + 24] : [B.wide + 1, B.wide + 18]}
              every={6}
              lines={v ? [["Hiring", "is", "a"], ["full-time"], ["job."]] : [["Hiring", "is", "a"], ["full-time", "job."]]}
              color="#ffffff"
              fresh="#ffb27a"
              tilt={5}
              style={{ ...TYPE.hero, fontSize: v ? 158 : 164, textShadow: "0 4px 40px rgba(40,14,0,0.5)" }}
            />
          </Put>
          {card(B.wide - 9, v ? { x: 292, y: 1022, rot: -8 } : { x: 536, y: 806, rot: -7 }, v ? 0.92 : 1, (a) => (
            <Interviews age={a} />
          ))}
          {card(B.wide - 2, v ? { x: 796, y: 1034, rot: 7 } : { x: 1384, y: 806, rot: 6 }, v ? 0.92 : 1, (a) => (
            <Inbox age={a} />
          ))}
          <Put x={job.x} y={job.y} rot={jolt} s={job.s} q={z > 2.4 ? null : 2}>
            <JobPost age={post + 4} cover={cover} coverH={open} />
          </Put>
          {f >= dizzy && (
            <Put
              x={v ? 908 : 1650}
              y={(v ? 782 : 512) + wave(f, 170, 5)}
              rot={12 - 50 * (1 - sp(f, dizzy, 10, 170, 0.8)) + wave(f, 130, 4)}
              s={lerp(0.2, 1, sp(f, dizzy, 10, 170, 0.8))}
              style={{ opacity: ease(f, dizzy, dizzy + 5, EZ.out) }}
            >
              <EmojiSticker name="face-with-spiral-eyes" size={v ? 116 : 128} edge={5} />
            </Put>
          )}
        </Look>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
