/**
 * The HOOK takeaway box, as a 3D model seen through one camera, flattened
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
const ELEVATION = 46 * DEG;
const DISTANCE = 2300;
const FOCAL = 2300;
const TARGET_Y = 40;

const SIN_E = Math.sin(ELEVATION);
const COS_E = Math.cos(ELEVATION);
const CAM_Y = TARGET_Y + DISTANCE * SIN_E;
const CAM_Z = DISTANCE * COS_E;

/** Outer width, depth and wall height; wall thickness; the divider's centre (x) and thickness. */
export const BOX = { w: 560, d: 310, h: 58, t: 7, divider: 40, dividerT: 6 } as const;

/** The box art's viewBox, and where the world origin lands in it. */
export const VIEW = { w: 620, h: 560, ox: 310, oy: 400 } as const;

/** How far the lid opens, in degrees from shut. */
export const LID_OPEN = 100;

export type Pt = readonly [number, number];

export function project(x: number, y: number, z: number): Pt {
  const dy = y - CAM_Y;
  const dz = z - CAM_Z;
  const depth = -dy * SIN_E - dz * COS_E;
  const up = dy * COS_E - dz * SIN_E;
  const s = FOCAL / depth;
  return [VIEW.ox + x * s, VIEW.oy - up * s];
}

/** Scale of a 1px world length at depth z (on the floor), for sizing things that stand in the box. */
export function scaleAt(z: number) {
  const dy = -CAM_Y;
  const dz = z - CAM_Z;
  return FOCAL / (-dy * SIN_E - dz * COS_E);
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
const DL = BOX.divider - BOX.dividerT / 2;
const DR = BOX.divider + BOX.dividerT / 2;
const DH = h - 5;

/** Paper creeps this far up the inside walls. */
const PAPER_UP = h * 0.62;

/** A gently ragged paper edge between a and b at height y (deterministic). */
function paperEdge(a: [number, number], b: [number, number], y: number, alongZ: boolean, seed: number): Pt[] {
  const out: Pt[] = [];
  const steps = 9;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const wobble = i === 0 || i === steps ? 0 : Math.sin(seed + i * 2.3) * 3.2 + Math.sin(seed * 1.7 + i * 5.1) * 1.6;
    const along = a[0] + (b[0] - a[0]) * k;
    const fixed = a[1];
    out.push(alongZ ? project(fixed, y + wobble, along) : project(along, y + wobble, fixed));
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
  floorLeft: [project(-XI, 0, -ZI), project(DL, 0, -ZI), project(DL, 0, ZI), project(-XI, 0, ZI)],
  floorRight: [project(DR, 0, -ZI), project(XI, 0, -ZI), project(XI, 0, ZI), project(DR, 0, ZI)],
  /** Liner paper on the back wall of each compartment, and on the outer side walls. */
  paperBackLeft: [project(-XI, 0, -ZI), ...paperEdge([-XI, -ZI], [DL, -ZI], PAPER_UP, false, 1), project(DL, 0, -ZI)],
  paperBackRight: [project(DR, 0, -ZI), ...paperEdge([DR, -ZI], [XI, -ZI], PAPER_UP, false, 4), project(XI, 0, -ZI)],
  paperLeft: [project(-XI, 0, -ZI), ...paperEdge([-ZI, -XI], [ZI, -XI], PAPER_UP, true, 7), project(-XI, 0, ZI)],
  paperRight: [project(XI, 0, -ZI), ...paperEdge([-ZI, XI], [ZI, XI], PAPER_UP, true, 2), project(XI, 0, ZI)],
  dividerFace: [project(DL, DH, -ZI), project(DL, DH, ZI), project(DL, 0, ZI), project(DL, 0, -ZI)],
  dividerTop: [project(DL, DH, -ZI), project(DR, DH, -ZI), project(DR, DH, ZI), project(DL, DH, ZI)],
  rimBack: [project(-XO, h, -ZO), project(XO, h, -ZO), project(XI, h, -ZI), project(-XI, h, -ZI)],
  rimLeft: [project(-XO, h, -ZO), project(-XI, h, -ZI), project(-XI, h, ZI), project(-XO, h, ZO)],
  rimRight: [project(XO, h, -ZO), project(XO, h, ZO), project(XI, h, ZI), project(XI, h, -ZI)],
  rimFront: [project(-XO, h, ZO), project(-XI, h, ZI), project(XI, h, ZI), project(XO, h, ZO)],
  frontWall: [project(-XO, h, ZO), project(XO, h, ZO), project(XO, 0, ZO), project(-XO, 0, ZO)],
} satisfies Record<string, Pt[]>;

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

/** Floor of each compartment: u runs left to right, v from the back to the front. */
export const floorMatrix = {
  left: affine(project(-XI, 0, -ZI), project(DL, 0, -ZI), project(-XI, 0, ZI), DL + XI, 2 * ZI),
  right: affine(project(DR, 0, -ZI), project(XI, 0, -ZI), project(DR, 0, ZI), XI - DR, 2 * ZI),
  sizeLeft: [DL + XI, 2 * ZI] as const,
  sizeRight: [XI - DR, 2 * ZI] as const,
};

/** Back wall (u along x, v downwards from the rim) and the front wall's outside. */
export const wallMatrix = {
  back: affine(project(-XI, h, -ZI), project(XI, h, -ZI), project(-XI, 0, -ZI), 2 * XI, h),
  front: affine(project(-XO, h, ZO), project(XO, h, ZO), project(-XO, 0, ZO), w, h),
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

/** Inside of each compartment on the floor, in world units (x across, z from the back to the front). */
export const COMPARTMENT = {
  left: { x0: -XI, x1: DL, z0: -ZI, z1: ZI },
  right: { x0: DR, x1: XI, z0: -ZI, z1: ZI },
} as const;

/** Screen height (art y) of the front rim: anything in the box lower than this is behind the front wall. */
export const FRONT_RIM_Y = project(0, h, ZO)[1];

/** The open top of the box, in art coordinates: things dropped inside this land in the box. */
export const OPENING = [project(-XO, h, -ZO), project(XO, h, -ZO), project(XO, h, ZO), project(-XO, h, ZO)] as const;

/** Middle of the shut lid: where the fishing hook catches the box at the end. */
export const LID_CENTRE = project(0, h, 0);

/**
 * Where a dragged product counts as dropped in: the box as the camera sees
 * it, with a margin, reaching higher at the back for things held over it.
 */
export const DROP_ZONE = [
  project(-XO - 30, h + 110, -ZO - 20),
  project(XO + 30, h + 110, -ZO - 20),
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
