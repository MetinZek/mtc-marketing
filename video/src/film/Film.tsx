import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLay } from "../design/story/lay";
import { K } from "../design/tokens";
import { INTER } from "../theme";
import { End } from "./End";
import { Hook } from "./Hook";
import { Smear, speed } from "./kit";
import { CLOUDS_GONE, CLOUDS_PART, Launch } from "./Launch";
import { Pain } from "./Pain";
import { Phone, swing } from "./Phone";
import { MATCH, Steps, STEPS_IN } from "./Steps";
import { T } from "./time";
import { Turn } from "./Turn";

/**
 * The hiring story, animated: one shot after another on the clock in time.ts.
 * Shots overlap where one hands over to the next (a circle opening, a whip pan,
 * a shared close-up), so the camera never seems to stop.
 *
 * `times` lists the moments to draw, one per rendered frame, when they are not
 * simply 0, 1, 2…: scripts/film.mjs samples between frames for its motion blur.
 */
export const Film: React.FC<{ times?: number[] }> = ({ times }) => {
  const n = useCurrentFrame();
  const f = times ? times[n] : n;
  const { W } = useLay();
  const s = swing(f);
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>
      {f < T.pain && <Hook f={f} />}
      {f >= T.pain && f < T.logo + 14 && <Pain f={f} />}
      {f >= T.logo - 14 && f < STEPS_IN + 32 && <Turn f={f} />}
      {f >= STEPS_IN - 4 && f < MATCH + 4 && <Steps f={f} />}
      {f >= CLOUDS_PART && <End f={f} />}
      {f >= MATCH - 5 && f < CLOUDS_GONE && (
        <Smear bx={speed(swing, f) * W * 0.28}>
          {s < 1 && (
            <AbsoluteFill style={{ transform: `translateX(${-s * W}px)` }}>
              <Phone f={f} />
            </AbsoluteFill>
          )}
          {s > 0 && (
            <AbsoluteFill style={{ transform: `translateX(${(1 - s) * W}px)` }}>
              <Launch f={f} />
            </AbsoluteFill>
          )}
        </Smear>
      )}
    </AbsoluteFill>
  );
};
