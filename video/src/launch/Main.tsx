import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { SafeZones } from "../components/Layout";
import { L_SCENES, L_TOTAL } from "./config";
import { S1Hook } from "./S1Hook";
import { S2Brief } from "./S2Brief";
import { S3Mtc } from "./S3Mtc";
import { S4Work } from "./S4Work";
import { S5End } from "./S5End";

const sum = Object.values(L_SCENES).reduce((a, [s, e]) => a + (e - s), 0);
if (sum !== L_TOTAL) throw new Error(`Scene lengths add up to ${sum}, expected ${L_TOTAL}`);

const seq = (k: keyof typeof L_SCENES) => ({ from: L_SCENES[k][0], durationInFrames: L_SCENES[k][1] - L_SCENES[k][0] });

export type LaunchProps = { safe: boolean; blur: boolean };

const Scenes: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Sequence {...seq("hook")} name="1 · Hook"><S1Hook /></Sequence>
    <Sequence {...seq("brief")} name="2 · Brief + Publish"><S2Brief /></Sequence>
    <Sequence {...seq("mtc")} name="3 · MTC"><S3Mtc /></Sequence>
    <Sequence {...seq("work")} name="4 · Work"><S4Work /></Sequence>
    <Sequence {...seq("end")} name="5 · Tagline + logo"><S5End /></Sequence>
  </AbsoluteFill>
);

export const LaunchMain: React.FC<LaunchProps> = ({ safe, blur }) => (
  <AbsoluteFill>
    {/* Real camera motion blur on every move, like the reference. */}
    {blur ? (
      <CameraMotionBlur shutterAngle={180} samples={6}>
        <Scenes />
      </CameraMotionBlur>
    ) : (
      <Scenes />
    )}
    {safe && <SafeZones />}
  </AbsoluteFill>
);
