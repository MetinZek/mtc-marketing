import React from "react";
import { Composition } from "remotion";
import { LaunchMain } from "./launch/Main";
import { L_TOTAL } from "./launch/config";

export const Root: React.FC = () => (
  <>
    <Composition id="MTC-Launch-16x9" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false, blur: true }} />
    <Composition id="MTC-Launch-9x16" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false, blur: true }} />
  </>
);
