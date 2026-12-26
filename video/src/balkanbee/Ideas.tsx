import React from "react";
import { Easing, interpolateColors } from "remotion";
import { At, cl, Draw, ease, EZ, land, lerp, move, place, Sheet, STAGE, STOP, TITLE, Type, veil, X, zoom } from "./kit";
import { BASE, CELL, CELL_W, DARK, EDGES, GUIDES, LEFT, NOTCHES, RIGHT, SHORT, TOP, YELLOW } from "./logo";
import { T } from "./time";
import { TYPE } from "./type";

/*
 * 0 to 10.5 s, all in one flow. The full stop of the first line grows into the first idea.
 * Each idea makes room for the next, so the picture is symmetrical at any moment. The four
 * have the same outline, so they fall together into one, which turns into its construction
 * drawing and gets its colours: the logo. Its yellow fills the frame, and after that every
 * colour comes out of the symbol in the middle, which itself never moves.
 */
const B = {
  line1: T.words - 8, // the first word is already there on the first frame
  line2: T.words + 9,
  wordsOut: T.words + 93,
  dot: T.words + 114, // the full stop is on its way
  edges: T.ideas + 14,
  pair: T.ideas + 60, // honeycomb: seven cells, then the one
  fuse: T.ideas + 88,
  three: T.ideas + 105, // bee: head, left wing, right wing
  four: T.ideas + 150, // chat: a tail
  names: [T.ideas + 20, T.ideas + 72, T.ideas + 118, T.ideas + 162],
  namesOut: T.logo - 16,
  merge: T.logo + 10, // heard in balkanbee_sound.py, like the three marked below
  title: T.logo + 12,
  ink: T.logo + 26,
  guides: T.logo + 34,
  birth: T.logo + 66,
  title2: T.logo + 72, // the logo is there (heard)
  guidesOut: T.logo + 102,
  flood: T.colours - 12, // (heard)
  yellow: T.colours - 2,
  night: T.colours + 42,
  dark: T.colours + 50,
  day: T.colours + 84,
  font: T.colours + 92,
};
/** From here the frame is all yellow, and the next scene takes over. */
export const ALL_YELLOW = T.app - 12;

const LOGO = 1.9; // how big the logo is, in pixels per unit of its box
const COVER = 11.6; // from this size on a cell covers the whole frame
const NAME = 38;
const inOut = Easing.bezier(0.45, 0, 0.15, 1);

type Spot = { x: number; y: number; k: number };
const mix = (a: Spot, b: Spot, t: number): Spot => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), k: zoom(a.k, b.k, t) });
/** Where the ideas stand: one, two, three, four, and all of them in one. */
const ONE = { x: X, y: 880, k: 1.886 };
const L2 = { x: 335, y: 900, k: 1.3 };
const R2 = { x: 745, y: 900, k: 1.3 };
const TL = { x: 335, y: 690, k: 1.14 };
const TR = { x: 745, y: 690, k: 1.14 };
const BM = { x: X, y: 1130, k: 1.14 };
const BL = { x: 335, y: 1130, k: 1.14 };
const BR = { x: 745, y: 1130, k: 1.14 };
const CORE = { x: X, y: STAGE, k: LOGO };

/** The first line ends in a full stop: here it starts. */
const last = place(TYPE.market2, TITLE.s, true);
const DOT = { x: last.dot, y: 992 - (STOP.size / 2) * TITLE.s, k: (STOP.size * TITLE.s) / CELL_W };

/** The six cells around the first, in units of the box. */
const AROUND = [0, 60, 120, 180, 240, 300].map((a) => [Math.cos((a * Math.PI) / 180) * CELL_W, Math.sin((a * Math.PI) / 180) * CELL_W]);

const Honeycomb: React.FC<{ f: number }> = ({ f }) => {
  const small = 0.3;
  const one = ease(f, B.fuse, B.fuse + 32, inOut);
  const cell = (dx: number, dy: number, s: number, o: number, key: number) =>
    o <= 0.001 ? null : <path key={key} d={CELL} fill={YELLOW} opacity={o} transform={`translate(${128 + dx} ${128 + dy}) scale(${s}) translate(-128 -128)`} />;
  const come = (i: number) => land(f, B.pair - 2 + i * 2.6, 34);
  return (
    <>
      {one < 1 && AROUND.map(([dx, dy], i) => cell(dx * small * 1.1, dy * small * 1.1, small * lerp(0.5, 1, come(i + 1)), cl(come(i + 1) * 1.3), i))}
      {cell(0, 0, lerp(small * lerp(0.5, 1, come(0)), 1, one), cl(come(0) * 1.3), 9)}
    </>
  );
};

const Bee: React.FC<{ f: number }> = ({ f }) => (
  <>
    {(
      [
        [TOP, 0, -34],
        [LEFT, -34, 17],
        [RIGHT, 34, 17],
      ] as const
    ).map(([d, dx, dy], i) => {
      const t = land(f, B.three + i * 7, 46);
      return <path key={i} d={d} fill={YELLOW} opacity={ease(f, B.three + i * 7, B.three + i * 7 + 16, EZ.soft)} transform={`translate(${dx * (1 - t)} ${dy * (1 - t)})`} />;
    })}
  </>
);

const Chat: React.FC<{ f: number }> = ({ f }) => {
  const tail = land(f, B.four + 18, 44);
  return (
    <>
      <path d={BASE} fill={YELLOW} transform={`translate(190 190) scale(${lerp(0.3, 1, tail)}) translate(-190 -190)`} />
      <path d={CELL} fill={interpolateColors(ease(f, B.merge + 9, B.merge + 17, EZ.soft), [0, 1], [DARK, YELLOW])} />
    </>
  );
};

/** Where each of the four is: they make room for one another, and meet in the middle. */
const spots = (f: number) => {
  const three = move(f, B.three);
  const one = move(f, B.merge, 54);
  return {
    box: mix(mix(mix(mix(DOT, ONE, move(f, B.dot, 62)), L2, move(f, B.pair)), TL, three), CORE, one),
    comb: mix(mix(R2, TR, three), CORE, one),
    bee: mix(mix(BM, BL, move(f, B.four)), CORE, one),
    chat: mix(BR, CORE, one),
  };
};

/** The four ideas, from the full stop to the moment they are one. */
const Four: React.FC<{ f: number }> = ({ f }) => {
  const { box, comb, bee, chat } = spots(f);
  const rise = (at: number) => 46 * (1 - land(f, at));
  const name = (line: (typeof TYPE)["bee"], at: Spot, i: number) => (
    <Type f={f} line={line} x={at.x} y={at.y + at.k * 127 + 62} s={NAME} at={B.names[i]} out={B.namesOut} o={0.66} />
  );
  return (
    <>
      <g opacity={1 - ease(f, B.ink, B.ink + 18, EZ.soft)}>
        {f > B.four - 4 && (
          <At {...chat} y={chat.y + rise(B.four - 4)} o={ease(f, B.four - 4, B.four + 16, EZ.soft)}>
            <Chat f={f} />
          </At>
        )}
        <At {...box} o={ease(f, B.line2 + 15, B.line2 + 30)}>
          <path d={CELL} fill={YELLOW} />
          {EDGES.map((to, i) => (
            <Draw key={i} from={[128, 128]} to={to} t={ease(f, B.edges + i * 5, B.edges + i * 5 + 30, inOut)} w={2.6} o={1 - ease(f, B.merge - 4, B.merge + 14)} />
          ))}
        </At>
        {f > B.pair - 4 && (
          <At {...comb}>
            <Honeycomb f={f} />
          </At>
        )}
        {f > B.three && (
          <At {...bee}>
            <Bee f={f} />
          </At>
        )}
      </g>
      {name(TYPE.package, box, 0)}
      {name(TYPE.honeycomb, comb, 1)}
      {name(TYPE.bee, bee, 2)}
      {name(TYPE.chat, chat, 3)}
    </>
  );
};

/** The construction drawing: the outlines, and the lines that draw themselves along them. */
const Drawing: React.FC<{ f: number }> = ({ f }) => {
  const px = 1 / LOGO;
  const ink = ease(f, B.ink - 6, B.ink + 12, EZ.soft) * (1 - ease(f, B.birth + 4, B.birth + 24, EZ.soft));
  const lines = 1 - ease(f, B.guidesOut, B.guidesOut + 20, EZ.soft);
  const { bee, chat } = spots(f);
  if (lines <= 0) return null;
  return (
    <>
      <g opacity={ink} fill="none" stroke={DARK} strokeWidth={2.2 * px}>
        <At {...chat}>
          <path d={BASE} />
        </At>
        <At {...bee}>
          <path d={TOP + LEFT + RIGHT} />
        </At>
      </g>
      <At {...CORE} o={lines}>
        {SHORT.map(([a, b, c, d], i) => (
          <Draw key={i} from={[a, b]} to={[c, d]} t={ease(f, B.guides + 10 + i * 5, B.guides + 38 + i * 5, inOut)} w={2 * px} color="#A9A6A7" />
        ))}
        {GUIDES.map(([a, b, c, d], i) => (
          <Draw key={i} from={[a, b]} to={[c, d]} t={ease(f, B.guides + i * 5, B.guides + 32 + i * 5, inOut)} w={2.4 * px} />
        ))}
        {NOTCHES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3.4} fill="#ffffff" stroke={DARK} strokeWidth={1.8 * px} opacity={ease(f, B.guides + 18 + i * 4, B.guides + 32 + i * 4) * (1 - ease(f, B.birth, B.birth + 12))} />
        ))}
      </At>
    </>
  );
};

export const Ideas: React.FC<{ f: number }> = ({ f }) => {
  const flood = move(f, B.flood, 62);
  const night = move(f, B.night, 54);
  const day = move(f, B.day, 54);
  const born = (i: number) => B.birth + 6 + i * 5;
  const piece = interpolateColors(ease(f, B.night - 4, B.night + 10, EZ.soft), [0, 1], [DARK, YELLOW]);
  return (
    <Sheet>
      <Type f={f} line={TYPE.market1} y={892} s={TITLE.s} at={B.line1} out={B.wordsOut} />
      <Type f={f} line={TYPE.market2} y={992} s={TITLE.s} at={B.line2} out={B.wordsOut + 3} stop="room" />
      {f > B.line2 && f < B.ink + 18 && <Four f={f} />}

      <Type f={f} line={TYPE.ideas} y={TITLE.a} s={TITLE.s} at={B.title} every={7} />
      <Type f={f} line={TYPE.logo} y={TITLE.b} s={TITLE.s} at={B.title2 - 4} every={7} stop />
      {f > B.ink - 6 && <Drawing f={f} />}

      {f > B.birth && (
        <At {...CORE} k={zoom(LOGO, COVER, flood)} o={ease(f, B.birth, B.birth + 20, EZ.soft)}>
          <path d={BASE} fill={YELLOW} />
        </At>
      )}
      <Type f={f} line={TYPE.yellow} y={TITLE.b - 40} s={TITLE.s} at={B.yellow} out={B.night - 12} />
      {night > 0 && (
        <At {...CORE} k={zoom(0.3, COVER, night)}>
          <path d={CELL} fill={DARK} />
        </At>
      )}
      <Type f={f} line={TYPE.dark} y={TITLE.b - 40} s={TITLE.s} at={B.dark} out={B.day - 12} color="#ffffff" />
      {f > B.birth && (
        <At {...CORE}>
          {[TOP, LEFT, RIGHT].map((d, i) => (
            <path key={i} d={d} fill={piece} opacity={ease(f, born(i), born(i) + 18, EZ.soft)} transform={`translate(0 ${(9 * (1 - land(f, born(i), 34))).toFixed(3)})`} />
          ))}
        </At>
      )}
      {day > 0 && (
        <At {...CORE} k={zoom(0.3, COVER, day)}>
          <path d={CELL} fill={YELLOW} />
        </At>
      )}
      <Letters f={f} />
    </Sheet>
  );
};

/** "Aa", the brand's type. It leaves with the next scene, which draws it too. */
export const Letters: React.FC<{ f: number }> = ({ f }) => (
  <g style={veil(f, B.font, T.app + 2, 44)}>
    <path d={TYPE.font.words[0].d} fill={DARK} transform={`translate(${X - (TYPE.font.w * 430) / 2} 1118) scale(430)`} />
  </g>
);
