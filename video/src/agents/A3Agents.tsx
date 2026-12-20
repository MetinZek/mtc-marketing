import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Canvas } from "./components";
import { Dashboard } from "./Dashboard";

/** Scene 3 · Agents kick in: prompt, Run, agent cards one by one. */
export const A3Agents: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Canvas>
      <Dashboard t={f} fps={fps} />
    </Canvas>
  );
};
