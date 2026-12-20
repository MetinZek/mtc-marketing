import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { At } from "../components/Layout";
import { Words } from "../components/Words";
import { Canvas, useTall } from "./components";
import { A, A_COPY } from "./config";
import { Dashboard, TD } from "./Dashboard";

const OFFSET = 320; // scene 3 length: the board continues where it left off

/** Scene 4 · Payoff: checkmark cascade, counter 200 → 0, pull back, "Zero busywork." */
export const A4Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f + OFFSET;
  const tall = useTall();
  return (
    <Canvas>
      <Dashboard t={t} fps={fps} />
      <At y={tall ? 560 : 372}>
        <Words frame={t} lines={A_COPY.payoff} start={TD.headline} exitAt={TD.headlineExit} size={tall ? 104 : 88} color={A.text} accent="busywork." accentColor={A.green} />
      </At>
    </Canvas>
  );
};
