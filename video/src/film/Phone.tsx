import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { EmojiSticker, Sticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { PhonePost, Toast } from "../design/story/ui";
import { K } from "../design/tokens";
import { creep, dolly, ease, EZ, float, lerp, Look, Pop, ramp, Shot, wave, zoom } from "./kit";
import { FILM } from "./photos";
import { macro, MATCH, view } from "./Steps";
import { T } from "./time";

/** PhonePost geometry (its own 390-wide pixels): where the flower photo starts, and its width. */
const POST = { w: 390, x: -402, y: 192.25, photo: 840 };
const B = { tag: T.phone + 52, like: T.phone + 72, star: T.phone + 80, message: T.phone + 94, near: T.phone + 118 };
/** Out of the flower: a ramp that gets going sooner, so the picture never stands still in there. */
const OUT = Easing.bezier(0.62, 0, 0.08, 1);
const WHIP = 86;

/** The whip pan from the phone to the laptop, quickest on the cut: 0 → 1. */
export const swing = (f: number) => ramp(f, T.launch, WHIP);

/** The post again, now in a real hand: out of the flower, a like, a message. */
export const Phone: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H } = useLay();
  const photo = v ? FILM.phone.vert : FILM.phone.land;
  const fit = v ? 1.12 : 1;
  const focus: [number, number] = [0.5, 1];

  // Start exactly where the tile left off: same flower, same size, same place.
  const s = photo.screen!;
  const k = Math.max(W / photo.w, H / photo.h) * fit;
  const c = (s.w * k) / POST.w;
  const m = macro(v);
  const pw = POST.photo * c;
  const flower = {
    x: (W - photo.w * k) * focus[0] + s.x * k + POST.x * c + m.u * pw,
    y: (H - photo.h * k) * focus[1] + s.y * k + POST.y * c + m.v * pw * (941 / 1672),
    z: m.w / pw,
  };
  const out = ease(f, MATCH + 2, MATCH + 84, OUT);
  const back = dolly(flower, { x: W / 2, y: H / 2, z: 1.05 }, out);
  // While the two views cross over, both ride the same move into the flower. The
  // phone is held a hair crooked, so the camera starts level with the post.
  const { spot } = view(f, v, W, H);
  // Then it leans over to the message that comes in.
  const near = ramp(f, B.near, 82);
  const slow = creep(f, MATCH + 40, T.launch + 30, 0.04) * zoom(1, v ? 1.1 : 1.15, near);
  const [dx, dy] = [W * (v ? 0.03 : 0.07) * near, H * (v ? 0.04 : 0.04) * near];
  const bow = Math.sin(Math.PI * out);
  const bow2 = Math.sin(Math.PI * near);
  const cam = float(
    {
      x: back.x + ((v ? -70 : -120) * bow - 40 * bow2) / back.z + dx,
      y: back.y + ((v ? 90 : 70) * bow + 34 * bow2) / back.z + dy,
      z: back.z * slow * spot.k,
      rot: (spot.rot - (s.rot ?? 0)) * (1 - out) + 0.7 * bow2,
    },
    f,
    W,
    0.8 * out,
  );
  const like = f - B.like;
  const tap = like < 0 ? 0 : Math.exp(-like / 7) * Math.sin(like * 0.55);

  return (
    <AbsoluteFill style={{ opacity: ease(f, MATCH - 3, MATCH + 3, (t) => t) }}>
      <Look x={cam.x} y={cam.y} z={cam.z} ax={spot.x} ay={spot.y} rot={cam.rot}>
        <Shot photo={photo} fit={fit} focus={focus} base={POST.w} layer={out > 0.985 ? 2 : null} screen={<PhonePost like={like} copy={ease(out, 0.2, 0.6, (t) => t)} />} />
      </Look>
      {/* Nearer to us than the phone, so it moves a little more. */}
      <Look x={W / 2 + (cam.x - W / 2) * 1.12} y={H / 2 + (cam.y - H / 2) * 1.12} z={slow * (1 + tap * 0.016)} ax={W / 2} ay={H / 2} rot={cam.rot}>
        <Pop f={f} at={B.tag} x={v ? 200 : 520} y={v ? 1050 : 306} rot={-5} s={v ? 0.86 : 1} dx={-140} dy={80} spin={-30} damping={9.5} drift={5}>
          <Sticker tone="green" size={v ? 38 : 46} shine={lerp(60, 10, ease(f, B.tag, B.tag + 45, EZ.out)) + wave(f, 260, 3)}>
            Social media
          </Sticker>
        </Pop>
        <Pop f={f} at={B.star} x={v ? 900 : 1336} y={v ? 420 : 250} rot={12} dx={60} dy={110} spin={-80} damping={8.5} drift={7}>
          <EmojiSticker name="star-struck" size={v ? 122 : 140} />
        </Pop>
        <Pop f={f} at={B.message} x={v ? 716 : 1452} y={v ? 1140 : 640} rot={3} s={v ? 1.04 : 1.24} dx={170} dy={130} spin={13} from={0.5} damping={10.5} drift={5}>
          <Toast w={420}>
            <div style={{ transform: `rotate(${wave(f - B.message - 6, 26, 16) * (1 - ease(f, B.message + 28, B.message + 52))}deg)`, transformOrigin: "70% 80%" }}>
              <EmojiSticker name="waving-hand" size={56} edge={0} />
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 600, color: K.muted }}>New message</div>
              <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: "-0.02em", marginTop: 2 }}>Love this! Can we talk?</div>
            </div>
          </Toast>
        </Pop>
      </Look>
    </AbsoluteFill>
  );
};
