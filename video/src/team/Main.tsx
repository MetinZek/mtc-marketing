import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLayout, SafeZones } from "../components/Layout";
import { cursorAt } from "../components/Cursor";
import { CTA, HEADS, K, SCENES, TOTAL } from "./config";
import { geoFor, Geo } from "./geo";
import { Bg, Cam } from "./Bg";
import { Header } from "./Header";
import { Inbox } from "./Inbox";
import { cursorKeys, Roles } from "./Roles";
import { Project } from "./Project";
import { Finale } from "./Finale";
import { ease, spline, useMeasure, wave } from "./kit";

const sum = Object.values(SCENES).reduce((a, [s, e]) => a + (e - s), 0);
if (sum !== TOTAL) throw new Error(`Scene lengths add up to ${sum}, expected ${TOTAL}`);

type Keys = [number, number][];
const CAM: Record<"wide" | "tall", { s: Keys; fx: Keys; fy: Keys }> = {
  wide: {
    s: [[0, 1], [170, 1.045], [228, 1], [460, 1.035], [532, 1], [604, 1.3], [642, 1.285], [718, 1], [840, 1.035], [960, 0.93], [1026, 0.94], [1200, 1.07]],
    fx: [[0, 0], [544, 0], [604, 150], [642, 175], [718, 0], [1200, 0]],
    fy: [[0, 0], [180, 20], [228, 10], [540, 10], [604, -60], [642, -56], [718, 20], [840, 30], [960, 50], [1026, 40], [1200, 30]],
  },
  tall: {
    s: [[0, 1], [170, 1.04], [228, 1], [460, 1.03], [532, 1], [604, 1.14], [642, 1.13], [718, 1], [840, 1.03], [960, 0.95], [1026, 0.96], [1200, 1.06]],
    fx: [[0, 0], [544, 0], [604, 40], [642, 55], [718, 0], [1200, 0]],
    fy: [[0, 0], [180, 10], [228, 0], [540, 0], [604, -110], [642, -104], [718, 0], [840, 10], [960, 30], [1026, 20], [1200, 0]],
  },
};

/**
 * One continuous camera for the whole film: splined keys (speed never drops to
 * zero between moves), a soft follow of the hand in scene 2, and a constant
 * micro-drift on top.
 */
const camAt = (f: number, g: Geo): Cam => {
  const c = g.v ? CAM.tall : CAM.wide;
  const follow = ease(f, 300, 336) * (1 - ease(f, 456, 492));
  const hx = follow > 0 ? cursorAt(f - 8, cursorKeys(g)).x : 0;
  return {
    s: spline(f, c.s),
    fx: spline(f, c.fx) + hx * 0.05 * follow + wave(f, 400, 3, 0.2),
    fy: spline(f, c.fy) + wave(f, 330, 2.5, 0.6),
    rot: wave(f, 480, 0.12),
  };
};

export type TeamProps = { safe: boolean };

export const TeamMain: React.FC<TeamProps> = ({ safe }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const g = geoFor(lay.v);
  const P = g.pill;
  const measured = useMeasure([
    ...HEADS.flatMap((h) => h.lines.map((l) => ({ text: l, font: `800 ${P.font}px "Inter Tight"`, ls: -0.02 * P.font }))),
    { text: CTA.label, font: '700 28px "Inter"' },
    { text: CTA.url, font: '600 28px "Inter"' },
  ]);
  if (!measured) return <AbsoluteFill style={{ background: K.bg1 }} />;
  let n = 0;
  const lineW = HEADS.map((h) => Math.max(...h.lines.map(() => measured[n++])));
  const ctaW = [measured[n], measured[n + 1]];
  const cam = camAt(f, g);

  return (
    <AbsoluteFill style={{ background: K.bg1, overflow: "hidden" }}>
      <Bg f={f} cam={cam} bloom={ease(f, 1060, 1150)} />
      <div
        style={{
          position: "absolute",
          left: lay.cx,
          top: lay.cy,
          width: 0,
          height: 0,
          transform: `scale(${lay.s * cam.s}) rotate(${cam.rot}deg) translate(${-cam.fx}px, ${-cam.fy}px)`,
        }}
      >
        <Inbox f={f} g={g} />
        <Project f={f} g={g} />
        <Roles f={f} g={g} />
        <Finale f={f} g={g} ctaW={ctaW} />
        <Header f={f} g={g} lineW={lineW} />
      </div>
      {safe && <SafeZones />}
    </AbsoluteFill>
  );
};
