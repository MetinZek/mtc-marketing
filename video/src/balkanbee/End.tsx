import React from "react";
import { Img, staticFile } from "remotion";
import { At, ease, EZ, lerp, move, Sheet, STAGE, Type, veil, X, zoom } from "./kit";
import { BASE, DARK, LEFT, RIGHT, TOP, YELLOW } from "./logo";
import { OPEN, watchZoom } from "./Shown";
import { T } from "./time";
import { TYPE, type Line } from "./type";

/*
 * 17 to 20 s. The app's icon on the watch opens, the way an app does: its white fills the
 * frame and the logo in it comes to its place. Then the names, one after another, ours last.
 */
const B = {
  name: T.end + 16,
  brand: T.end + 38,
  site: T.end + 54,
  mtc: T.end + 74, // (heard)
};
/** The icon on the watch, as the card shows it: the radius of its white, the size of its logo and how far that sits above the middle. */
const ICON = { r: 54.6, k: 0.2783, up: 2.9 };
const HOME = { y: 604, k: 1.18 };

const gap = 0.27;
const BRAND: Line = {
  w: TYPE.brandBy.w + gap + TYPE.mtc.w,
  words: [...TYPE.brandBy.words, { x: TYPE.brandBy.w + gap, d: TYPE.mtc.words[0].d }],
};

export const End: React.FC<{ f: number }> = ({ f }) => {
  if (f < OPEN - 30) return null;
  const t = move(f, OPEN, 62);
  const z = watchZoom(f);
  // It opens first and goes up after: its white has to cover the icon in the photo all along.
  const up = t * t;
  const name = veil(f, B.name);
  const mtc = veil(f, B.mtc);
  return (
    <>
      <Sheet>
        {/* First the icon turns from a photo into a drawing, still in its place. */}
        <g opacity={ease(f, OPEN - 30, OPEN - 22, EZ.soft)}>
          <circle cx={X} cy={lerp(STAGE, HOME.y, up)} r={zoom(ICON.r * z, 1500, t)} fill="#ffffff" />
          <At x={X} y={lerp(STAGE - ICON.up, HOME.y, up)} k={zoom(ICON.k * lerp(z, 1, t), HOME.k, t)}>
            <path d={BASE} fill={YELLOW} />
            <path d={TOP + LEFT + RIGHT} fill={DARK} />
          </At>
        </g>
        <Type f={f} line={BRAND} y={1096} s={58} at={B.brand} />
        <Type f={f} line={TYPE.site} y={1160} s={38} at={B.site} o={0.66} />
      </Sheet>
      <Img src={staticFile("balkanbee/name.png")} style={{ position: "absolute", left: X - 210, top: 804, width: 420, ...name, willChange: "transform" }} />
      <Img src={staticFile("mtc-logo.png")} style={{ position: "absolute", left: X - 155, top: 1262, width: 310, ...mtc, willChange: "transform" }} />
    </>
  );
};
