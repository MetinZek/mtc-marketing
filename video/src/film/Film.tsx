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
import { Phone, swing } from "./Phone";
import { MATCH, Steps } from "./Steps";
import { Turn, TURN_IN, TURN_OUT } from "./Turn";

/**
 * The hiring story, animated: one shot after another on the clock in time.ts.
 * Every handover sits in the middle of a camera rush and keeps going the way it was
 * already going. Away from us: the chairs become the picture on a job post, the desk
 * drops behind the logo. Towards us: through the button. Round: the hand pulls the
 * next step in. Into a flower and out of it again on a phone, across to the laptop,
 * up with the rocket. So a scene often holds the one before it, or the one after it,
 * and `Film` only says which one leads.
 *
 * `times` lists the moments to draw, one per rendered frame, when they are not
 * simply 0, 1, 2…: scripts/film.mjs samples between frames for its motion blur.
 */
export const Film: React.FC<{ times?: number[] }> = ({ times }) => {
  const n = useCurrentFrame();
  const f = times ? times[n] : n;
  const { W, H } = useLay();
  // The whip from the phone to the laptop dips and leans on its way. The laptop comes in over the phone, with a soft edge.
  const s = swing(f);
  const arc = Math.sin(Math.PI * s);
  const LAG = 0.84;
  const soft = W * (1 - LAG) * s * (1 - ease(s, 0.72, 1, (t) => t));
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>
      {f < PAIN_IN && <Hook f={f} />}
      {f >= PAIN_IN && f < TURN_IN && <Pain f={f} />}
      {f >= TURN_IN && f < TURN_OUT && <Turn f={f} />}
      {f >= TURN_OUT && f < MATCH + 4 && <Steps f={f} />}
      {f >= CLOUDS_PART && <End f={f} />}
      {f >= MATCH - 4 && f < CLOUDS_GONE && (
        <AbsoluteFill style={{ transform: arc > 0 ? `translateY(${(-0.03 * H * arc).toFixed(3)}px) rotate(${(-1.6 * arc).toFixed(4)}deg) scale(${(1 + 0.14 * arc).toFixed(5)})` : undefined }}>
          {s < 1 && (
            <AbsoluteFill style={{ transform: `translateX(${(-s * W * LAG).toFixed(3)}px)` }}>
              <Phone f={f} />
            </AbsoluteFill>
          )}
          {s > 0 && (
            <AbsoluteFill style={{ overflow: s < 1 ? "hidden" : undefined, transform: `translateX(${((1 - s) * W).toFixed(3)}px)`, maskImage: soft > 0.5 ? `linear-gradient(90deg, transparent 0px, #000 ${soft.toFixed(1)}px)` : undefined }}>
              <Launch f={f} />
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
