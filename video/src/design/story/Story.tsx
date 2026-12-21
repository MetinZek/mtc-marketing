import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES } from "./scenes";

/** The storyboard: frame n shows beat n + 1 (the same scenes in 16:9 and 9:16). */
export const Story: React.FC = () => {
  const f = useCurrentFrame();
  const Scene = SCENES[Math.min(SCENES.length - 1, Math.max(0, f))];
  return <Scene />;
};
