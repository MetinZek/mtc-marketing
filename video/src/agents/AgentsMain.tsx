import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { A1Pile } from "./A1Pile";
import { A2Grind, T2 } from "./A2Grind";
import { A3Agents } from "./A3Agents";
import { A4Payoff } from "./A4Payoff";
import { A5Logo } from "./A5Logo";
import { DarkBackground } from "./components";
import { A_SCENES, A_TOTAL } from "./config";
import { TD } from "./Dashboard";

const sum = Object.values(A_SCENES).reduce((a, [s, e]) => a + (e - s), 0);
if (sum !== A_TOTAL) throw new Error(`Scene lengths add up to ${sum}, expected ${A_TOTAL}`);

const seq = (k: keyof typeof A_SCENES) => ({ from: A_SCENES[k][0], durationInFrames: A_SCENES[k][1] - A_SCENES[k][0] });

const G = A_SCENES.grind[0];
const S3 = A_SCENES.agents[0];

// Sound effects at the exact frames of the actions they belong to.
const CLICKS = [G + T2.copy, G + T2.paste, G + T2.inbox, S3 + TD.click1, S3 + TD.run];
const KEYS = Array.from({ length: Math.floor((TD.typeB - TD.typeA) / 4) }, (_, i) => S3 + TD.typeA + i * 4);
const TICKS = [0, 1, 2, 3].map((i) => S3 + TD.done(i));

const Sfx: React.FC<{ at: number[]; src: string; volume: number }> = ({ at, src, volume }) => (
  <>
    {at.map((f, i) => (
      <Sequence key={`${src}-${i}`} from={f} durationInFrames={40} layout="none">
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

export const AgentsMain: React.FC = () => (
  <AbsoluteFill>
    <DarkBackground />
    <Sequence {...seq("pile")} name="1 · Pile-up"><A1Pile /></Sequence>
    <Sequence {...seq("grind")} name="2 · Copy-paste grind"><A2Grind /></Sequence>
    <Sequence {...seq("agents")} name="3 · Agents kick in"><A3Agents /></Sequence>
    <Sequence {...seq("payoff")} name="4 · Payoff"><A4Payoff /></Sequence>
    <Sequence {...seq("logo")} name="5 · Logo + CTA"><A5Logo /></Sequence>

    <Audio src={staticFile("agents/music.wav")} volume={(f) => interpolate(f, [0, 12, A_TOTAL - 50, A_TOTAL], [0, 0.85, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    <Sfx at={CLICKS} src="agents/click.wav" volume={0.55} />
    <Sfx at={KEYS} src="agents/key.wav" volume={0.22} />
    <Sfx at={TICKS} src="agents/tick.wav" volume={0.4} />
  </AbsoluteFill>
);
