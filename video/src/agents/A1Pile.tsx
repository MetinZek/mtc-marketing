import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { At, Camera } from "../components/Layout";
import { Words } from "../components/Words";
import { drift, enter, exitP, lerp, prog } from "../theme";
import { Canvas, Counter, countValue, TaskCard, useTall } from "./components";
import { A, A_COPY } from "./config";

// Where each card lands in the pile (canvas units from center).
const PILE = [
  { x: -50, y: 346, r: -2.5 },
  { x: 40, y: 294, r: 3 },
  { x: -70, y: 242, r: -3.5 },
  { x: 30, y: 190, r: 2 },
  { x: -30, y: 138, r: -2 },
  { x: 60, y: 86, r: 3.5 },
  { x: -55, y: 34, r: -3 },
  { x: 25, y: -18, r: 2.5 },
  { x: -10, y: -70, r: -1.5 },
];

export const A1Pile: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = exitP(f, 142);
  const tall = useTall();

  const value = countValue(f, 14, 0, A_COPY.openTasks);
  const glow = prog(f, 14, 74);
  const counterIn = enter(f, fps, 10);

  return (
    <Canvas>
      <Camera push={prog(f, 0, 160) * 0.06}>
        <div style={{ position: "absolute", opacity: 1 - out, transform: `translateY(${out * 40}px)`, filter: `blur(${out * 6}px)` }}>
          {/* The pile: cards drop with overshoot, staggered */}
          {A_COPY.tasks.map((t, i) => {
            const p = enter(f, fps, 4 + i * 6, 12);
            const s = PILE[i];
            return (
              <At
                key={t}
                x={s.x + drift(f, 2, 200, i * 30)}
                y={s.y + lerp(-260, 0, p)}
                style={{ opacity: Math.min(1, p * 2), transform: `translate(-50%, -50%) rotate(${s.r * Math.min(1.2, p)}deg)` }}
              >
                <TaskCard label={t} />
              </At>
            );
          })}
          {/* Counter with a soft red glow */}
          <At x={300} y={-170} style={{ opacity: Math.min(1, counterIn * 1.5), transform: `translate(-50%, -50%) scale(${lerp(0.8, 1, counterIn)})` }}>
            <Counter value={value} glow={glow} />
          </At>
        </div>
        <At y={tall ? -560 : -345}>
          <Words frame={f} lines={A_COPY.hook} start={40} exitAt={142} size={tall ? 108 : 92} color={A.text} offset={5} />
        </At>
      </Camera>
    </Canvas>
  );
};
