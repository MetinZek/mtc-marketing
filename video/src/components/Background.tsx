import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SCENES } from "../config";
import { EASE } from "../theme";

/**
 * Soft white ground with two slow glows. Warm (stress) while the problem is
 * on screen, MTC blue from the fix onwards.
 */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [SCENES.fix[0] - 20, SCENES.fix[0] + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE.inOut,
  });
  const warm = `rgba(255, 120, 80, ${0.16 * (1 - t)})`;
  const blue = `rgba(43, 120, 255, ${0.2 * t})`;
  const ax = 30 + Math.sin(f / 240) * 8;
  const ay = 28 + Math.cos(f / 300) * 6;
  const bx = 72 + Math.cos(f / 260) * 8;
  const by = 74 + Math.sin(f / 280) * 6;
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(45% 45% at ${ax}% ${ay}%, ${warm}, transparent 70%),
            radial-gradient(45% 45% at ${ax}% ${ay}%, ${blue}, transparent 70%),
            radial-gradient(50% 50% at ${bx}% ${by}%, ${warm}, transparent 70%),
            radial-gradient(50% 50% at ${bx}% ${by}%, ${blue}, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};
