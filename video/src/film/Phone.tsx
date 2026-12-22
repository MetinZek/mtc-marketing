import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker, Sticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { PhonePost, Toast } from "../design/story/ui";
import { K } from "../design/tokens";
import { CAM, dolly, ease, EZ, lerp, Look, Pop, Shot, wave } from "./kit";
import { FILM } from "./photos";
import { dive, macro, MATCH } from "./Steps";
import { T } from "./time";

/** PhonePost geometry (its own 390-wide pixels): where the flower photo starts, and its width. */
const POST = { w: 390, x: -402, y: 192.25, photo: 840 };
const LIKE = 932;

/** The whip pan from the phone to the laptop, fastest on the cut: 0 → 1. */
export const swing = (f: number) => ease(f, T.launch - 17, T.launch + 23, CAM);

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
  const out = ease(f, MATCH + 3, MATCH + 47, CAM);
  const cam = dolly(flower, { x: W / 2, y: H / 2, z: 1.015 }, out);
  // While the two views cross over, both ride the same move into the flower. The
  // phone is held a hair crooked, so the camera starts level with the post.
  const spot = dive(f, v, W, H).spot;
  const slow = 1 + 0.03 * ease(f, MATCH + 47, T.launch + 20, (t) => t);
  const like = f - LIKE;
  const tap = like < 0 ? 0 : Math.exp(-like / 6) * Math.sin(like * 0.6);

  return (
    <AbsoluteFill style={{ opacity: ease(f, MATCH - 3, MATCH + 3, (t) => t) }}>
      <Look x={cam.x} y={cam.y} z={cam.z * slow * spot.k} ax={spot.x} ay={spot.y} rot={-(s.rot ?? 0) * (1 - out)}>
        <Shot photo={photo} fit={fit} focus={focus} base={POST.w} layer={out > 0.985 ? 2 : null} screen={<PhonePost like={like} copy={ease(out, 0.2, 0.6, (t) => t)} />} />
      </Look>
      <Look x={W / 2} y={H / 2} z={slow * (1 + tap * 0.012)} ax={W / 2} ay={H / 2}>
        <Pop f={f} at={910} x={v ? 194 : 372} y={v ? 1040 : 300} rot={-5} s={v ? 0.84 : 1} spin={-30} damping={10}>
          <Sticker tone="green" size={v ? 38 : 46} shine={lerp(60, 10, ease(f, 910, 955, EZ.out)) + wave(f, 260, 3)}>
            Social media
          </Sticker>
        </Pop>
        <Pop f={f} at={LIKE + 6} x={v ? 910 : 1360} y={v ? 420 : 236} rot={12} spin={-70} damping={9} drift={6}>
          <EmojiSticker name="star-struck" size={v ? 120 : 140} />
        </Pop>
        <Pop f={f} at={LIKE + 16} x={v ? 720 : 1486} y={v ? 1130 : 640} rot={3} s={v ? 1 : 1.2} dy={70} from={0.5} damping={11}>
          <Toast w={420}>
            <div style={{ transform: `rotate(${wave(f - LIKE - 22, 26, 16) * (1 - ease(f, LIKE + 40, LIKE + 60))}deg)`, transformOrigin: "70% 80%" }}>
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
