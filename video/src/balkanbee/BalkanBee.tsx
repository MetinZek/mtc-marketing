import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { End } from "./End";
import { ALL_YELLOW, Ideas } from "./Ideas";
import { Shown } from "./Shown";

/**
 * How we made BalkanBee, in 20 seconds: the idea, the logo, the colours, the app and the
 * brand out in the city. What ends one scene always starts the next: a full stop, a colour,
 * a card, an app icon.
 *
 * `times` lists the moments to draw, one per rendered frame, when they are not simply
 * 0, 1, 2…: scripts/film.mjs samples between frames for its motion blur.
 */
export const BalkanBee: React.FC<{ times?: number[] }> = ({ times }) => {
  const n = useCurrentFrame();
  const f = times ? times[n] : n;
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden" }}>
      {f < ALL_YELLOW ? <Ideas f={f} /> : <Shown f={f} />}
      <End f={f} />
    </AbsoluteFill>
  );
};
