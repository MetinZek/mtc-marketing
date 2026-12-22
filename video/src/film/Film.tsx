import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { K } from "../design/tokens";
import { INTER } from "../theme";
import { CLOUDS_GONE, CLOUDS_PART, End } from "./End";
import { Hook } from "./Hook";
import { Launch } from "./Launch";
import { Pain, PAIN_IN } from "./Pain";
import { Phone } from "./Phone";
import { Slide, slide } from "./Slide";
import { MATCH, Steps } from "./Steps";
import { T } from "./time";
import { Turn, TURN_OUT } from "./Turn";

/**
 * The hiring story, animated: one shot after another on the clock in time.ts.
 * Every handover sits in the middle of a move and keeps going the way it was already
 * going. Away from us: the chairs become the picture on a job post, the desk backs off
 * and the logo lands the move. Towards us: through the button. Across: the hand pulls the
 * next step in. Into a flower and out of it again on a phone, across to the laptop, up
 * with the rocket. So a scene often holds the one before it, or the one after it, and
 * `Film` only says which one leads.
 *
 * `times` lists the moments to draw, one per rendered frame, when they are not
 * simply 0, 1, 2…: scripts/film.mjs samples between frames for its motion blur.
 */
export const Film: React.FC<{ times?: number[] }> = ({ times }) => {
  const n = useCurrentFrame();
  const f = times ? times[n] : n;
  // A hard cut from the desk to the logo. The samples of one frame must not fall on both sides of it.
  const cut = Math.round(f) >= T.logo;
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>
      {f < PAIN_IN && <Hook f={f} />}
      {f >= PAIN_IN && !cut && <Pain f={f} />}
      {cut && f < TURN_OUT && <Turn f={f} />}
      {f >= TURN_OUT && f < MATCH + 4 && <Steps f={f} />}
      {f >= CLOUDS_PART && <End f={f} />}
      {f >= MATCH - 4 && f < CLOUDS_GONE && <Slide s={slide(f)} from={<Phone f={f} />} to={<Launch f={f} />} />}
    </AbsoluteFill>
  );
};
