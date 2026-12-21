import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SafeZones } from "../components/Layout";
import { Brand, Widget } from "./Brand";
import { T } from "./config";
import { Device } from "./Device";
import { End } from "./End";
import { Inbox } from "./Inbox";
import { Share } from "./Share";

/** "Hire less. Grow more." — 20 s, 60 fps, 16:9 and 9:16. */
export const HireMain: React.FC<{ safe?: boolean }> = ({ safe = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {f < T.cutA && <Inbox f={f} />}
      {f >= T.cutA && f < T.cutB && <Brand f={f} />}
      {f >= T.cutB && f < T.cutC && <Widget f={f} />}
      {f >= T.cutC && f < T.cutD + 14 && <Device f={f} />}
      {f >= T.cutD - 4 && f < T.wash + 26 && <Share f={f} />}
      {f >= T.wash && <End f={f} />}
      {safe && <SafeZones />}
    </AbsoluteFill>
  );
};
