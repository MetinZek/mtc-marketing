import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { COVER, Inbox, Interviews, JobPost } from "../design/story/ui";
import { TYPE } from "../design/tokens";
import { Hook } from "./Hook";
import { CAM, dolly, ease, EZ, lerp, Look, Put, Shot, sp, View, wave, Words, zoom } from "./kit";
import { FILM } from "./photos";
import { T } from "./time";

/** The camera backs off from the chairs, waits on the job post, and backs off again. */
const B = { back: T.pain - 24, near: T.pain + 48, off: T.pain + 108, wide: T.pain + 164 };
export const PAIN_IN = B.back;

/**
 * One long pull-back. The four chairs turn out to be the picture on a job post,
 * the applicants count up, and further back lies the rest of the pile.
 */
export const Pain: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const job = v ? { x: 540, y: 1010, s: 0.98 } : { x: 960, y: 772, s: 1 };
  const post = f - B.near;

  // At first the picture is the whole frame: the camera is only too close to see the rest.
  const full: View = { x: job.x, y: job.y + COVER.dy * job.s, z: W / (COVER.w * job.s) };
  const near: View = v ? { x: job.x, y: job.y + (H / 2 - 730) / 1.4, z: 1.4 } : { x: job.x, y: job.y, z: 1.58 };
  const back = ease(f, B.back, B.near, CAM);
  const off = ease(f, B.off, B.wide, CAM);
  const cam = off > 0 ? dolly(near, { x: W / 2, y: H / 2, z: 1 }, off) : dolly(full, near, back);
  const z = cam.z * (1 + 0.05 * back * (1 - ease(f, B.near - 24, T.logo + 30, (t) => t)));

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

  // The rest of the pile slides out from behind the job post.
  const card = (start: number, to: { x: number; y: number; rot: number }, s: number, body: (age: number) => React.ReactNode) => {
    if (f < start) return null;
    const p = sp(f, start, 17, 90, 0.9);
    const a = f - start;
    return (
      <Put x={lerp(job.x, to.x, p)} y={lerp(job.y, to.y, p) + wave(a, 260, 3)} rot={lerp(0, to.rot, p) + wave(a, 320, 0.35)} s={s * lerp(0.8, 1, p)} style={{ opacity: ease(f, start, start + 6, EZ.out) }}>
        {body(a - 6)}
      </Put>
    );
  };

  // The 99+ badge lands and knocks the card a little.
  const hit = post - 26;
  const jolt = hit < 0 ? 0 : Math.exp(-hit / 9) * Math.sin(hit * 0.5) * 1.3;
  const dizzy = T.pain + 196;
  return (
    <AbsoluteFill>
      <Shot photo={v ? FILM.desk.vert : FILM.desk.land} z={1.05 + (z - 1) * 0.3} at={[cx, H / 2]} blur={7 * (1 - off)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(38,14,2,0.56) 0%, rgba(38,14,2,0.26) 55%, rgba(38,14,2,0.14) 100%)", opacity: lerp(0.6, 1, off) }} />
      <Look x={cam.x} y={cam.y} z={z} ax={W / 2} ay={H / 2}>
        <Put x={cx} y={v ? 492 : 284}>
          <Words
            f={f}
            at={v ? [B.off + 34, B.off + 50, B.off + 62] : [B.off + 34, B.off + 54]}
            every={7}
            lines={v ? [["Hiring", "is", "a"], ["full-time"], ["job."]] : [["Hiring", "is", "a"], ["full-time", "job."]]}
            color="#ffffff"
            fresh="#ffb27a"
            style={{ ...TYPE.hero, fontSize: v ? 158 : 164, textShadow: "0 4px 40px rgba(40,14,0,0.5)" }}
          />
        </Put>
        {card(B.off + 6, v ? { x: 292, y: 1022, rot: -8 } : { x: 536, y: 806, rot: -7 }, v ? 0.92 : 1, (a) => (
          <Interviews age={a} />
        ))}
        {card(B.off + 16, v ? { x: 796, y: 1034, rot: 7 } : { x: 1384, y: 806, rot: 6 }, v ? 0.92 : 1, (a) => (
          <Inbox age={a} />
        ))}
        <Put x={job.x} y={job.y} rot={jolt} s={job.s} q={f < B.near - 14 ? null : 2}>
          <JobPost age={post + 30} cover={cover} coverH={open} />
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
  );
};
