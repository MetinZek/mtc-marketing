import { LOGO_PATHS } from "../Logo";
import {
  BOX,
  OPENING,
  VIEW,
  faces,
  floorMatrix,
  lid,
  matrixString,
  poly,
  wallMatrix,
  type Pt,
} from "../../_lib/box-geometry";

/**
 * The HOOK takeaway box: amber card, the logo on the lid, and two
 * compartments lined with HOOK's newspaper. Drawn in two sheets so the
 * products can sit between them: BoxBack (lid when open, walls, paper,
 * divider) and BoxFront (front wall, rims, the glow when something is
 * dragged over it, and the lid when it is shut).
 */

const VB = `0 0 ${VIEW.w} ${VIEW.h}`;
const INK = "#24303f";

function Logo({
  x,
  y,
  s,
  top = "#142b49",
  bottom = "#142b49",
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

/** One tile of HOOK's newspaper, in flat paper units (u across, v down). */
function NewsTile() {
  const lines = (x: number, y0: number, y1: number, seed: number) => {
    const out = [];
    for (let y = y0, i = 0; y < y1; y += 6.2, i++) {
      const short = (i + seed) % 7 === 6;
      out.push(<rect key={`${x}-${y}`} x={x} y={y} width={short ? 40 : 74} height="2.3" rx="1" />);
    }
    return out;
  };
  return (
    <g fill={INK}>
      <text x="6" y="54" fontSize="62" style={{ fontFamily: "var(--font-news)" }} opacity="0.86" letterSpacing="1">
        HOOK
      </text>
      <rect x="150" y="10" width="104" height="26" fill="none" stroke={INK} strokeWidth="2" opacity="0.8" />
      <text x="157" y="28" fontSize="13" style={{ fontFamily: "var(--font-news)" }} opacity="0.85">
        049-61-61-13
      </text>
      <text x="152" y="54" fontSize="11" style={{ fontFamily: "var(--font-news)" }} opacity="0.7">
        THE FIRST FISH &amp; CHIP SHOP
      </text>
      <rect x="6" y="66" width="248" height="2.6" opacity="0.7" />
      <g opacity="0.42">
        {lines(8, 78, 248, 1)}
        {lines(92, 78, 140, 3)}
        {lines(176, 78, 186, 5)}
        {lines(92, 196, 248, 2)}
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.2" opacity="0.62" strokeLinejoin="round">
        <path d="M98 168c14-17 40-20 60-5l15-11-4 15 4 15-15-11c-20 15-46 12-60-3Z" />
        <circle cx="117" cy="165" r="2.2" fill={INK} />
        <path d="M206 120v30c0 14-20 14-20 0v-6l7 6" strokeLinecap="round" />
        <circle cx="206" cy="115" r="4" />
      </g>
      <rect x="178" y="196" width="76" height="52" fill="none" stroke={INK} strokeWidth="2" opacity="0.7" />
      <text x="185" y="219" fontSize="19" style={{ fontFamily: "var(--font-news)" }} opacity="0.8">
        EAT!
      </text>
      <text x="185" y="241" fontSize="19" style={{ fontFamily: "var(--font-news)" }} opacity="0.8">
        ENJOY!
      </text>
    </g>
  );
}

function newsPattern(id: string, matrix: readonly number[], offset: Pt = [0, 0]) {
  return (
    <pattern
      key={id}
      id={id}
      href="#hk-news"
      patternTransform={`${matrixString(matrix as never)} translate(${offset[0]} ${offset[1]})`}
    />
  );
}

/**
 * Which sheet draws the lid: the back one while it leans back, the front one
 * once it is shut or coming down over what's in the box.
 */
function lidSheet(theta: number, outside: boolean) {
  return outside || theta < 88 ? "front" : "back";
}

/** The lid at an angle: its outline, the print on whichever side faces us, and its front edge. */
export function LidArt({ theta, side }: { theta: number; side: "back" | "front" }) {
  const l = lid(theta);
  const show = lidSheet(theta, l.outside) === side;
  const [hl, hr, fr, fl] = l.points;
  return (
    <g data-lid={side} style={{ display: show ? undefined : "none" }}>
      <polygon data-part="face" points={poly(l.points)} fill={l.outside ? "url(#hk-lid-out)" : "url(#hk-lid-in)"} />
      <g data-part="outside" transform={matrixString(l.matrix)} style={{ display: l.outside ? undefined : "none" }}>
        <Logo x={BOX.w / 2 - 172} y={58} s={1.1} />
        <rect x={BOX.w / 2 - 128} y={236} width="256" height="34" rx="17" fill="#142b49" />
        <text
          x={BOX.w / 2}
          y={260}
          textAnchor="middle"
          fontSize="19"
          fill="#f4a915"
          letterSpacing="3"
          style={{ fontFamily: "var(--font-news)" }}
        >
          MBUSHE VETË
        </text>
      </g>
      <g data-part="inside" transform={matrixString(l.matrix)} style={{ display: l.outside ? "none" : undefined }}>
        <rect
          x="18"
          y="18"
          width={BOX.w - 36}
          height={BOX.d - 36}
          rx="6"
          fill="none"
          stroke="#c98206"
          strokeWidth="2"
          opacity="0.35"
        />
        <g transform={`translate(${BOX.w / 2 - 34} ${BOX.d / 2 - 62})`} opacity="0.2">
          <path
            d="M44 14v58c0 30-40 30-40 0v-12l14 12"
            fill="none"
            stroke="#7a4a00"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="6" r="7" fill="none" stroke="#7a4a00" strokeWidth="5" />
        </g>
      </g>
      <polyline
        data-part="edge"
        points={poly(l.outside ? [hl, fl, fr, hr] : [fl, fr])}
        fill="none"
        stroke="#ffd06a"
        strokeWidth="2.2"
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
    g.querySelector("[data-part=face]")?.setAttribute("points", poly(l.points));
    g.querySelector("[data-part=face]")?.setAttribute("fill", l.outside ? "url(#hk-lid-out)" : "url(#hk-lid-in)");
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
  const noteU = floorMatrix.sizeLeft[0] / 2;
  const noteV = floorMatrix.sizeLeft[1] / 2 + 6;
  return (
    <svg viewBox={VB} className="hk-box-svg" aria-hidden="true" overflow="visible">
      <defs>
        <pattern id="hk-news" width="260" height="260" patternUnits="userSpaceOnUse">
          <NewsTile />
        </pattern>
        {newsPattern("hk-news-fl", floorMatrix.left, [-30, -20])}
        {newsPattern("hk-news-fr", floorMatrix.right, [-80, -120])}
        {newsPattern("hk-news-bw", wallMatrix.back, [0, -40])}
        <linearGradient id="hk-lid-out" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2a713" />
          <stop offset="1" stopColor="#f8b62c" />
        </linearGradient>
        <linearGradient id="hk-lid-in" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7b42a" />
          <stop offset="0.7" stopColor="#eba014" />
          <stop offset="1" stopColor="#cf8406" />
        </linearGradient>
        <linearGradient id="hk-wall-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0a716" />
          <stop offset="1" stopColor="#c47d05" />
        </linearGradient>
        <linearGradient id="hk-paper-fold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="0.32" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.36" stopColor="#5b4a2c" stopOpacity="0.12" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#4a3a20" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="hk-floor-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a10" stopOpacity="0.32" />
          <stop offset="0.22" stopColor="#3b2a10" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hk-floor-ao-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b2a10" stopOpacity="0.28" />
          <stop offset="0.16" stopColor="#3b2a10" stopOpacity="0" />
        </linearGradient>
      </defs>

      <polygon points={poly(faces.shadow)} fill="url(#hk-shadow-soft)" />
      <LidArt theta={theta} side="back" />

      {/* inside walls */}
      <polygon points={poly(faces.backWall)} fill="url(#hk-wall-back)" />
      <polygon points={poly(faces.leftWall)} fill="#c98406" />
      <polygon points={poly(faces.rightWall)} fill="#f8b938" />

      {/* paper lining */}
      <g>
        <polygon points={poly(faces.paperBackLeft)} fill="#ece6d6" />
        <polygon points={poly(faces.paperBackRight)} fill="#ece6d6" />
        <polygon points={poly(faces.paperBackLeft)} fill="url(#hk-news-bw)" opacity="0.5" />
        <polygon points={poly(faces.paperBackRight)} fill="url(#hk-news-bw)" opacity="0.5" />
        <polygon points={poly(faces.paperLeft)} fill="#d9d1bd" />
        <polygon points={poly(faces.paperRight)} fill="#f6f1e5" />
        <polygon points={poly(faces.floorLeft)} fill="#f4efe3" />
        <polygon points={poly(faces.floorRight)} fill="#f4efe3" />
        <polygon points={poly(faces.floorLeft)} fill="url(#hk-news-fl)" opacity="0.62" />
        <polygon points={poly(faces.floorRight)} fill="url(#hk-news-fr)" opacity="0.62" />
        <polygon points={poly(faces.floorLeft)} fill="url(#hk-paper-fold)" />
        <polygon points={poly(faces.floorRight)} fill="url(#hk-paper-fold)" />
        <polygon points={poly(faces.floorLeft)} fill="url(#hk-floor-ao)" />
        <polygon points={poly(faces.floorRight)} fill="url(#hk-floor-ao)" />
        <polygon points={poly(faces.floorLeft)} fill="url(#hk-floor-ao-l)" />
      </g>

      {showNote && (
        <g transform={matrixString(floorMatrix.left)} className="hk-note">
          <g transform={`translate(${noteU} ${noteV}) rotate(-4)`}>
            <rect
              x="-74"
              y="-40"
              width="148"
              height="80"
              rx="4"
              fill="#000"
              opacity="0.12"
              transform="translate(3 5)"
            />
            <rect x="-74" y="-40" width="148" height="80" rx="4" fill="#ffd25e" />
            <text textAnchor="middle" fontSize="21" fill="#142b49" style={{ fontFamily: "var(--font-fun)" }}>
              <tspan x="0" y="-6">
                Hidhi
              </tspan>
              <tspan x="0" y="20">
                këtu!
              </tspan>
            </text>
          </g>
        </g>
      )}

      {/* divider */}
      <polygon points={poly(faces.dividerFace)} fill="#f2ad24" />
      <polygon points={poly(faces.dividerTop)} fill="#ffcf5c" />
    </svg>
  );
}

export function BoxFront({ theta }: { theta: number }) {
  const m = wallMatrix.front;
  return (
    <svg viewBox={VB} className="hk-box-svg hk-box-front" aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id="hk-wall-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6ae1d" />
          <stop offset="1" stopColor="#d38a08" />
        </linearGradient>
        <filter id="hk-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <polygon points={poly(faces.rimBack)} fill="#ffc94f" />
      <polygon points={poly(faces.rimLeft)} fill="#ffc94f" />
      <polygon points={poly(faces.rimRight)} fill="#ffcf5e" />
      <polygon points={poly(faces.frontWall)} fill="url(#hk-wall-front)" />
      <g transform={matrixString(m)}>
        <Logo x={BOX.w / 2 - 40} y={10} s={0.26} />
        <text
          x={36}
          y={36}
          fontSize="12"
          fill="#142b49"
          letterSpacing="2.4"
          opacity="0.75"
          style={{ fontFamily: "var(--font-news)" }}
        >
          PRISHTINË
        </text>
        <text
          x={BOX.w - 36}
          y={36}
          textAnchor="end"
          fontSize="12"
          fill="#142b49"
          letterSpacing="2.4"
          opacity="0.75"
          style={{ fontFamily: "var(--font-news)" }}
        >
          BJER NË GREP
        </text>
      </g>
      <polygon points={poly(faces.rimFront)} fill="#ffd36a" />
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
