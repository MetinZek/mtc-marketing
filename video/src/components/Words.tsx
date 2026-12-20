import React from "react";
import { useVideoConfig } from "remotion";
import { C } from "../config";
import { enter, exitP, INTER, lerp } from "../theme";

/**
 * Kinetic headline: words rise in one after another (4-frame offset),
 * leave together, faster than they came in.
 */
export const Words: React.FC<{
  frame: number;
  lines: string[][];
  start: number;
  exitAt: number;
  size?: number;
  accent?: string;
  accentColor?: string;
  color?: string;
  offset?: number;
}> = ({ frame, lines, start, exitAt, size = 104, accent, accentColor = C.red, color = C.ink, offset = 4 }) => {
  const { fps } = useVideoConfig();
  const out = exitP(frame, exitAt);
  let i = 0;
  return (
    <div
      style={{
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "-0.045em",
        lineHeight: 1.04,
        color,
        textAlign: "center",
        whiteSpace: "nowrap",
        opacity: 1 - out,
        transform: `translateY(${-24 * out}px)`,
        filter: `blur(${8 * out}px)`,
      }}
    >
      {lines.map((line, li) => (
        <div key={li}>
          {line.map((w) => {
            const p = enter(frame, fps, start + i++ * offset);
            return (
              <span
                key={w + li}
                style={{
                  display: "inline-block",
                  margin: `0 ${size * 0.12}px`,
                  opacity: Math.min(1, p * 1.4),
                  transform: `translateY(${lerp(size * 0.45, 0, p)}px)`,
                  filter: `blur(${Math.max(0, (1 - p) * 10)}px)`,
                  color: w === accent ? accentColor : undefined,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
