import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { Background } from "./components/Background";
import { SafeZones } from "./components/Layout";
import { FPS, SCENES, TOTAL } from "./config";
import { S1Hook } from "./scenes/S1Hook";
import { S2Problem } from "./scenes/S2Problem";
import { S3Fix } from "./scenes/S3Fix";
import { S4Work } from "./scenes/S4Work";
import { S5Logo } from "./scenes/S5Logo";
import { AgentsMain } from "./agents/AgentsMain";
import { A_TOTAL } from "./agents/config";

const sum = Object.values(SCENES).reduce((a, [s, e]) => a + (e - s), 0);
if (sum !== TOTAL) throw new Error(`Scene lengths add up to ${sum}, expected ${TOTAL}`);

type Props = { safe: boolean };

const seq = (k: keyof typeof SCENES) => ({ from: SCENES[k][0], durationInFrames: SCENES[k][1] - SCENES[k][0] });

export const Main: React.FC<Props> = ({ safe }) => (
  <AbsoluteFill>
    <Background />
    <Sequence {...seq("hook")} name="1 · Hook"><S1Hook /></Sequence>
    <Sequence {...seq("problem")} name="2 · Problem"><S2Problem /></Sequence>
    <Sequence {...seq("fix")} name="3 · MTC fix"><S3Fix /></Sequence>
    <Sequence {...seq("work")} name="4 · Work"><S4Work /></Sequence>
    <Sequence {...seq("logo")} name="5 · Logo + CTA"><S5Logo /></Sequence>
    {safe && <SafeZones />}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="MTC-Landscape" component={Main} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} defaultProps={{ safe: false }} />
    <Composition id="MTC-Vertical" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ safe: false }} />
    {/* Unpile SaaS launch video (launch-motion skill): master + cutdowns */}
    <Composition id="Agents-16x9" component={AgentsMain} durationInFrames={A_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Agents-1x1" component={AgentsMain} durationInFrames={A_TOTAL} fps={60} width={1080} height={1080} />
    <Composition id="Agents-9x16" component={AgentsMain} durationInFrames={A_TOTAL} fps={60} width={1080} height={1920} />
  </>
);
