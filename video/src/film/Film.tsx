import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLay } from "../design/story/lay";
import { K } from "../design/tokens";
import { INTER } from "../theme";
import { End } from "./End";
import { Hook } from "./Hook";
import { ease } from "./kit";
import { CLOUDS_GONE, CLOUDS_PART, Launch } from "./Launch";
import { Pain, PAIN_IN } from "./Pain";
import { Phone, Sweep, swing } from "./Phone";
import { Steps, STEPS_OUT } from "./Steps";
import { Turn, TURN_IN, TURN_OUT } from "./Turn";

/**
 * The hiring story, animated: one shot after another on the clock in time.ts.
 * Every handover keeps the camera going the way it was already going. Away from
 * us: the chairs become the picture on a job post, the desk drops behind the logo.
 * Towards us: through the button, into the post's picture. Sideways: the hand
 * pulls the next page in. Up: with the rocket. So a scene often holds the one
 * before it, or the one after it, and `Film` only says which one leads.
 *
 * `times` lists the moments to draw, one per rendered frame, when they are not
 * simply 0, 1, 2…: scripts/film.mjs samples between frames for its motion blur.
 */
export const Film: React.FC<{ times?: number[] }> = ({ times }) => {
  const n = useCurrentFrame();
  const f = times ? times[n] : n;
  const { W } = useLay();
  const s = swing(f);
  // The laptop slides in over the phone, which moves a little slower; the edge between them is soft.
  const LAG = 0.8;
  const soft = W * (1 - LAG) * s * (1 - ease(s, 0.72, 1, (t) => t));
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>
      {f < PAIN_IN && <Hook f={f} />}
      {f >= PAIN_IN && f < TURN_IN && <Pain f={f} />}
      {f >= TURN_IN && f < TURN_OUT && <Turn f={f} />}
      {f >= TURN_OUT && f < STEPS_OUT && <Steps f={f} />}
      {f >= CLOUDS_PART && <End f={f} />}
      {f >= STEPS_OUT && s < 1 && (
        <AbsoluteFill style={{ transform: `translateX(${-s * W * LAG}px)` }}>
          <Phone f={f} />
        </AbsoluteFill>
      )}
      {s > 0 && f < CLOUDS_GONE && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - s) * W}px)`, maskImage: soft > 0.5 ? `linear-gradient(90deg, transparent 0px, #000 ${soft.toFixed(1)}px)` : undefined }}>
          <Launch f={f} />
        </AbsoluteFill>
      )}
      <Sweep f={f} />
    </AbsoluteFill>
  );
};
