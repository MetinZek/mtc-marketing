import React from "react";
import { Composition } from "remotion";
import { LaunchMain } from "./launch/Main";
import { L_TOTAL } from "./launch/config";
import { TeamMain } from "./team/Main";
import { TOTAL } from "./team/config";

export const Root: React.FC = () => (
  <>
    {/* "Your creative team": the hiring story (current). */}
    <Composition id="MTC-Team-16x9" component={TeamMain} durationInFrames={TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false }} />
    <Composition id="MTC-Team-9x16" component={TeamMain} durationInFrames={TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false }} />
    {/* The earlier portfolio launch film. */}
    <Composition id="MTC-Launch-16x9" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false, blur: true }} />
    <Composition id="MTC-Launch-9x16" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false, blur: true }} />
  </>
);
