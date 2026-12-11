/**
 * Gradients and patterns shared by every drawing on the page (the food, the
 * bottles and the box). Rendered once, invisibly, near the top of the page;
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

/** Fill colours of the five sauces: body of the bottle, and the sauce itself. */
export const SAUCE_COLORS = {
  ketchup: {
    sauce: "#bf2417",
    light: "#ff8a74",
    dark: "#7c0f08",
    body: ["#e5412d", "#c4231a", "#86110b"],
    cap: "#b51b10",
    capDark: "#7c0f08",
  },
  mayo: {
    sauce: "#f8f2df",
    light: "#ffffff",
    dark: "#cbbf9b",
    body: ["#fffdf6", "#f1ead6", "#c9bfa3"],
    cap: "#1f3b61",
    capDark: "#0b1a2e",
  },
  tartar: {
    sauce: "#eef0d4",
    light: "#ffffff",
    dark: "#b9bd8d",
    body: ["#f4f6e2", "#e2e6c3", "#b3b98a"],
    cap: "#4b8a34",
    capDark: "#2c5a1c",
  },
  spicy: {
    sauce: "#ee8237",
    light: "#ffc28c",
    dark: "#a64a12",
    body: ["#f69a4c", "#e7742a", "#a84b12"],
    cap: "#c9531a",
    capDark: "#86330b",
  },
  chilli: {
    sauce: "#dc4a22",
    light: "#ff9a6e",
    dark: "#8d1f0a",
    body: ["#f0683c", "#d6401d", "#8f1c0a"],
    cap: "#a61b0e",
    capDark: "#650d05",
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
        {/* ---- Bread -------------------------------------------------- */}
        <Linear
          id="hk-bun-side"
          stops={[
            ["0", "#eaa553"],
            ["0.38", "#d4842f"],
            ["1", "#99511a"],
          ]}
        />
        <Linear
          id="hk-bun-side-shine"
          x2="1"
          y2="0"
          stops={[
            ["0", "#ffffff", 0.32],
            ["0.25", "#ffffff", 0.08],
            ["0.7", "#000000", 0],
            ["1", "#4a2205", 0.28],
          ]}
        />
        <Radial
          id="hk-bun-cut"
          cx="46%"
          cy="40%"
          r="58%"
          stops={[
            ["0", "#fbe9c4"],
            ["0.7", "#f2d39b"],
            ["0.92", "#e2b36c"],
            ["1", "#c98a3d"],
          ]}
        />

        {/* ---- Cheese, greens, tomato, pickles, onion ------------------ */}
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
        <Radial
          id="hk-lettuce"
          cx="50%"
          cy="45%"
          r="60%"
          stops={[
            ["0", "#b6d45a"],
            ["0.55", "#86ad2f"],
            ["0.9", "#5d8a1f"],
            ["1", "#4a7418"],
          ]}
        />
        <Linear
          id="hk-lettuce-under"
          stops={[
            ["0", "#6c9a26"],
            ["1", "#3b6214"],
          ]}
        />
        <Radial
          id="hk-tomato-top"
          cx="45%"
          cy="40%"
          r="60%"
          stops={[
            ["0", "#ea7a5c"],
            ["0.5", "#d0452d"],
            ["1", "#a82c1b"],
          ]}
        />
        <Linear
          id="hk-tomato-side"
          stops={[
            ["0", "#cf3322"],
            ["1", "#8a1a0f"],
          ]}
        />
        <Radial
          id="hk-pickle"
          cx="45%"
          cy="40%"
          r="60%"
          stops={[
            ["0", "#e2ec9e"],
            ["0.45", "#b2cc5a"],
            ["0.85", "#7e9f31"],
            ["1", "#5b7d1f"],
          ]}
        />

        <Linear
          id="hk-bottle-gloss"
          x2="1"
          y2="0"
          stops={[
            ["0", "#ffffff", 0],
            ["0.18", "#ffffff", 0.55],
            ["0.3", "#ffffff", 0.08],
            ["0.82", "#000000", 0],
            ["1", "#000000", 0.25],
          ]}
        />
        <Linear
          id="hk-label-shade"
          x2="1"
          y2="0"
          stops={[
            ["0", "#ffffff", 0.16],
            ["0.3", "#ffffff", 0],
            ["0.75", "#000000", 0.05],
            ["1", "#000000", 0.35],
          ]}
        />
        {Object.entries(SAUCE_COLORS).map(([id, c]) => (
          <Linear
            key={id}
            id={`hk-bottle-${id}`}
            x2="1"
            y2="0"
            stops={[
              ["0", c.body[0]],
              ["0.42", c.body[1]],
              ["1", c.body[2]],
            ]}
          />
        ))}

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
        {/* Fine speckle for bread crumb and leaf, kept inside the shape it's applied to. */}
        <filter id="hk-grain-photo" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="2" seed="4" result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0.28  0 0 0 0 0.17  0 0 0 0 0.06  2.6 0 0 0 -1.15"
            result="d"
          />
          <feComposite in="d" in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
