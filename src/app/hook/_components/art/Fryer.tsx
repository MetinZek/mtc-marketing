/**
 * HOOK's fryer: a steel well of hot oil and a wire basket, seen from above
 * and in front like the box. It is drawn in layers that share one
 * coordinate system (FRYER.w × FRYER.h): the well and the oil behind, the
 * basket (its inside, then whatever is in it, then its front mesh and the
 * handle), and in front the oil line with its bubbles and the steam. The
 * basket is clipped at the oil line (FRYER.oil), so lowering it sinks it.
 */

export const FRYER = {
  w: 300,
  h: 186,
  /** Where the oil meets the basket's front: everything below is under oil. */
  oil: 98,
  /** How far the basket goes down into the oil. */
  dip: 36,
  /** Where the food sits in the basket (raised). */
  food: { x: 84, y: 20, w: 132, h: 56 },
} as const;

const VB = `0 0 ${FRYER.w} ${FRYER.h}`;

/** Bubbles on the oil: [x, y, r, delay in s]. */
const BACK_BUBBLES = [
  [44, 72, 3, 0],
  [58, 92, 2.2, 0.35],
  [250, 70, 2.6, 0.15],
  [262, 90, 3.2, 0.5],
  [40, 98, 2.4, 0.7],
  [238, 96, 2, 0.25],
  [150, 64, 2.2, 0.6],
  [118, 62, 1.8, 0.1],
  [186, 63, 2.4, 0.45],
] as const;
const FRONT_BUBBLES = [
  [82, 96, 3, 0.05],
  [101, 98, 2.2, 0.4],
  [126, 95, 3.4, 0.2],
  [148, 97, 2.4, 0.55],
  [171, 96, 3, 0.1],
  [194, 98, 2.6, 0.32],
  [214, 95, 3.2, 0.62],
  [92, 92, 1.8, 0.75],
  [160, 92, 2, 0.85],
  [206, 92, 1.8, 0.48],
] as const;

function Bubbles({ list }: { list: readonly (readonly [number, number, number, number])[] }) {
  return (
    <g className="hk-fryer-bubbles">
      {list.map(([x, y, r, d]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={r}
          style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </g>
  );
}

/** The well: steel top, the oil, the front with a dial and a light. */
export function FryerBack() {
  return (
    <svg viewBox={VB} className="hk-fryer-layer" aria-hidden="true">
      <defs>
        <linearGradient id="hkf-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#cfd4da" />
        </linearGradient>
        <linearGradient id="hkf-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9cfd6" />
          <stop offset="0.5" stopColor="#aab1ba" />
          <stop offset="1" stopColor="#8d959f" />
        </linearGradient>
        <linearGradient id="hkf-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hkf-oil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8680c" />
          <stop offset="0.35" stopColor="#e3a12c" />
          <stop offset="1" stopColor="#f4c45a" />
        </linearGradient>
        <radialGradient id="hkf-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#1a1d22" stopOpacity="0.32" />
          <stop offset="1" stopColor="#1a1d22" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="180" rx="150" ry="7" fill="url(#hkf-shadow)" />
      {/* the front of the well */}
      <path d="M8 108 H292 V166 Q292 178 280 178 H20 Q8 178 8 166 Z" fill="url(#hkf-front)" />
      <rect x="8" y="108" width="284" height="70" fill="url(#hkf-sheen)" opacity="0.7" />
      <rect x="8" y="108" width="284" height="3" fill="#f6f7f9" opacity="0.8" />
      <rect x="22" y="120" width="256" height="46" rx="7" fill="none" stroke="#7d858f" strokeOpacity="0.45" />
      <circle cx="246" cy="143" r="12" fill="#22262c" />
      <circle cx="246" cy="143" r="8.5" fill="#3a3f46" />
      <rect x="244.6" y="134" width="2.8" height="7" rx="1.4" fill="#f2b33a" transform="rotate(35 246 143)" />
      <circle cx="216" cy="143" r="4" fill="#f2a41f" />
      <circle cx="216" cy="143" r="7.5" fill="#f2a41f" opacity="0.25" className="hk-fryer-light" />
      {/* the steel top around the oil */}
      <path d="M14 50 H286 L292 108 H8 Z" fill="url(#hkf-top)" />
      <path d="M14 50 H286 L292 108 H8 Z" fill="none" stroke="#9aa2ab" strokeOpacity="0.6" />
      {/* the oil */}
      <path
        d="M32 58 H268 Q274 58 275 64 L278 98 Q278 104 272 104 H28 Q22 104 22 98 L25 64 Q26 58 32 58 Z"
        fill="#6f7780"
      />
      <path
        d="M34 61 H266 Q271 61 272 66 L274 96 Q274 101 269 101 H31 Q26 101 26 96 L28 66 Q29 61 34 61 Z"
        fill="url(#hkf-oil)"
      />
      <path
        d="M40 70 Q90 66 140 70 T250 68 M36 84 Q100 80 160 85 T268 83"
        fill="none"
        stroke="#fff3cf"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Bubbles list={BACK_BUBBLES} />
    </svg>
  );
}

/** The mesh, as a pattern of fine crossed wires. */
function MeshDefs({ id, color, opacity }: { id: string; color: string; opacity: number }) {
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M0 0 V7 M0 0 H7" stroke={color} strokeOpacity={opacity} strokeWidth="1" />
    </pattern>
  );
}

/** The inside of the basket, behind the food. */
export function BasketBack() {
  return (
    <svg viewBox={VB} className="hk-fryer-layer" aria-hidden="true">
      <defs>
        <MeshDefs id="hkf-mesh-in" color="#3c434b" opacity={0.55} />
      </defs>
      {/* back wall and floor, seen through the top */}
      <path d="M78 14 H222 L230 30 V78 H70 V30 Z" fill="#2c3137" fillOpacity="0.18" />
      <path d="M78 14 H222 L230 30 V78 H70 V30 Z" fill="url(#hkf-mesh-in)" />
      <path d="M78 14 H222" stroke="#6b737c" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M78 14 L70 30 M222 14 L230 30" stroke="#6b737c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** The basket's front mesh, rim and handle, over the food. */
export function BasketFront() {
  return (
    <svg viewBox={VB} className="hk-fryer-layer" aria-hidden="true">
      <defs>
        <MeshDefs id="hkf-mesh" color="#30363d" opacity={0.7} />
        <linearGradient id="hkf-grip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3f45" />
          <stop offset="1" stopColor="#141619" />
        </linearGradient>
      </defs>
      <rect x="70" y="30" width="160" height="48" fill="url(#hkf-mesh)" />
      <rect x="70" y="30" width="160" height="48" rx="3" fill="none" stroke="#5d656e" strokeWidth="2.2" />
      <path d="M70 30 H230" stroke="#c3c9d0" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M70 31.5 H230" stroke="#5d656e" strokeWidth="1" opacity="0.6" />
      <path d="M70 54 H230" stroke="#5d656e" strokeWidth="1.4" opacity="0.7" />
      {/* the handle */}
      <path d="M226 30 L246 16 H268" fill="none" stroke="#a7aeb6" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M222 22 L238 12" fill="none" stroke="#a7aeb6" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="262" y="10" width="36" height="12" rx="6" fill="url(#hkf-grip)" />
      <rect x="266" y="12" width="26" height="2.4" rx="1.2" fill="#fff" opacity="0.18" />
    </svg>
  );
}

/** In front: the line where the basket goes into the oil, its bubbles, and steam. */
export function FryerFront() {
  return (
    <svg viewBox={VB} className="hk-fryer-layer" aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id="hkf-line" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4c45a" stopOpacity="0" />
          <stop offset="0.6" stopColor="#eeb240" stopOpacity="0.85" />
          <stop offset="1" stopColor="#e9a935" />
        </linearGradient>
        <filter id="hkf-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect x="66" y={FRYER.oil - 7} width="168" height="8" fill="url(#hkf-line)" className="hk-fryer-line" />
      <Bubbles list={FRONT_BUBBLES} />
      <g className="hk-fryer-steam" filter="url(#hkf-blur)" fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M110 40 C100 20 122 8 112 -14 C104 -30 118 -38 114 -52" strokeWidth="8" />
        <path d="M152 36 C164 18 140 4 152 -18 C160 -32 146 -42 150 -58" strokeWidth="10" />
        <path d="M192 42 C184 24 204 12 196 -10 C190 -26 202 -34 198 -48" strokeWidth="7" />
      </g>
    </svg>
  );
}
