/**
 * Gradients shared by the drawings on the page (the sauce bottles and the
 * box). Rendered once, invisibly, near the top of the page; the other SVGs
 * point at these ids.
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

/** Colours of the three sauce bottles: the body, the cap and the sauce itself. */
export const SAUCE_COLORS = {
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
        {/* ---- Sauce bottles ------------------------------------------- */}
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
