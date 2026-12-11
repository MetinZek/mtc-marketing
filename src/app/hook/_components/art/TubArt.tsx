import type { LayerKind } from "../../_data/box";
import { CrownShape, FishShape, LettuceShape, OnionRing, PickleSlice, TomatoSlice } from "./food";

/** A clear deli tub on the counter, full of one ingredient. */

/** One fresh square cheese slice lying flat, turned by `rot` degrees, seen from the same angle as the burger. */
function CheeseSquare({ x, y, rot, side = 62 }: { x: number; y: number; rot: number; side?: number }) {
  const r = side / Math.SQRT2;
  const d =
    "M" +
    [0, 1, 2, 3]
      .map((i) => {
        const a = ((rot + 45 + 90 * i) * Math.PI) / 180;
        return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a) * 0.3).toFixed(1)}`;
      })
      .join("L") +
    "Z";
  return (
    <g>
      <path d={d} transform="translate(0 2.6)" fill="#d48a10" stroke="#d48a10" strokeWidth="3" strokeLinejoin="round" />
      <path d={d} fill="url(#hk-cheese)" stroke="#f7c234" strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
}

const CHEESE_STACKS: [number, number, number][] = [
  ...[0, 1, 2, 3, 4, 5].map((i): [number, number, number] => [58 + (i % 2) * 2, 76 - i * 4, -10 + ((i * 7) % 9)]),
  ...[0, 1, 2, 3, 4].map((i): [number, number, number] => [122 - (i % 2) * 2, 80 - i * 4, 6 - ((i * 5) % 8)]),
];

const OPEN = "M10 40C10 24 22 16 40 16H140C158 16 170 24 170 40C170 56 158 64 140 64H40C22 64 10 56 10 40Z";
const FRONT =
  "M10 40C10 56 22 64 40 64H140C158 64 170 56 170 40L162 110C161 119 154 124 145 124H35C26 124 19 119 18 110Z";

function Contents({ kind }: { kind: LayerKind | "surprise" }) {
  switch (kind) {
    case "bun":
      return (
        <>
          <CrownShape x={92} y={50} s={0.3} rot={-4} />
          <CrownShape x={50} y={70} s={0.32} rot={-8} />
          <CrownShape x={128} y={70} s={0.32} rot={7} />
          <CrownShape x={88} y={82} s={0.33} rot={2} />
        </>
      );
    case "fish":
      return (
        <>
          <FishShape x={94} y={52} s={0.3} rot={-5} />
          <FishShape x={54} y={70} s={0.31} rot={-9} />
          <FishShape x={126} y={72} s={0.31} rot={8} />
          <FishShape x={90} y={84} s={0.32} rot={1} />
        </>
      );
    case "cheese":
      return (
        <>
          {CHEESE_STACKS.map(([x, y, r], i) => (
            <CheeseSquare key={i} x={x} y={y} rot={r} />
          ))}
          <path
            d="M34 50C48 47 66 47 80 49"
            fill="none"
            stroke="#fff6cf"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      );
    case "lettuce":
      return (
        <>
          <LettuceShape x={96} y={50} s={0.36} rot={6} />
          <LettuceShape x={56} y={66} s={0.38} rot={-10} />
          <LettuceShape x={126} y={70} s={0.36} rot={9} />
          <LettuceShape x={88} y={82} s={0.4} rot={-2} />
        </>
      );
    case "tomato":
      return (
        <>
          {[
            [56, 50, -8],
            [96, 46, 4],
            [134, 52, 10],
            [40, 68, -12],
            [78, 64, 2],
            [118, 68, 6],
            [60, 84, -4],
            [104, 84, 8],
            [142, 80, 12],
          ].map(([x, y, r], i) => (
            <TomatoSlice key={i} x={x} y={y} s={0.56} rot={r} />
          ))}
        </>
      );
    case "pickles":
      return (
        <>
          {[
            [44, 46, -8],
            [78, 42, 6],
            [112, 44, -4],
            [142, 48, 10],
            [34, 62, 8],
            [66, 60, -6],
            [100, 60, 4],
            [134, 64, -8],
            [50, 78, 4],
            [84, 76, -10],
            [118, 80, 6],
            [150, 76, -4],
          ].map(([x, y, r], i) => (
            <PickleSlice key={i} x={x} y={y} s={0.82} rot={r} />
          ))}
        </>
      );
    case "onion":
      return (
        <>
          {[
            [50, 46, -8],
            [92, 42, 6],
            [134, 48, -4],
            [38, 62, 10],
            [76, 60, -6],
            [116, 62, 8],
            [150, 64, -2],
            [60, 78, 4],
            [102, 78, -8],
            [138, 80, 6],
          ].map(([x, y, r], i) => (
            <OnionRing key={i} x={x} y={y} s={0.66} rot={r} />
          ))}
        </>
      );
    case "surprise":
      return (
        <>
          <LettuceShape x={60} y={60} s={0.3} rot={-8} />
          <TomatoSlice x={118} y={54} s={0.55} rot={8} />
          <CrownShape x={92} y={58} s={0.24} rot={-4} />
          <PickleSlice x={48} y={78} s={0.8} rot={6} />
          <OnionRing x={128} y={78} s={0.6} rot={-6} />
          <FishShape x={88} y={86} s={0.24} rot={4} />
        </>
      );
  }
}

export function TubArt({ kind, className }: { kind: LayerKind | "surprise"; className?: string }) {
  return (
    <svg viewBox="0 0 180 140" className={className} aria-hidden="true" overflow="visible">
      <ellipse cx="94" cy="126" rx="86" ry="13" fill="url(#hk-shadow)" />
      <path d={OPEN} fill="url(#hk-tub-back)" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.2" />
      <g>
        <Contents kind={kind} />
      </g>
      <path d={FRONT} fill="url(#hk-tub-front)" />
      <path d={FRONT} fill="#e8eef4" opacity="0.14" />
      <path d="M22 72L28 112" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M156 74L152 108" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
      <path
        d="M20 112C21 120 27 124 35 124H145C153 124 159 120 160 112"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        opacity="0.5"
      />
      <path d={OPEN} fill="none" stroke="#ffffff" strokeWidth="4.5" opacity="0.85" />
      <path d={OPEN} fill="none" stroke="#9aa6b2" strokeWidth="1" opacity="0.5" transform="translate(0 2.6)" />
      {kind === "surprise" && (
        <g transform="translate(90 98)">
          <circle r="20" fill="#142b49" />
          <text y="9" textAnchor="middle" fontSize="27" fill="#f4a915" style={{ fontFamily: "var(--font-fun)" }}>
            ?
          </text>
        </g>
      )}
    </svg>
  );
}
