/**
 * Gradients and patterns shared by every drawing on the page (the food and
 * the box). Rendered once, invisibly, near the top of the page;
 * the other SVGs point at these ids.
 */

type Stop = readonly [offset: string, color: string, opacity?: number];

function Linear({
  id,
  stops,
  x2 = "0",
  y2 = "1",
  x1 = "0",
  y1 = "0",
}: {
  id: string;
  stops: Stop[];
  x1?: string;
  y1?: string;
  x2?: string;
  y2?: string;
}) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

function Radial({
  id,
  stops,
  cx = "50%",
  cy = "50%",
  r = "50%",
  fx,
  fy,
}: {
  id: string;
  stops: Stop[];
  cx?: string;
  cy?: string;
  r?: string;
  fx?: string;
  fy?: string;
}) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r} fx={fx} fy={fy}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </radialGradient>
  );
}

/** Colours of the five sauces, for the zigzag on a burger. */
export const SAUCE_COLORS = {
  ketchup: {
    sauce: "#bf2417",
    light: "#ff8a74",
    dark: "#7c0f08",
  },
  mayo: {
    sauce: "#f8f2df",
    light: "#ffffff",
    dark: "#cbbf9b",
  },
  tartar: {
    sauce: "#eef0d4",
    light: "#ffffff",
    dark: "#b9bd8d",
  },
  spicy: {
    sauce: "#ee8237",
    light: "#ffc28c",
    dark: "#a64a12",
  },
  chilli: {
    sauce: "#dc4a22",
    light: "#ff9a6e",
    dark: "#8d1f0a",
  },
} as const;

export function ArtDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        {/* ---- Cheese (the burger's other layers are photos) ------------ */}
        <Linear
          id="hk-cheese"
          x2="0.4"
          y2="1"
          stops={[
            ["0", "#ffe07a"],
            ["0.55", "#fbbf2c"],
            ["1", "#e99a12"],
          ]}
        />
        {/* The paper wall of a loaded fries tray, in the light from above. */}
        <Linear
          id="hk-tray-wall"
          stops={[
            ["0", "#e6e1d6"],
            ["0.5", "#f6f3ec"],
            ["1", "#cfc8b9"],
          ]}
        />

        {/* The black plastic wall of a dip cup, lit from the left. */}
        <Linear
          id="hk-cup-wall"
          x2="1"
          y2="0"
          stops={[
            ["0", "#2b2d30"],
            ["0.25", "#4a4d52"],
            ["0.6", "#161718"],
            ["1", "#0b0b0c"],
          ]}
        />

        {/* ---- Shadows --------------------------------------------------- */}
        <Radial
          id="hk-shadow"
          stops={[
            ["0", "#1a0f05", 0.55],
            ["0.55", "#1a0f05", 0.22],
            ["1", "#1a0f05", 0],
          ]}
        />
        <Radial
          id="hk-shadow-soft"
          stops={[
            ["0", "#0d1117", 0.45],
            ["0.6", "#0d1117", 0.15],
            ["1", "#0d1117", 0],
          ]}
        />
      </defs>
    </svg>
  );
}
