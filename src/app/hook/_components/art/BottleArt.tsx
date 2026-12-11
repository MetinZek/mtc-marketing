import type { SauceId } from "../../_data/menu";
import { SAUCE_COLORS } from "./Defs";

/**
 * A HOOK squeeze bottle. The nozzle tip is at (40, 0) in its 80 x 216
 * viewBox; the squeeze animation lines that point up with the sauce.
 */
export const BOTTLE_BOX = { w: 80, h: 216, tipX: 40, tipY: 0 } as const;

const BODY = "M27 52C27 62 9 64 9 82L9 200Q9 212 21 212L59 212Q71 212 71 200L71 82C71 64 53 62 53 52Z";
const LABEL = "M9 106Q40 112 71 106L71 168Q40 174 9 168Z";

export function BottleArt({
  sauce,
  className,
  shadow = true,
  ...rest
}: {
  sauce: SauceId;
  className?: string;
  shadow?: boolean;
} & React.SVGProps<SVGSVGElement>) {
  const c = SAUCE_COLORS[sauce];
  return (
    <svg
      viewBox={`0 0 ${BOTTLE_BOX.w} ${BOTTLE_BOX.h}`}
      className={className}
      aria-hidden="true"
      overflow="visible"
      {...rest}
    >
      {shadow && <ellipse cx="44" cy="211" rx="40" ry="8" fill="url(#hk-shadow)" />}
      <path d="M38.2 1.5Q40 0 41.8 1.5L47 28H33Z" fill={c.cap} />
      <path d="M40 2L43.5 27" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
      <rect x="26" y="26" width="28" height="22" rx="4" fill={c.cap} />
      <g stroke={c.capDark} strokeOpacity="0.45" strokeWidth="1.2">
        {[30, 34, 38, 42, 46, 50].map((x) => (
          <line key={x} x1={x} y1="29" x2={x} y2="45" />
        ))}
      </g>
      <rect x="23" y="46" width="34" height="7" rx="2.5" fill={c.capDark} />
      <path d={BODY} fill={`url(#hk-bottle-${sauce})`} />
      {sauce === "chilli" && (
        <g fill="#7d1205" opacity="0.65">
          {[
            [18, 90],
            [30, 84],
            [56, 92],
            [22, 186],
            [48, 192],
            [62, 182],
            [36, 196],
            [16, 176],
            [58, 100],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.5} />
          ))}
        </g>
      )}
      {sauce === "tartar" && (
        <g fill="#5e8b37" opacity="0.5">
          {[
            [18, 92],
            [34, 86],
            [58, 96],
            [24, 186],
            [46, 194],
            [62, 184],
            [14, 178],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2.2" ry="1.1" transform={`rotate(${i * 40} ${x} ${y})`} />
          ))}
        </g>
      )}
      <path d={LABEL} fill="#142b49" />
      <path d="M9 106Q40 112 71 106L71 111Q40 117 9 111Z" fill={c.sauce} />
      <text x="40" y="143" textAnchor="middle" fontSize="15.5" fill="#f4a915" style={{ fontFamily: "var(--font-fun)" }}>
        HOOK
      </text>
      <g
        transform="translate(33.5 148) scale(0.34)"
        fill="none"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="27" cy="8" r="5" strokeWidth="4" />
        <path d="M27 14 L27 34 C27 50 6 50 6 34 L6 28 L13 34" />
      </g>
      <path d={LABEL} fill="url(#hk-label-shade)" />
      <path d={BODY} fill="url(#hk-bottle-gloss)" />
    </svg>
  );
}
