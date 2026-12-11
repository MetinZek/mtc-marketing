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
        <Radial
          id="hk-crown"
          cx="36%"
          cy="26%"
          r="78%"
          fx="34%"
          fy="22%"
          stops={[
            ["0", "#ffd99a"],
            ["0.2", "#f3ae55"],
            ["0.55", "#d57f2c"],
            ["0.85", "#ad5a1b"],
            ["1", "#8a4413"],
          ]}
        />
        <Radial
          id="hk-gloss"
          stops={[
            ["0", "#ffffff", 0.85],
            ["0.45", "#ffffff", 0.28],
            ["1", "#ffffff", 0],
          ]}
        />
        <Linear
          id="hk-crown-base"
          stops={[
            ["0", "#000000", 0],
            ["0.6", "#5b2a08", 0],
            ["1", "#5b2a08", 0.35],
          ]}
        />

        {/* ---- Fish ---------------------------------------------------- */}
        <Radial
          id="hk-fish-top"
          cx="42%"
          cy="36%"
          r="68%"
          fx="38%"
          fy="30%"
          stops={[
            ["0", "#f8c463"],
            ["0.45", "#e59a33"],
            ["0.8", "#c67420"],
            ["1", "#a65a16"],
          ]}
        />
        <Linear
          id="hk-fish-side"
          stops={[
            ["0", "#d1832a"],
            ["0.45", "#b2641d"],
            ["1", "#743810"],
          ]}
        />
        <Linear
          id="hk-fish-side-shade"
          x2="1"
          y2="0"
          stops={[
            ["0", "#3b1a05", 0.32],
            ["0.18", "#3b1a05", 0],
            ["0.4", "#fff1c4", 0.14],
            ["0.78", "#3b1a05", 0],
            ["1", "#3b1a05", 0.4],
          ]}
        />
        <pattern id="hk-crumbs" width="17" height="13" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#ffe2a3" opacity="0.75" />
          <circle cx="11" cy="5" r="1.3" fill="#7a3d0e" opacity="0.6" />
          <circle cx="7" cy="10" r="1.4" fill="#ffd27e" opacity="0.65" />
          <circle cx="15" cy="11" r="1" fill="#6b320a" opacity="0.55" />
          <circle cx="14" cy="1.5" r="0.9" fill="#fff3d2" opacity="0.65" />
          <circle cx="1" cy="8" r="0.8" fill="#8f4b13" opacity="0.5" />
        </pattern>
        <pattern id="hk-pores" width="13" height="9" patternUnits="userSpaceOnUse">
          <ellipse cx="3" cy="3" rx="1.6" ry="0.9" fill="#c8913f" opacity="0.45" />
          <ellipse cx="9.5" cy="6.5" rx="1.2" ry="0.7" fill="#b7802f" opacity="0.4" />
        </pattern>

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
            ["0", "#c3ea78"],
            ["0.55", "#86cc45"],
            ["0.9", "#4f9c2a"],
            ["1", "#3b801f"],
          ]}
        />
        <Linear
          id="hk-lettuce-under"
          stops={[
            ["0", "#5aa532"],
            ["1", "#2c6a17"],
          ]}
        />
        <Radial
          id="hk-tomato-top"
          cx="45%"
          cy="40%"
          r="60%"
          stops={[
            ["0", "#ff8a68"],
            ["0.5", "#ee4c32"],
            ["1", "#c3301e"],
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

        {/* ---- Fried things, shrimp, lemon ------------------------------ */}
        <Radial
          id="hk-batter"
          cx="40%"
          cy="34%"
          r="70%"
          stops={[
            ["0", "#ffd27a"],
            ["0.45", "#efa63c"],
            ["0.85", "#cf7a22"],
            ["1", "#b0601a"],
          ]}
        />
        <Radial
          id="hk-crumb-top"
          cx="42%"
          cy="36%"
          r="66%"
          stops={[
            ["0", "#f2a24e"],
            ["0.5", "#d9762c"],
            ["1", "#a84d18"],
          ]}
        />
        <Linear
          id="hk-shrimp"
          x2="0.3"
          y2="1"
          stops={[
            ["0", "#ffb27c"],
            ["0.4", "#f4793f"],
            ["1", "#c8452a"],
          ]}
        />
        <Radial
          id="hk-lemon"
          cx="50%"
          cy="70%"
          r="70%"
          stops={[
            ["0", "#fff7cf"],
            ["0.6", "#fbe98c"],
            ["1", "#f2d250"],
          ]}
        />
        <Linear
          id="hk-rind"
          stops={[
            ["0", "#ffe14a"],
            ["0.6", "#f4c414"],
            ["1", "#c99406"],
          ]}
        />
        <Linear
          id="hk-ring"
          stops={[
            ["0", "#f2b54a"],
            ["0.5", "#d98a2b"],
            ["1", "#a65b18"],
          ]}
        />

        {/* ---- Plastic tubs and bottles -------------------------------- */}
        <Linear
          id="hk-tub-front"
          x2="1"
          y2="0"
          stops={[
            ["0", "#ffffff", 0.5],
            ["0.12", "#ffffff", 0.22],
            ["0.5", "#ffffff", 0.08],
            ["0.88", "#ffffff", 0.2],
            ["1", "#ffffff", 0.45],
          ]}
        />
        <Linear
          id="hk-tub-back"
          stops={[
            ["0", "#ffffff", 0.3],
            ["1", "#dfe3e8", 0.18],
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
      </defs>
    </svg>
  );
}
