import type { SideId } from "../../_data/box";
import { LOGO_PATHS } from "../Logo";

/** Sides in HOOK packaging: fries and onion rings in the paper cup, cheesy fries in the paper boat. */

const CUP_INSIDE = "M20 64Q75 54 130 64Q104 70 75 88Q46 70 20 64Z";
const CUP_FRONT = "M20 64Q46 70 75 88Q104 70 130 64L114 190Q75 197 36 190Z";

function CupLogo() {
  return (
    <g transform="translate(43 126) scale(0.205)">
      <g transform="translate(-2.3 -4)">
        <path fill="#142b49" d={LOGO_PATHS.hook} />
        <g fill="#f4a915">
          <path d={LOGO_PATHS.fish} />
          <path d={LOGO_PATHS.chips} />
        </g>
        <path
          d={LOGO_PATHS.glyph}
          fill="none"
          stroke="#f4a915"
          strokeWidth={6.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

/** Deterministic fries: x of the base, lean in degrees, length, width. */
const FRIES: [number, number, number, number][] = [
  [56, -10, 96, 12],
  [92, 12, 98, 12],
  [74, -2, 108, 13],
  [40, -18, 84, 11],
  [110, 18, 86, 11],
  [64, 6, 92, 12],
  [84, -8, 94, 12],
  [100, 4, 84, 11],
  [48, -6, 80, 12],
  [72, 14, 82, 11],
  [118, 8, 72, 11],
  [32, -12, 70, 11],
  [58, -16, 74, 12],
  [96, -4, 76, 12],
  [78, 2, 70, 13],
];

function Fries() {
  return (
    <g>
      {FRIES.map(([x, lean, len, w], i) => (
        <g key={i} transform={`translate(${x} 104) rotate(${lean})`}>
          <rect x={-w / 2} y={-len} width={w} height={len} rx="3" fill="url(#hk-fry)" />
          <rect x={-w / 2} y={-len} width={w} height={len} rx="3" fill="url(#hk-fry-tip)" />
          <line
            x1={-w / 2 + 2.5}
            y1={-len + 6}
            x2={-w / 2 + 2.5}
            y2={-len * 0.35}
            stroke="#fff3c4"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      ))}
    </g>
  );
}

const RINGS: [number, number, number, number][] = [
  // cx, cy, rx, rotation
  [54, 46, 27, -24],
  [98, 42, 27, 22],
  [76, 26, 28, -4],
  [48, 74, 24, -8],
  [104, 72, 25, 12],
];

function Rings() {
  return (
    <g>
      {RINGS.map(([cx, cy, rx, rot], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <ellipse
            rx={rx}
            ry={rx * 0.92}
            fill="none"
            stroke="#7c3f0e"
            strokeWidth="13"
            transform="translate(1.5 2)"
            opacity="0.6"
          />
          <ellipse rx={rx} ry={rx * 0.92} fill="none" stroke="url(#hk-ring)" strokeWidth="12.5" />
          <ellipse rx={rx} ry={rx * 0.92} fill="none" stroke="url(#hk-crumbs)" strokeWidth="12.5" />
          <path
            d={`M${-rx + 4} ${-rx * 0.3}A${rx} ${rx * 0.92} 0 0 1 ${rx * 0.2} ${-rx * 0.92 + 2}`}
            fill="none"
            stroke="#ffe4a6"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      ))}
    </g>
  );
}

function Cup({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ellipse cx="78" cy="192" rx="56" ry="9" fill="url(#hk-shadow)" />
      <path d={CUP_INSIDE} fill="url(#hk-cup-inside)" />
      {children}
      <path d={CUP_FRONT} fill="url(#hk-cup)" />
      <path d={CUP_FRONT} fill="none" stroke="#bdb6a8" strokeWidth="1.2" />
      <path d="M22 66Q46 72 75 90Q104 72 128 66" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.9" />
      <CupLogo />
    </>
  );
}

const WEDGES: [number, number, number][] = [
  [44, 66, -30],
  [64, 60, 18],
  [84, 58, -12],
  [104, 60, 26],
  [124, 66, -20],
  [54, 74, 40],
  [76, 70, -36],
  [96, 72, 12],
  [116, 76, -44],
  [36, 80, 8],
  [140, 80, 30],
  [66, 84, -6],
  [90, 84, 34],
  [114, 86, -16],
];

function Boat() {
  return (
    <>
      <ellipse cx="86" cy="146" rx="80" ry="10" fill="url(#hk-shadow)" />
      <path d="M14 54Q86 46 156 54L146 98H24Z" fill="#cbb98f" />
      {WEDGES.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-8" y="-22" width="16" height="44" rx="4" fill="url(#hk-fry)" />
          <rect x="-8" y="-22" width="6" height="44" rx="3" fill="#e9b660" opacity="0.7" />
        </g>
      ))}
      <g stroke="#fffaf0" strokeWidth="2.2" strokeLinecap="round" opacity="0.95">
        {Array.from({ length: 46 }, (_, i) => {
          const x = 26 + ((i * 37) % 118);
          const y = 50 + ((i * 23) % 40);
          const a = (i * 47) % 180;
          const dx = Math.cos((a * Math.PI) / 180) * 3.5;
          const dy = Math.sin((a * Math.PI) / 180) * 2;
          return <line key={i} x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} />;
        })}
      </g>
      <path d="M6 72L164 72L150 136Q86 142 20 136Z" fill="url(#hk-boat)" />
      <path d="M6 72L22 80L20 136Z" fill="#000" opacity="0.08" />
      <path d="M164 72L148 80L150 136Z" fill="#000" opacity="0.12" />
      <path d="M8 73L162 73" stroke="#fffaf0" strokeWidth="2" />
      <text
        x="86"
        y="112"
        textAnchor="middle"
        fontSize="17"
        fill="#142b49"
        opacity="0.8"
        style={{ fontFamily: "var(--font-fun)" }}
      >
        HOOK
      </text>
    </>
  );
}

export const SIDE_VIEWBOX: Record<SideId, string> = {
  fries: "0 0 150 200",
  rings: "0 0 150 200",
  parmesan: "0 0 172 156",
};

export function SideArt({ side, className }: { side: SideId; className?: string }) {
  return (
    <svg viewBox={SIDE_VIEWBOX[side]} className={className} aria-hidden="true" overflow="visible">
      {side === "fries" && (
        <Cup>
          <Fries />
        </Cup>
      )}
      {side === "rings" && (
        <Cup>
          <Rings />
        </Cup>
      )}
      {side === "parmesan" && <Boat />}
    </svg>
  );
}
