import { LOGO_PATHS } from "../Logo";
import {
  BOX,
  FLOOR_SIZE,
  OPENING,
  VIEW,
  faces,
  flap,
  floorMatrix,
  lid,
  matrixString,
  poly,
  wallMatrix,
  type Matrix,
} from "../../_lib/box-geometry";

/**
 * HOOK's takeaway box as they pack it: brown kraft card, one big
 * compartment lined with HOOK's newspaper, which stands up at the back and
 * spills over the front left; the logo printed on the front and "TAKE ME
 * NOW" inside the lid. Drawn in two sheets so the food sits between them:
 * BoxBack (lid when open, walls, liner) and BoxFront (front wall, rims, the
 * paper flap, the glow when something is dragged over, the lid when shut).
 */

const VB = `0 0 ${VIEW.w} ${VIEW.h}`;
const INK = "#26282b";
const PAPER = "#f2eee4";
const NAVY = "#142b49";
const AMBER = "#f4a915";

function Logo({
  x,
  y,
  s,
  top = NAVY,
  bottom = AMBER,
}: {
  x: number;
  y: number;
  s: number;
  top?: string;
  bottom?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-2.3 -4)`}>
      <path fill={top} d={LOGO_PATHS.hook} />
      <g fill={bottom}>
        <path d={LOGO_PATHS.fish} />
        <path d={LOGO_PATHS.chips} />
      </g>
      <path
        d={LOGO_PATHS.glyph}
        fill="none"
        stroke={bottom}
        strokeWidth={6.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={LOGO_PATHS.eye[0]}
        cy={LOGO_PATHS.eye[1]}
        r={LOGO_PATHS.eye[2]}
        fill="none"
        stroke={bottom}
        strokeWidth={3.4}
      />
    </g>
  );
}

const news = { fontFamily: "var(--font-news)" } as const;

/** One tile of HOOK's newspaper, in flat paper units (u across, v down). */
function NewsTile() {
  const lines = (x: number, y0: number, y1: number, seed: number, w = 70) => {
    const out = [];
    for (let y = y0, i = 0; y < y1; y += 5.6, i++) {
      const short = (i + seed) % 7 === 6;
      out.push(<rect key={`${x}-${y}`} x={x} y={y} width={short ? w * 0.55 : w} height="2" rx="1" />);
    }
    return out;
  };
  return (
    <g fill={INK}>
      <g transform="translate(10 10)">
        <rect width="16" height="62" />
        <rect x="20" width="16" height="44" />
        <text x="-58" y="12" fontSize="13" fill={PAPER} transform="rotate(-90)" style={news}>
          EAT!
        </text>
        <text x="-44" y="32" fontSize="12" fill={PAPER} transform="rotate(-90)" style={news}>
          ENJOY!
        </text>
      </g>
      <text x="58" y="34" fontSize="27" style={news} letterSpacing="1">
        FISH CHIPS
      </text>
      <rect x="58" y="40" width="148" height="2" />
      <g opacity="0.5">
        {lines(58, 48, 126, 1, 68)}
        {lines(134, 48, 100, 4, 72)}
        {lines(10, 82, 200, 2, 40)}
      </g>
      <rect x="134" y="104" width="76" height="40" rx="2" />
      <text x="140" y="121" fontSize="10" fill={PAPER} style={news}>
        FIRST FISH AND CHIPS
      </text>
      <text x="141" y="139" fontSize="18" fill={PAPER} style={news}>
        IN TOWN #1
      </text>
      <rect x="214" y="8" width="22" height="108" fill="none" stroke={INK} strokeWidth="1.6" />
      <text x="-110" y="231" fontSize="14" transform="rotate(-90)" style={news}>
        049-61-61-13
      </text>
      <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" opacity="0.85">
        <path d="M66 178c16-22 48-26 72-6l18-13-5 19 5 19-18-13c-24 19-56 15-72-6Z" />
        <circle cx="88" cy="173" r="3" fill={INK} />
        <path d="M100 160c4 8 4 18 0 26" />
      </g>
      <text x="150" y="168" fontSize="11" style={news}>
        THE FIRST FISH &amp;
      </text>
      <text x="150" y="181" fontSize="11" style={news}>
        CHIP SHOP WAS OPENED
      </text>
      <g opacity="0.5">{lines(150, 188, 236, 3, 86)}</g>
      <rect x="10" y="206" width="126" height="2" />
      <text x="14" y="228" fontSize="12" style={news}>
        THE RESTAURANTS WERE CARPETED
      </text>
    </g>
  );
}

function newsPattern(id: string, matrix: Matrix, offset: readonly [number, number] = [0, 0]) {
  return (
    <pattern
      key={id}
      id={id}
      href="#hk-news"
      patternTransform={`${matrixString(matrix)} translate(${offset[0]} ${offset[1]})`}
    />
  );
}

/** Kraft card colours and the faint corrugated grain, shared by both sheets. */
function KraftDefs() {
  return (
    <>
      <pattern id="hk-grain" width="6" height="40" patternUnits="userSpaceOnUse">
        <rect width="6" height="40" fill="#000" opacity="0" />
        <rect x="0" width="1.2" height="40" fill="#5b3a17" opacity="0.07" />
        <circle cx="3.5" cy="11" r="0.7" fill="#3d2610" opacity="0.18" />
        <circle cx="1.8" cy="29" r="0.5" fill="#fff1d8" opacity="0.25" />
      </pattern>
      <linearGradient id="hk-kraft-out" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#cfa577" />
        <stop offset="1" stopColor="#b98c5c" />
      </linearGradient>
      <linearGradient id="hk-kraft-in" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8b285" />
        <stop offset="0.7" stopColor="#c9a072" />
        <stop offset="1" stopColor="#a87d4f" />
      </linearGradient>
    </>
  );
}

/**
 * Which sheet draws the lid: the back one while it leans back, the front one
 * once it is shut or coming down over what's in the box.
 */
function lidSheet(theta: number, outside: boolean) {
  return outside || theta < 88 ? "front" : "back";
}

/** The lid at an angle: its outline, the print on whichever side faces us, and its cut edge. */
export function LidArt({ theta, side }: { theta: number; side: "back" | "front" }) {
  const l = lid(theta);
  const show = lidSheet(theta, l.outside) === side;
  const [hl, hr, fr, fl] = l.points;
  return (
    <g data-lid={side} style={{ display: show ? undefined : "none" }}>
      <polygon data-part="face" points={poly(l.points)} fill={l.outside ? "url(#hk-kraft-out)" : "url(#hk-kraft-in)"} />
      <polygon data-part="grain" points={poly(l.points)} fill="url(#hk-grain)" />
      <g data-part="outside" transform={matrixString(l.matrix)} style={{ display: l.outside ? undefined : "none" }}>
        <Logo x={BOX.w / 2 - 150} y={58} s={0.96} />
        <rect
          x="24"
          y="24"
          width={BOX.w - 48}
          height={BOX.d - 48}
          rx="6"
          fill="none"
          stroke="#8a6238"
          strokeWidth="2"
          opacity="0.25"
        />
      </g>
      <g data-part="inside" transform={matrixString(l.matrix)} style={{ display: l.outside ? "none" : undefined }}>
        <text
          x={BOX.w / 2}
          y={BOX.d / 2 - 4}
          textAnchor="middle"
          fontSize="86"
          fill="#ffffff"
          letterSpacing="3"
          opacity="0.94"
          style={news}
        >
          TAKE ME
        </text>
        <text
          x={BOX.w / 2}
          y={BOX.d / 2 + 82}
          textAnchor="middle"
          fontSize="86"
          fill="#ffffff"
          letterSpacing="3"
          opacity="0.94"
          style={news}
        >
          NOW
        </text>
      </g>
      <polyline
        data-part="edge"
        points={poly(l.outside ? [hl, fl, fr, hr] : [fl, fr])}
        fill="none"
        stroke="#e3c49c"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Move both lid drawings to `theta` without re-rendering (used while the lid swings). */
export function applyLid(root: Element | null, theta: number) {
  if (!root) return;
  const l = lid(theta);
  const [hl, hr, fr, fl] = l.points;
  const sheet = lidSheet(theta, l.outside);
  root.querySelectorAll<SVGGElement>("[data-lid]").forEach((g) => {
    const show = g.dataset.lid === sheet;
    g.style.display = show ? "" : "none";
    if (!show) return;
    const face = g.querySelector("[data-part=face]");
    face?.setAttribute("points", poly(l.points));
    face?.setAttribute("fill", l.outside ? "url(#hk-kraft-out)" : "url(#hk-kraft-in)");
    g.querySelector("[data-part=grain]")?.setAttribute("points", poly(l.points));
    const out = g.querySelector<SVGGElement>("[data-part=outside]");
    const inn = g.querySelector<SVGGElement>("[data-part=inside]");
    if (out) {
      out.style.display = l.outside ? "" : "none";
      out.setAttribute("transform", matrixString(l.matrix));
    }
    if (inn) {
      inn.style.display = l.outside ? "none" : "";
      inn.setAttribute("transform", matrixString(l.matrix));
    }
    g.querySelector("[data-part=edge]")?.setAttribute("points", poly(l.outside ? [hl, fl, fr, hr] : [fl, fr]));
  });
}

export function BoxBack({ theta, showNote }: { theta: number; showNote: boolean }) {
  const [fw, fd] = FLOOR_SIZE;
  return (
    <svg viewBox={VB} className="hk-box-svg" aria-hidden="true" overflow="visible">
      <defs>
        <KraftDefs />
        <pattern id="hk-news" width="250" height="250" patternUnits="userSpaceOnUse">
          <rect width="250" height="250" fill={PAPER} />
          <NewsTile />
        </pattern>
        {newsPattern("hk-news-floor", floorMatrix, [-40, -30])}
        {newsPattern("hk-news-back", wallMatrix.back, [-20, 0])}
        <linearGradient id="hk-paper-fold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.34" stopColor="#4a3a20" stopOpacity="0.12" />
          <stop offset="0.38" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="0.68" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#4a3a20" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="hk-floor-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a10" stopOpacity="0.3" />
          <stop offset="0.2" stopColor="#3b2a10" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hk-back-paper-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="0.6" stopColor="#3b2a10" stopOpacity="0.05" />
          <stop offset="1" stopColor="#3b2a10" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      <polygon points={poly(faces.shadow)} fill="url(#hk-shadow-soft)" />
      <LidArt theta={theta} side="back" />

      {/* inside walls: kraft card */}
      <polygon points={poly(faces.backWall)} fill="#b88b5b" />
      <polygon points={poly(faces.leftWall)} fill="#a67a4c" />
      <polygon points={poly(faces.leftWall)} fill="url(#hk-grain)" />
      <polygon points={poly(faces.rightWall)} fill="#d2ab7d" />
      <polygon points={poly(faces.rightWall)} fill="url(#hk-grain)" />

      {/* the liner */}
      <polygon points={poly(faces.floor)} fill={PAPER} />
      <polygon points={poly(faces.floor)} fill="url(#hk-news-floor)" opacity="0.55" />
      <polygon points={poly(faces.floor)} fill="url(#hk-paper-fold)" />
      <polygon points={poly(faces.floor)} fill="url(#hk-floor-ao)" />
      {/* The liner standing up past the rim: folded in under the lid when it's shut. */}
      <g className="hk-liner-up">
        <polygon points={poly(faces.paperBack)} fill={PAPER} />
        <polygon points={poly(faces.paperBack)} fill="url(#hk-news-back)" opacity="0.7" />
        <polygon points={poly(faces.paperBack)} fill="url(#hk-back-paper-shade)" />
        <polygon points={poly(faces.paperLeft)} fill="#ddd6c6" />
        <polygon points={poly(faces.paperLeft)} fill="url(#hk-news-back)" opacity="0.35" />
      </g>
      <polygon points={poly(faces.paperRight)} fill="#f6f2e9" />

      {showNote && (
        <g transform={matrixString(floorMatrix)} className="hk-note">
          <g transform={`translate(${fw / 2} ${fd / 2 - 10}) rotate(-4)`}>
            <rect
              x="-86"
              y="-38"
              width="172"
              height="76"
              rx="4"
              fill="#000"
              opacity="0.12"
              transform="translate(3 5)"
            />
            <rect x="-86" y="-38" width="172" height="76" rx="4" fill="#ffd25e" />
            <text textAnchor="middle" fontSize="21" fill={NAVY} style={{ fontFamily: "var(--font-fun)" }}>
              <tspan x="0" y="-6">
                Paketoje vetë!
              </tspan>
              <tspan x="0" y="20" fontSize="15">
                gjithçka ndaras
              </tspan>
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}

export function BoxFront({ theta }: { theta: number }) {
  const m = wallMatrix.front;
  return (
    <svg viewBox={VB} className="hk-box-svg hk-box-front" aria-hidden="true" overflow="visible">
      <defs>
        <pattern
          id="hk-news-front"
          href="#hk-news"
          patternTransform={`${matrixString(wallMatrix.front)} translate(30 -60)`}
        />
        <filter id="hk-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <linearGradient id="hk-flap-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#3b2a10" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {/* cut edges of the card, with the corrugation showing */}
      <polygon points={poly(faces.rimBack)} fill="#e2c49b" />
      <polygon points={poly(faces.rimLeft)} fill="#e2c49b" />
      <polygon points={poly(faces.rimRight)} fill="#e8cca5" />

      <polygon points={poly(faces.frontWall)} fill="url(#hk-kraft-out)" />
      <polygon points={poly(faces.frontWall)} fill="url(#hk-grain)" />
      <g transform={matrixString(m)}>
        <Logo x={BOX.w - 236} y={6} s={0.52} />
      </g>
      <polygon points={poly(faces.rimFront)} fill="#ecd2ad" />
      <polyline
        points={poly([faces.rimFront[0]!, faces.rimFront[3]!])}
        stroke="#a37a4c"
        strokeWidth="1.4"
        strokeDasharray="1.6 2.4"
        opacity="0.6"
      />

      {/* HOOK's newspaper spilling over the front left */}
      <g className="hk-flap">
        <polygon points={poly(flap.hang)} fill="#e9e4d8" />
        <polygon points={poly(flap.hang)} fill="url(#hk-news-front)" opacity="0.75" />
        <polygon points={poly(flap.hang)} fill="url(#hk-flap-shade)" />
        <polygon points={poly(flap.top)} fill={PAPER} />
        <polygon points={poly(flap.top)} fill="url(#hk-news-front)" opacity="0.6" />
        <polyline
          points={poly(flap.roll)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.8"
        />
        <polyline
          points={poly(flap.roll)}
          fill="none"
          stroke="#7d6a48"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.35"
          transform="translate(0 3)"
        />
      </g>

      <g className="hk-drop-glow">
        <polygon
          points={poly(OPENING)}
          fill="none"
          stroke="#ffe08a"
          strokeWidth="16"
          strokeLinejoin="round"
          filter="url(#hk-glow)"
        />
        <polygon points={poly(OPENING)} fill="none" stroke="#fff4cf" strokeWidth="4" strokeLinejoin="round" />
      </g>
      <LidArt theta={theta} side="front" />
    </svg>
  );
}
