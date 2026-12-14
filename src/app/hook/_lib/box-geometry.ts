/**
 * HOOK's kraft takeaway box, as a 3D model seen through the camera that took
 * HOOK's own photo of it, flattened into the 2D coordinates the art is drawn
 * in. The box itself is that photo (cut into layers in /hook/box); this
 * model says where things in it go, how big they look and how the lid
 * swings.
 *
 * World units are design pixels: x to the right, y up, z towards the
 * viewer. The box stands on the counter (y = 0) centred on the origin, its
 * lid hinged along the top of the back wall. The camera numbers were fitted
 * to the photo's corners (they land within a pixel or two).
 */

const DEG = Math.PI / 180;

/** Camera: tilt, distance and focal length, fitted to HOOK's photo of the box. */
const ELEVATION = 11.459 * DEG;
const DISTANCE = 2206.2;
const FOCAL = 2269.7;
const TARGET_Y = 1563.6;

const SIN_E = Math.sin(ELEVATION);
const COS_E = Math.cos(ELEVATION);
const CAM_Y = TARGET_Y + DISTANCE * SIN_E;
const CAM_Z = DISTANCE * COS_E;

/** The same camera for the 3D layer: where it stands, how far it looks down, its focal length in art units. */
export const CAMERA = { y: CAM_Y, z: CAM_Z, elevation: ELEVATION, focal: FOCAL } as const;

/** Outer width, depth and wall height; wall thickness. One big compartment, like HOOK's real box. */
export const BOX = { w: 560, d: 321, h: 112, t: 6 } as const;

/**
 * The art's viewBox (the photo, 1000 x 1024 px, at 0.62) and where the
 * world origin lands in it.
 */
export const VIEW = { w: 620, h: 635, ox: 309.85, oy: -886.56 } as const;

/** How far the lid opens, in degrees from shut: as far as it is in the photo. */
export const LID_OPEN = 131.5;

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

/**
 * How a flat thing on the floor and an upright height look from the camera,
 * in the middle of the box, against a width: for drawing food.
 */
const S0 = scaleAt(0);
export const FLOOR_K = (project(0, 0, 1)[1] - project(0, 0, -1)[1]) / 2 / S0;
export const HEIGHT_K = (project(0, 0, 0)[1] - project(0, 1, 0)[1]) / S0;

const r = (n: number) => Math.round(n * 10) / 10;

export function poly(points: readonly Pt[]) {
  return points.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");
}

const { w, d, h, t } = BOX;
const XO = w / 2;
const ZO = d / 2;
const XI = XO - t;
const ZI = ZO - t;

/** The soft shadow the box casts on the counter. */
export const SHADOW = [
  project(-XO - 20, 0, -ZO - 6),
  project(XO + 20, 0, -ZO - 6),
  project(XO + 34, 0, ZO + 26),
  project(-XO - 34, 0, ZO + 26),
] as const;

/**
 * An affine map from a flat rectangle (u across, v deep) onto a face, close
 * enough to the true perspective for print on card.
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

/**
 * The crumpled newspaper makes a bed this high over the card floor: food
 * rests on it, so it stays in sight over the front wall like in the photo.
 */
export const BED = 30;

/** The paper bed: u runs left to right, v from the back to the front. */
export const floorMatrix = affine(project(-XI, BED, -ZI), project(XI, BED, -ZI), project(-XI, BED, ZI), 2 * XI, 2 * ZI);
export const FLOOR_SIZE = [2 * XI, 2 * ZI] as const;

/** Is the lid's outside facing the camera at this angle (degrees)? */
function outsideVisible(theta: number) {
  const a = theta * DEG;
  return (CAM_Y - h) * Math.cos(a) - (CAM_Z + ZO) * Math.sin(a) > 0;
}

/** An affine map taking three flat points (u, v) onto three art points: exact for a triangle. */
function triAffine(src: readonly Pt[], dst: readonly Pt[]): Matrix {
  const [[u0, v0], [u1, v1], [u2, v2]] = src as [Pt, Pt, Pt];
  const [[x0, y0], [x1, y1], [x2, y2]] = dst as [Pt, Pt, Pt];
  const du1 = u1 - u0,
    dv1 = v1 - v0,
    du2 = u2 - u0,
    dv2 = v2 - v0;
  const det = du1 * dv2 - du2 * dv1;
  const a = ((x1 - x0) * dv2 - (x2 - x0) * dv1) / det;
  const c = ((x2 - x0) * du1 - (x1 - x0) * du2) / det;
  const b = ((y1 - y0) * dv2 - (y2 - y0) * dv1) / det;
  const dd = ((y2 - y0) * du1 - (y1 - y0) * du2) / det;
  return [a, b, c, dd, x0 - a * u0 - c * v0, y0 - b * u0 - dd * v0];
}

/** A triangle pushed out a little from its middle, so two of them meet without a hairline. */
function grow(tri: readonly Pt[], by = 0.6): Pt[] {
  const cx = (tri[0]![0] + tri[1]![0] + tri[2]![0]) / 3;
  const cy = (tri[0]![1] + tri[1]![1] + tri[2]![1]) / 3;
  return tri.map(([x, y]) => {
    const l = Math.hypot(x - cx, y - cy) || 1;
    return [x + ((x - cx) / l) * by, y + ((y - cy) / l) * by] as Pt;
  });
}

/**
 * The lid at `theta` degrees open (0 = shut): its outline, which side faces
 * the camera and how dark that side looks, and how to lay a picture of that
 * side (w x d, its top row at the far edge on the inside and at the hinge
 * on the outside, so print stays upright) onto it: as two triangles, each
 * with its own exact map, which is as close to true perspective as SVG gets.
 */
export function lid(theta: number) {
  const a = theta * DEG;
  const outside = outsideVisible(theta);
  /** A point on the lid: u across from the left, v from the hinge out. */
  const at = (u: number, v: number) => project(-XO + u, h + v * Math.sin(a), -ZO + v * Math.cos(a));
  /** A point of the picture: its rows run from the hinge on the outside, from the far edge on the inside. */
  const pic = (u: number, row: number) => at(u, outside ? row : d - row);
  const hingeL = at(0, 0);
  const hingeR = at(w, 0);
  const farL = at(0, d);
  const farR = at(w, d);
  const t1: Pt[] = [
    [0, 0],
    [w, 0],
    [0, d],
  ];
  const t2: Pt[] = [
    [w, 0],
    [w, d],
    [0, d],
  ];
  const tri = (src: Pt[]) => {
    const dst = src.map(([u, row]) => pic(u, row));
    return { matrix: triAffine(src, dst), clip: grow(dst) };
  };
  // A small patch round the middle, for the logo on the outside.
  const mid: Pt[] = [
    [w / 2 - 120, d / 2 - 60],
    [w / 2 + 120, d / 2 - 60],
    [w / 2, d / 2 + 60],
  ];
  // Light falls from above: the inside darkens as it turns away from the photo's angle, the outside as it stands up.
  const shade = outside ? Math.min(0.22, theta / 200) : Math.min(0.3, Math.max(0, (LID_OPEN - theta) / 260));
  return {
    points: [hingeL, hingeR, farR, farL] as [Pt, Pt, Pt, Pt],
    outside,
    shade,
    tris: [tri(t1), tri(t2)] as const,
    /** For print on the outside (u across, rows from the hinge). */
    logo: triAffine(
      mid,
      mid.map(([u, row]) => at(u, row)),
    ),
  };
}

/** The inside floor in world units (x across, z from the back to the front). */
export const FLOOR = { x0: -XI, x1: XI, z0: -ZI, z1: ZI } as const;

/** The open top of the box, in art coordinates. */
export const OPENING = [project(-XO, h, -ZO), project(XO, h, -ZO), project(XO, h, ZO), project(-XO, h, ZO)] as const;

/** Just under the top of the back wall, in the middle: where the hook catches the shut box, from behind. */
export const BACK_CATCH = project(0, h - 10, -ZO);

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
