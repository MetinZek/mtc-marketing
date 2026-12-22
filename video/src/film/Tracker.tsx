import React from "react";
import { Check } from "@phosphor-icons/react";
import { interpolateColors } from "remotion";
import { glass, STEPS } from "../design/story/ui";
import { K, TONES } from "../design/tokens";
import { cl, ease, EZ, lerp } from "./kit";

/**
 * MTC's four stages, moving: `p` is where we are (1.4 = between Define and
 * Create). The active colour fades across, numbers turn into checks, and on the
 * vertical cut only the current stage keeps its name.
 */
export const FilmTracker: React.FC<{ p: number; compact?: boolean }> = ({ p, compact = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: 8, borderRadius: 999, ...glass }}>
    {STEPS.map((s, i) => {
      const on = ease(1 - Math.abs(p - i), 0.15, 0.85, EZ.inOut);
      const done = ease(p - i, 0.3, 0.8, EZ.inOut);
      const tone = TONES[s.tone];
      const show = compact ? on : 1;
      const label = interpolateColors(done, [0, 1], [interpolateColors(on, [0, 1], [K.faint, tone.fg]), interpolateColors(on, [0, 1], [K.ink, tone.fg])]);
      return (
        <React.Fragment key={s.n}>
          {i > 0 && (
            <div style={{ width: compact ? 14 : 22, height: 3, borderRadius: 2, background: K.lineStrong, overflow: "hidden" }}>
              <div style={{ width: `${cl(p - i + 1) * 100}%`, height: "100%", background: K.ink, opacity: 0.85 }} />
            </div>
          )}
          <div style={{ position: "relative", display: "flex", alignItems: "center", height: 58, padding: `0 ${lerp(9, 24, show)}px 0 9px`, borderRadius: 999 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                backgroundImage: tone.base,
                boxShadow: "0 10px 22px -10px rgba(0,0,0,0.35)",
                opacity: on,
                transform: `scale(${lerp(0.86, 1, on)})`,
              }}
            />
            <div
              style={{
                position: "relative",
                width: 40,
                height: 40,
                borderRadius: 20,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: K.mistDeep,
                overflow: "hidden",
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: interpolateColors(on, [0, 1], [K.faint, tone.fg]),
              }}
            >
              <div style={{ position: "absolute", inset: 0, backgroundImage: tone.base, opacity: on }} />
              <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.3)", opacity: on }} />
              <div style={{ position: "absolute", inset: 0, background: tone.solid, opacity: done }} />
              <span style={{ position: "relative", opacity: 1 - done, transform: `scale(${1 - 0.4 * done})` }}>{s.n}</span>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})` }}>
                <Check size={21} weight="bold" color="#ffffff" />
              </div>
            </div>
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: `${show.toFixed(4)}fr` }}>
              <div style={{ overflow: "hidden", minWidth: 0, opacity: show, paddingLeft: lerp(0, 10, show) }}>
                <div style={{ fontSize: 23, lineHeight: 1.3, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap", color: label }}>{s.title}</div>
              </div>
            </div>
          </div>
        </React.Fragment>
      );
    })}
  </div>
);
