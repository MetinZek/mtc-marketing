import React from "react";
import { AbsoluteFill } from "remotion";
import { useLay } from "../design/story/lay";
import { ease, EZ } from "./kit";
import { T } from "./time";

/** From the phone to the laptop: one plain easy ease, half of it on each side of the cut, 0 → 1. */
const SLIDE = 60;
export const slide = (f: number) => ease(f, T.launch - SLIDE / 2, T.launch + SLIDE / 2, EZ.inOut);

/** How wide the stretch is in which one photo becomes the other, in frame widths. */
const JOINT = 0.42;
/** How far out of focus we are halfway, in pixels. */
const HAZE = 26;
/** From clear to solid without a corner at either end. */
const FADE = [0, 0.02, 0.1, 0.24, 0.42, 0.61, 0.78, 0.91, 0.98, 1];

/**
 * Two shots side by side on one long strip that slides past. On the way it goes out of
 * focus, and where the photos meet the one fades into the other, so there is no edge to see.
 * Both have to go on past the frame there (`bleed`).
 */
export const Slide: React.FC<{ s: number; from: React.ReactNode; to: React.ReactNode }> = ({ s, from, to }) => {
  const { W } = useLay();
  const way = W * (1 + JOINT);
  const joint = W * JOINT;
  const blur = HAZE * 4 * s * (1 - s);
  const soft: React.CSSProperties = { filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined };
  const mask = `linear-gradient(90deg, ${FADE.map((o, i) => `rgba(0,0,0,${o}) ${((joint * i) / (FADE.length - 1)).toFixed(1)}px`).join(", ")})`;
  return (
    <>
      {s < 1 && <AbsoluteFill style={{ transform: s > 0 ? `translateX(${(-s * way).toFixed(3)}px)` : undefined, ...soft }}>{from}</AbsoluteFill>}
      {s >= 1 && to}
      {s > 0 && s < 1 && (
        // As wide as the frame and the stretch together, so the mask can start where the stretch does.
        <div style={{ position: "absolute", left: 0, top: 0, width: W + joint, height: "100%", overflow: "hidden", transform: `translateX(${((1 - s) * way - joint).toFixed(3)}px)`, maskImage: mask }}>
          <div style={{ position: "absolute", left: joint, top: 0, width: W, height: "100%", ...soft }}>{to}</div>
        </div>
      )}
    </>
  );
};
