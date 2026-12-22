import React from "react";
import { Composition } from "remotion";
import { LaunchMain } from "./launch/Main";
import { L_TOTAL } from "./launch/config";
import { HireMain } from "./hire/Main";
import { TOTAL } from "./hire/config";
import { StyleA } from "./design/StyleA";
import { StyleB } from "./design/StyleB";
import { Story } from "./design/story/Story";
import { Film } from "./film/Film";
import { T } from "./film/time";

const filmLength = ({ props }: { props: { times?: number[] } }) => ({ durationInFrames: props.times?.length ?? T.total });

export const Root: React.FC = () => (
  <>
    {/* The promo film: the approved storyboard, animated on the client's photos. */}
    <Composition id="MTC-Film-16x9" component={Film} calculateMetadata={filmLength} durationInFrames={T.total} fps={60} width={1920} height={1080} />
    <Composition id="MTC-Film-9x16" component={Film} calculateMetadata={filmLength} durationInFrames={T.total} fps={60} width={1080} height={1920} />
    {/* Design boards: each frame is one designed key frame (16:9) to approve before animating. */}
    <Composition id="Story-16x9" component={Story} durationInFrames={10} fps={60} width={1920} height={1080} />
    <Composition id="Story-9x16" component={Story} durationInFrames={10} fps={60} width={1080} height={1920} />
    <Composition id="Design-A" component={StyleA} durationInFrames={3} fps={60} width={1920} height={1080} />
    <Composition id="Design-B" component={StyleB} durationInFrames={3} fps={60} width={1920} height={1080} />
    {/* "Hire less. Grow more.": the hiring story, in the reference film's style. */}
    <Composition id="MTC-Hire-16x9" component={HireMain} durationInFrames={TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false }} />
    <Composition id="MTC-Hire-9x16" component={HireMain} durationInFrames={TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false }} />
    {/* The earlier portfolio launch film. */}
    <Composition id="MTC-Launch-16x9" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1920} height={1080} defaultProps={{ safe: false, blur: true }} />
    <Composition id="MTC-Launch-9x16" component={LaunchMain} durationInFrames={L_TOTAL} fps={60} width={1080} height={1920} defaultProps={{ safe: false, blur: true }} />
  </>
);
