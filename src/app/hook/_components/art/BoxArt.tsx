import { LOGO_PATHS } from "../Logo";
import {
  BOX,
  FLOOR_SIZE,
  LID_OPEN,
  OPENING,
  SHADOW,
  VIEW,
  floorMatrix,
  lid,
  matrixString,
  poly,
} from "../../_lib/box-geometry";

/**
 * HOOK's takeaway box, from HOOK's own photo of it: the open kraft box lined
 * with their newspaper. The photo is cut in layers so the food sits inside
 * it: BoxBack (the open lid, the walls and the paper) and BoxFront (the
 * front wall, with the paper hanging over it, the glow when something is
 * dragged over, and the lid when it's shut). While the lid swings it is
 * drawn with the lid's own card from the photo; open, it is the photo.
 */

const VB = `0 0 ${VIEW.w} ${VIEW.h}`;
const NAVY = "#142b49";
const AMBER = "#f4a915";

/** The photo's layers, all the size of the art. */
const PHOTO = {
  top: "/hook/box/top.webp",
  body: "/hook/box/body.webp",
  front: "/hook/box/front.webp",
  lidIn: "/hook/box/lid-in.webp",
  lidOut: "/hook/box/lid-out.webp",
} as const;

export const BOX_PHOTO_URLS = Object.values(PHOTO);

function Logo({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-2.3 -4)`}>
      <path fill={NAVY} d={LOGO_PATHS.hook} />
      <g fill={AMBER}>
        <path d={LOGO_PATHS.fish} />
        <path d={LOGO_PATHS.chips} />
      </g>
      <path
        d={LOGO_PATHS.glyph}
        fill="none"
        stroke={AMBER}
        strokeWidth={6.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={LOGO_PATHS.eye[0]}
        cy={LOGO_PATHS.eye[1]}
        r={LOGO_PATHS.eye[2]}
        fill="none"
        stroke={AMBER}
        strokeWidth={3.4}
      />
    </g>
  );
}

/**
 * Which sheet draws the lid: the back one while it leans back, the front one
 * once it is shut or coming down over what's in the box.
 */
function lidSheet(theta: number, outside: boolean) {
  return outside || theta < 88 ? "front" : "back";
}

/** Is the lid all the way open, where the photo shows it? */
const photoLid = (theta: number) => theta >= LID_OPEN - 0.5;

/** The lid at an angle, drawn with its own card from the photo. */
function LidArt({ theta, side }: { theta: number; side: "back" | "front" }) {
  const l = lid(theta);
  const show = lidSheet(theta, l.outside) === side;
  const [hl, hr, fr, fl] = l.points;
  const href = l.outside ? PHOTO.lidOut : PHOTO.lidIn;
  return (
    <g data-lid={side} style={{ display: show ? undefined : "none" }}>
      {l.tris.map((t, i) => (
        <g key={i}>
          <clipPath id={`hk-lid-${side}-${i}`}>
            <polygon data-part={`clip${i}`} points={poly(t.clip)} />
          </clipPath>
          <g clipPath={`url(#hk-lid-${side}-${i})`}>
            <image
              data-part={`pic${i}`}
              href={href}
              width={BOX.w}
              height={BOX.d}
              preserveAspectRatio="none"
              transform={matrixString(t.matrix)}
            />
          </g>
        </g>
      ))}
      <polygon data-part="shade" points={poly(l.points)} fill="#2a1a08" opacity={l.shade} />
      <g data-part="outside" transform={matrixString(l.logo)} style={{ display: l.outside ? undefined : "none" }}>
        <Logo x={BOX.w / 2 - 128} y={BOX.d / 2 - 62} s={0.82} />
      </g>
      <polyline
        data-part="edge"
        points={poly(l.outside ? [hl, fl, fr, hr] : [fl, fr])}
        fill="none"
        stroke="#e9c99c"
        strokeWidth="2"
        strokeLinejoin="round"
        opacity="0.9"
      />
    </g>
  );
}

/** Move the lid to `theta` without re-rendering (used while it swings). */
export function applyLid(root: Element | null, theta: number) {
  if (!root) return;
  const l = lid(theta);
  const [hl, hr, fr, fl] = l.points;
  const sheet = lidSheet(theta, l.outside);
  const href = l.outside ? PHOTO.lidOut : PHOTO.lidIn;
  root.querySelectorAll<SVGElement>("[data-photo-top]").forEach((el) => {
    el.style.opacity = photoLid(theta) ? "1" : "0";
  });
  root.querySelectorAll<SVGGElement>("[data-lid]").forEach((g) => {
    const show = g.dataset.lid === sheet;
    g.style.display = show ? "" : "none";
    if (!show) return;
    l.tris.forEach((t, i) => {
      g.querySelector(`[data-part=clip${i}]`)?.setAttribute("points", poly(t.clip));
      const pic = g.querySelector(`[data-part=pic${i}]`);
      pic?.setAttribute("transform", matrixString(t.matrix));
      if (pic && pic.getAttribute("href") !== href) pic.setAttribute("href", href);
    });
    const shade = g.querySelector("[data-part=shade]");
    shade?.setAttribute("points", poly(l.points));
    shade?.setAttribute("opacity", String(Math.round(l.shade * 100) / 100));
    const out = g.querySelector<SVGGElement>("[data-part=outside]");
    if (out) {
      out.style.display = l.outside ? "" : "none";
      out.setAttribute("transform", matrixString(l.logo));
    }
    g.querySelector("[data-part=edge]")?.setAttribute("points", poly(l.outside ? [hl, fl, fr, hr] : [fl, fr]));
  });
}

function Photo({ href, ...rest }: { href: string } & React.SVGProps<SVGImageElement>) {
  return <image href={href} width={VIEW.w} height={VIEW.h} preserveAspectRatio="none" {...rest} />;
}

export function BoxBack({ theta, showNote }: { theta: number; showNote: boolean }) {
  const [fw, fd] = FLOOR_SIZE;
  return (
    <svg viewBox={VB} className="hk-box-svg" aria-hidden="true" overflow="visible">
      <polygon points={poly(SHADOW)} fill="url(#hk-shadow-soft)" />
      <LidArt theta={theta} side="back" />
      {/* the open lid as the photo has it, with the paper standing up against it */}
      <Photo href={PHOTO.top} data-photo-top="" className="hk-photo-top" style={{ opacity: photoLid(theta) ? 1 : 0 }} />
      <Photo href={PHOTO.body} />

      {showNote && (
        <g transform={matrixString(floorMatrix)} className="hk-note">
          <g transform={`translate(${fw / 2} ${fd / 2 - 20}) rotate(-4)`}>
            <rect
              x="-86"
              y="-38"
              width="172"
              height="76"
              rx="4"
              fill="#000"
              opacity="0.14"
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
  return (
    <svg viewBox={VB} className="hk-box-svg hk-box-front" aria-hidden="true" overflow="visible">
      <defs>
        <filter id="hk-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {/* the front wall with HOOK's logo, and the paper hanging over it */}
      <Photo href={PHOTO.front} />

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
