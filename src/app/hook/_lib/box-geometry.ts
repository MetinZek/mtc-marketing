/**
 * HOOK's kraft takeaway box, as a 3D model seen through one camera, flattened
 * into the 2D coordinates the SVG art is drawn in.
 *
 * World units are design pixels: x to the right, y up, z towards the
 * viewer. The box stands on the counter (y = 0) centred on the origin,
 * its lid hinged along the top of the back wall. The camera looks down at
 * it from the front, so the box keeps a little real perspective (the back
 * edge is narrower than the front) without any 3D in the browser.
 */

const DEG = Math.PI / 180;

/** Camera: elevation above the counter, distance and focal length. */
const ELEVATION = 47 * DEG;
const DISTANCE = 2300;
const FOCAL = 2300;
const TARGET_Y = 40;

const SIN_E = Math.sin(ELEVATION);
const COS_E = Math.cos(ELEVATION);
const CAM_Y = TARGET_Y + DISTANCE * SIN_E;
const CAM_Z = DISTANCE * COS_E;

/** How a flat thing on the floor and an upright height look from the camera (for drawing food). */
export const FLOOR_K = SIN_E;
export const HEIGHT_K = COS_E;

/** Outer width, depth and wall height; wall thickness. One big compartment, like HOOK's real box. */
export const BOX = { w: 560, d: 330, h: 98, t: 6 } as const;

/** The box art's viewBox, and where the world origin lands in it. */
export const VIEW = { w: 620, h: 560, ox: 310, oy: 412 } as const;

/** How far the lid opens, in degrees from shut. */
export const LID_OPEN = 94;

export type Pt = readonly [number, number];

export function project(x: number, y: number, z: number): Pt {
  const dy = y - CAM_Y;
  const dz = z - CAM_Z;
  const depth = -dy * SIN_E - dz * COS_E;
  const up = dy * COS_E - dz * SIN_E;
  const s = FOCAL / depth;
  return [VIEW.ox + x * s, VIEW.oy - up * s];
}

/** Scale of a 1px world length at (y, z), for sizing things that sit in the box. */
export function scaleAt(z: number, y = 0) {
  const dy = y - CAM_Y;
  const dz = z - CAM_Z;
  return FOCAL / (-dy * SIN_E - dz * COS_E);
}

/**
 * The point at height y whose picture is art point (sx, sy): the inverse of
 * project for a known height. Used to find where on the floor a drop landed.
 */
export function unproject(sx: number, sy: number, y = 0) {
  const q = (VIEW.oy - sy) / FOCAL;
  const dy = y - CAM_Y;
  const dz = (dy * (COS_E + q * SIN_E)) / (SIN_E - q * COS_E);
  const depth = -dy * SIN_E - dz * COS_E;
  return { x: ((sx - VIEW.ox) * depth) / FOCAL, z: dz + CAM_Z };
}

const r = (n: number) => Math.round(n * 10) / 10;

export function poly(points: readonly Pt[]) {
  return points.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");
}

const { w, d, h, t } = BOX;
const XO = w / 2;
const ZO = d / 2;
const XI = XO - t;
const ZI = ZO - t;

/** The liner stands up this far above the rim at the back, leaning on the open lid. */
export const PAPER_BACK_UP = 58;

type W3 = readonly [number, number, number];

/** A gently ragged paper edge from a to b (world points), deterministic. */
function raggedEdge(a: W3, b: W3, seed: number, amp = 3) {
  const out: Pt[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const wobble =
      i === 0 || i === steps ? 0 : Math.sin(seed + i * 2.3) * amp + Math.sin(seed * 1.7 + i * 5.1) * amp * 0.5;
    out.push(project(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + wobble, a[2] + (b[2] - a[2]) * k));
  }
  return out;
}

/** Static faces of the box, already projected. Drawn back to front. */
export const faces = {
  shadow: [
    project(-XO - 26, 0, -ZO - 10),
    project(XO + 26, 0, -ZO - 10),
    project(XO + 40, 0, ZO + 34),
    project(-XO - 40, 0, ZO + 34),
  ],
  backWall: [project(-XI, h, -ZI), project(XI, h, -ZI), project(XI, 0, -ZI), project(-XI, 0, -ZI)],
  leftWall: [project(-XI, h, -ZI), project(-XI, h, ZI), project(-XI, 0, ZI), project(-XI, 0, -ZI)],
  rightWall: [project(XI, h, -ZI), project(XI, 0, -ZI), project(XI, 0, ZI), project(XI, h, ZI)],
  floor: [project(-XI, 0, -ZI), project(XI, 0, -ZI), project(XI, 0, ZI), project(-XI, 0, ZI)],
  /** The liner: up the back wall and past the rim, leaning back on the lid. */
  paperBack: [
    project(-XI + 4, 0, -ZI),
    ...raggedEdge([-XI + 6, h + PAPER_BACK_UP, -ZI - 20], [XI - 30, h + PAPER_BACK_UP - 12, -ZI - 18], 3, 4),
    project(XI - 18, h, -ZI),
    project(XI - 18, 0, -ZI),
  ],
  /** Folds of liner on the side walls: a tall one on the left, a low one on the right. */
  paperLeft: [
    project(-XI, 0, -ZI),
    ...raggedEdge([-XI, h + 26, -ZI + 4], [-XI, h * 0.55, ZI - 40], 7, 3),
    project(-XI, 0, ZI - 40),
  ],
  paperRight: [
    project(XI, 0, -ZI + 30),
    ...raggedEdge([XI, h * 0.7, -ZI + 30], [XI, h * 0.35, ZI - 70], 2, 2.5),
    project(XI, 0, ZI - 70),
  ],
  rimBack: [project(-XO, h, -ZO), project(XO, h, -ZO), project(XI, h, -ZI), project(-XI, h, -ZI)],
  rimLeft: [project(-XO, h, -ZO), project(-XI, h, -ZI), project(-XI, h, ZI), project(-XO, h, ZO)],
  rimRight: [project(XO, h, -ZO), project(XO, h, ZO), project(XI, h, ZI), project(XI, h, -ZI)],
  rimFront: [project(-XO, h, ZO), project(-XI, h, ZI), project(XI, h, ZI), project(XO, h, ZO)],
  frontWall: [project(-XO, h, ZO), project(XO, h, ZO), project(XO, 0, ZO), project(-XO, 0, ZO)],
} satisfies Record<string, Pt[]>;

/**
 * The newspaper flap that spills over the front-left of the box and hangs
 * down outside it, the way HOOK packs it: its top lies over the front of the
 * food, it rolls over the rim and hangs down the front wall.
 */
export const flap = (() => {
  const x0 = -XO - 16;
  const x1 = -XO + 230;
  const inner = ZI - 40;
  const steps = 10;
  const at = (k: number) => x0 + (x1 - x0) * k;
  const top: Pt[] = [];
  const roll: Pt[] = [];
  const hem: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    top.push(project(at(k), h + 14 - 8 * k + Math.sin(i * 1.9) * 2, inner + 30 * k));
    roll.push(project(at(k) + 4, h + 7, ZO + 9));
    hem.push(project(at(k) + 6 - 14 * k, h - 30 - 18 * k + Math.sin(i * 2.7) * 3, ZO + 10));
  }
  return {
    /** The part lying over the front of the food and the rim. */
    top: [...top, ...roll.slice().reverse()] as Pt[],
    /** The part hanging down the outside of the front wall. */
    hang: [...roll, ...hem.slice().reverse()] as Pt[],
    /** The rolled edge where it goes over the rim. */
    roll,
    /** Floor area the flap hides from the camera, in world units, so food isn't put under it. */
    hides: { x1: x1 - 10, z0: inner - (h + 14) * 0.65 },
  };
})();

/**
 * An affine map from a flat rectangle (u across, v deep) onto a face, close
 * enough to the true perspective for paper print and stickers.
 */
function affine(origin: Pt, uEnd: Pt, vEnd: Pt, uLen: number, vLen: number) {
  return [
    (uEnd[0] - origin[0]) / uLen,
    (uEnd[1] - origin[1]) / uLen,
    (vEnd[0] - origin[0]) / vLen,
    (vEnd[1] - origin[1]) / vLen,
    origin[0],
    origin[1],
  ] as const;
}

export type Matrix = readonly [number, number, number, number, number, number];

export const matrixString = (m: Matrix) => `matrix(${m.map((n) => r(n * 1000) / 1000).join(" ")})`;

/** The floor: u runs left to right, v from the back to the front. */
export const floorMatrix = affine(project(-XI, 0, -ZI), project(XI, 0, -ZI), project(-XI, 0, ZI), 2 * XI, 2 * ZI);
export const FLOOR_SIZE = [2 * XI, 2 * ZI] as const;

/** The liner on the back wall (u along x, v down from its top edge), the front wall's outside, and the flap. */
export const wallMatrix = {
  back: affine(
    project(-XI, h + PAPER_BACK_UP, -ZI - 20),
    project(XI, h + PAPER_BACK_UP, -ZI - 20),
    project(-XI, 0, -ZI),
    2 * XI,
    h + PAPER_BACK_UP,
  ),
  front: affine(project(-XO, h, ZO), project(XO, h, ZO), project(-XO, 0, ZO), w, h),
  flap: affine(
    project(-XO - 16, h + 7, ZO + 9),
    project(-XO + 230, h + 7, ZO + 9),
    project(-XO - 16, h - 40, ZO + 10),
    246,
    47,
  ),
  flapTop: affine(
    project(-XO - 16, h + 14, ZI - 40),
    project(-XO + 230, h + 6, ZI - 10),
    project(-XO - 16, h + 7, ZO + 9),
    246,
    60,
  ),
};

/** Is the lid's outside facing the camera at this angle (degrees)? */
function outsideVisible(theta: number) {
  const a = theta * DEG;
  return (CAM_Y - h) * Math.cos(a) - (CAM_Z + ZO) * Math.sin(a) > 0;
}

/**
 * The lid at `theta` degrees open (0 = shut). Returns its outline, which side
 * faces the camera, and an affine map for drawing on it: on the outside u
 * runs left to right and v from the hinge to the far edge; on the inside v
 * runs from the far edge down to the hinge, so print stays upright.
 */
export function lid(theta: number) {
  const a = theta * DEG;
  const far = (x: number) => project(x, h + d * Math.sin(a), -ZO + d * Math.cos(a));
  const hingeL = project(-XO, h, -ZO);
  const hingeR = project(XO, h, -ZO);
  const farL = far(-XO);
  const farR = far(XO);
  const outside = outsideVisible(theta);
  const m: Matrix = outside ? affine(hingeL, hingeR, farL, w, d) : affine(farL, farR, hingeL, w, d);
  return { points: [hingeL, hingeR, farR, farL] as [Pt, Pt, Pt, Pt], outside, matrix: m };
}

/** The inside floor in world units (x across, z from the back to the front). */
export const FLOOR = { x0: -XI, x1: XI, z0: -ZI, z1: ZI } as const;

/** The open top of the box, in art coordinates. */
export const OPENING = [project(-XO, h, -ZO), project(XO, h, -ZO), project(XO, h, ZO), project(-XO, h, ZO)] as const;

/** Middle of the shut lid: where the fishing hook catches the box at the end. */
export const LID_CENTRE = project(0, h, 0);

/**
 * Where a dragged thing counts as dropped in: the box as the camera sees
 * it, with a margin, reaching higher at the back for things held over it.
 */
export const DROP_ZONE = [
  project(-XO - 30, h + 130, -ZO - 20),
  project(XO + 30, h + 130, -ZO - 20),
  project(XO + 30, 0, ZO + 30),
  project(-XO - 30, 0, ZO + 30),
] as const;

/** Is (x, y) inside the convex polygon `points` (either winding)? */
export function inside(points: readonly Pt[], x: number, y: number) {
  let sign = 0;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[(i + 1) % points.length]!;
    const cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (cross === 0) continue;
    if (sign === 0) sign = Math.sign(cross);
    else if (Math.sign(cross) !== sign) return false;
  }
  return true;
}
