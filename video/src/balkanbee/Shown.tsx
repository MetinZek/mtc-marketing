import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ease, lerp, move, Sheet, soft, STAGE, TITLE, Type, X, zoom } from "./kit";
import { Letters } from "./Ideas";
import { YELLOW } from "./logo";
import { T } from "./time";
import { TYPE } from "./type";

/*
 * 10.5 to 17 s. The yellow frame draws in to a card, and the phone comes up inside it.
 * The card stays where it is from then on: every new picture pushes the last one up and
 * out of it, one clean move each.
 */
const B = {
  card: T.app + 12,
  phone: T.app + 27,
  title: T.app + 26,
  pushes: [T.app + 120, T.city, T.city + 60, T.city + 120], // home, display, bus stop, watch
  trade: T.city + 8,
  titleOut: T.end - 18,
};
/** The watch opens: quickest on this frame. */
export const OPEN = T.end - 4;

const CARD = { x: X, y: STAGE, w: 780, h: 900, r: 56 };
const FULL = { x: X, y: 960, w: 1080, h: 1920, r: 0 };

/** How close a picture is `f` frames after it came: it leans in slowly for as long as it is there. */
const lean = (f: number, since: number) => 1 + 0.035 * ease(f, since - 24, since + 130, (t) => t);
/** The same for the watch, which the end picks up. */
export const watchZoom = (f: number) => lean(f, B.pushes[3]) * lerp(1, 1.7, move(f, OPEN, 62));

/**
 * A photo of the card, `y` below its place. Its upper edge is soft while it moves (`p` is how
 * far it has come), so one photo melts into the next and no line shows between them.
 */
const Picture: React.FC<{ src: string; y: number; z: number; p: number; from?: string }> = ({ src, y, z, p, from = "50% 50%" }) => {
  const fade = Math.min(340 * Math.sin(Math.PI * p), 0.6 * p * CARD.h);
  const mask = fade > 0.5 ? `linear-gradient(to bottom, ${soft(0, fade)})` : undefined;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: CARD.w,
        height: CARD.h,
        overflow: "hidden",
        transform: `translate(${CARD.x - CARD.w / 2}px, ${(CARD.y - CARD.h / 2 + y).toFixed(3)}px)`,
        willChange: "transform",
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    >
      <Img src={staticFile(`balkanbee/${src}.jpg`)} style={{ display: "block", width: CARD.w, height: CARD.h, transformOrigin: from, transform: `scale(${z.toFixed(5)})`, willChange: "transform" }} />
    </div>
  );
};

export const Shown: React.FC<{ f: number }> = ({ f }) => {
  const t = move(f, B.card, 60);
  const box = { x: X, y: lerp(FULL.y, CARD.y, t), w: zoom(FULL.w, CARD.w, t), h: zoom(FULL.h, CARD.h, t), r: lerp(FULL.r, CARD.r, t) };
  const left = box.x - box.w / 2;
  const top = box.y - box.h / 2;
  const push = B.pushes.map((at) => move(f, at, 54));
  /** Where picture `i` is (0 is the login): it comes from below, and leaves upwards at a third of the pace. */
  const at = (i: number) => (i ? CARD.h * (1 - push[i - 1]) : 0) - (i < 4 ? CARD.h * 0.34 * push[i] : 0);
  const shown = (i: number) => (i === 0 || push[i - 1] > 0) && (i === 4 || push[i] < 1);
  const rise = move(f, B.phone, 66);
  const phone = { s: 0.8 * lean(f, B.phone), y: at(0) + 1270 * (1 - rise) };
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <AbsoluteFill style={{ clipPath: `inset(${top.toFixed(3)}px ${(1080 - left - box.w).toFixed(3)}px ${(1920 - top - box.h).toFixed(3)}px ${left.toFixed(3)}px round ${box.r.toFixed(3)}px)` }}>
        {shown(0) && (
          <AbsoluteFill style={{ background: YELLOW }}>
            <Sheet>
              <Letters f={f} />
            </Sheet>
            <Img
              src={staticFile("balkanbee/login.png")}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 852,
                height: 1159,
                transformOrigin: "50% 40%",
                transform: `translate(${X - 426}px, ${(562 + phone.y).toFixed(3)}px) scale(${phone.s.toFixed(5)})`,
                willChange: "transform",
                filter: "drop-shadow(0 26px 34px rgba(96,66,0,0.30))",
              }}
            />
          </AbsoluteFill>
        )}
        {["home", "display", "bus", "watch"].map(
          (src, i) =>
            shown(i + 1) && (
              <Picture
                key={src}
                src={src}
                y={at(i + 1)}
                p={push[i]}
                z={src === "watch" ? watchZoom(f) : lean(f, B.pushes[i])}
                from={src === "display" ? "0% 45%" : undefined} // its line of type starts close to the edge
              />
            ),
        )}
      </AbsoluteFill>
      <Sheet>
        <Type f={f} line={TYPE.app1} y={TITLE.a} s={TITLE.s} at={B.title} out={B.pushes[1] - 14} />
        <Type f={f} line={TYPE.app2} y={TITLE.b} s={TITLE.s} at={B.title + 16} out={B.pushes[1] - 11} stop />
        <Type f={f} line={TYPE.trade1} y={TITLE.a} s={TITLE.s} at={B.trade} out={B.titleOut} />
        <Type f={f} line={TYPE.trade2} y={TITLE.b} s={TITLE.s} at={B.trade + 7} out={B.titleOut + 3} stop />
      </Sheet>
    </AbsoluteFill>
  );
};
