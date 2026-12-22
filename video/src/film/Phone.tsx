import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { PhonePost, Toast } from "../design/story/ui";
import { K } from "../design/tokens";
import { ease, HALFWAY, Look, Pointer, Pop, Shot, swiped, swiper, wave } from "./kit";
import { FILM } from "./photos";
import { T } from "./time";

/** The post gets a like, then a message; then the hand moves on. */
const B = { like: T.phone + 68, message: T.phone + 98, grab: T.launch - HALFWAY };

/** From the phone to the laptop, pulled along by the hand: 0 → 1. */
export const swing = (f: number) => swiped(f, B.grab);

/** The post in a real hand. */
export const Phone: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H } = useLay();
  const slow = 1 + 0.04 * ease(f, T.phone - 60, T.launch + 40, (t) => t);
  const like = f - B.like;
  const tap = like < 0 ? 0 : Math.exp(-like / 6) * Math.sin(like * 0.6);
  return (
    <AbsoluteFill>
      <Shot
        photo={v ? FILM.phone.vert : FILM.phone.land}
        fit={v ? 1.12 : 1}
        focus={[0.5, 1]}
        z={slow}
        at={[W / 2, H / 2]}
        base={390}
        layer={2}
        screen={<PhonePost like={like} />}
      />
      <Look x={W / 2} y={H / 2} z={slow * (1 + tap * 0.012)} ax={W / 2} ay={H / 2} o={1 - ease(swing(f), 0.2, 0.62)}>
        <Pop f={f} at={B.message} x={v ? 700 : 1470} y={v ? 1130 : 610} rot={2} s={v ? 1.06 : 1.24} dy={70} from={0.6} damping={13}>
          <Toast w={420}>
            <div style={{ transform: `rotate(${wave(f - B.message - 6, 30, 16) * (1 - ease(f, B.message + 26, B.message + 54))}deg)`, transformOrigin: "70% 80%" }}>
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

/** The hand that pulls the laptop in. It stays with the picture it is holding. */
export const Sweep: React.FC<{ f: number }> = ({ f }) => {
  const { v, W } = useLay();
  const h = swiper(f, B.grab, W, v ? { x: 220, y: 620 } : { x: 320, y: 420 });
  const at = v ? { x: 800, y: 1330 } : { x: 1420, y: 800 };
  return <Pointer x={at.x + h.x} y={at.y + h.y} s={(v ? 1.35 : 1.5) * h.s} o={h.o} hold={h.down} white />;
};
