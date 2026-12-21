import React from "react";
import { Composition } from "remotion";
import { LaunchMain } from "./launch/Main";
import { L_TOTAL } from "./launch/config";
import { HireMain } from "./hire/Main";
import { TOTAL } from "./hire/config";

export const Root: React.FC = () => (
  <>
    {/* "Hire less. Grow more.": the hiring story, in the reference film's style. */}
    <Composition id="MTC-Hire-16x9" component={HireMain} durationInFrames={TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false }} />
    <Composition id="MTC-Hire-9x16" component={HireMain} durationInFrames={TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false }} />
    {/* The earlier portfolio launch film. */}
    <Composition id="MTC-Launch-16x9" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false, blur: true }} />
    <Composition id="MTC-Launch-9x16" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false, blur: true }} />
  </>
);
