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
import { Materials, NAMES, ROOM, Screens, Stills } from "./film/Materials";
import { T } from "./film/time";
import { BalkanBee } from "./balkanbee/BalkanBee";
import { T as BEE } from "./balkanbee/time";

const filmLength = ({ props }: { props: { times?: number[] } }) => ({ durationInFrames: props.times?.length ?? T.total });
const beeLength = ({ props }: { props: { times?: number[] } }) => ({ durationInFrames: props.times?.length ?? BEE.total });

export const Root: React.FC = () => (
  <>
    {/* The promo film: the approved storyboard, animated on the client's photos. */}
    <Composition id="MTC-Film-16x9" component={Film} calculateMetadata={filmLength} durationInFrames={T.total} fps={60} width={1920} height={1080} />
    <Composition id="MTC-Film-9x16" component={Film} calculateMetadata={filmLength} durationInFrames={T.total} fps={60} width={1080} height={1920} />
    {/* How we made BalkanBee: a client case for social media. */}
    <Composition id="BalkanBee-9x16" component={BalkanBee} calculateMetadata={beeLength} durationInFrames={BEE.total} fps={60} width={1080} height={1920} />
    {/* The film taken apart, one piece a frame, its photos with a screen in them, and its frames without the hand (scripts/materials.mjs). */}
    <Composition id="MTC-Materials" component={Materials} durationInFrames={NAMES.length} fps={60} width={ROOM.w} height={ROOM.h} defaultProps={{ names: NAMES }} />
    <Composition id="MTC-Screens-16x9" component={Screens} durationInFrames={2} fps={60} width={1672} height={941} />
    <Composition id="MTC-Screens-9x16" component={Screens} durationInFrames={2} fps={60} width={941} height={1672} />
    <Composition id="MTC-Stills-16x9" component={Stills} durationInFrames={T.total} fps={60} width={1920} height={1080} />
    <Composition id="MTC-Stills-9x16" component={Stills} durationInFrames={T.total} fps={60} width={1080} height={1920} />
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
