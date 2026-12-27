/*
 * Solid shapes from drawings: an outline (an SVG path, or points) becomes a flat cut-out or
 * a block with softly rounded edges.
 */
import * as THREE from "three";

export type Ring = THREE.Vector2[];

/** The outlines of an SVG path, as many short straight pieces. Knows M L H V C Q Z, all absolute. */
export const outline = (d: string, curve = 14): Ring[] => {
  const rings: Ring[] = [];
  let ring: Ring = [];
  let x = 0;
  let y = 0;
  const go = (nx: number, ny: number) => {
    x = nx;
    y = ny;
    const last = ring[ring.length - 1];
    if (!last || Math.hypot(last.x - x, last.y - y) > 1e-5) ring.push(new THREE.Vector2(x, y));
  };
  for (const [, op, body] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
    const n = (body.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number);
    if (op === "M") {
      ring = [];
      rings.push(ring);
      go(n[0], n[1]);
      for (let i = 2; i < n.length; i += 2) go(n[i], n[i + 1]);
    } else if (op === "L") for (let i = 0; i < n.length; i += 2) go(n[i], n[i + 1]);
    else if (op === "H") n.forEach((v) => go(v, y));
    else if (op === "V") n.forEach((v) => go(x, v));
    else if (op === "C")
      for (let i = 0; i < n.length; i += 6) {
        const [x0, y0] = [x, y];
        for (let k = 1; k <= curve; k++) {
          const t = k / curve;
          const s = 1 - t;
          const at = (a: number, b: number, c: number, e: number) => s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * e;
          go(at(x0, n[i], n[i + 2], n[i + 4]), at(y0, n[i + 1], n[i + 3], n[i + 5]));
        }
      }
    else if (op === "Q")
      for (let i = 0; i < n.length; i += 4) {
        const [x0, y0] = [x, y];
        for (let k = 1; k <= curve; k++) {
          const t = k / curve;
          const s = 1 - t;
          go(s * s * x0 + 2 * s * t * n[i] + t * t * n[i + 2], s * s * y0 + 2 * s * t * n[i + 1] + t * t * n[i + 3]);
        }
      }
  }
  return rings.map((r) => (r.length > 1 && r[0].distanceTo(r[r.length - 1]) < 1e-4 ? r.slice(0, -1) : r)).filter((r) => r.length > 2);
};

/** Moves and scales outlines. The logo's drawing has y going down: `flip` turns it up. */
export const place = (rings: Ring[], k: number, x = 0, y = 0, flip = false): Ring[] => rings.map((r) => r.map((p) => new THREE.Vector2((p.x + x) * k, (p.y + y) * k * (flip ? -1 : 1))));

const area = (r: Ring) => r.reduce((s, p, i) => s + p.cross(r[(i + 1) % r.length]), 0) / 2;
const inside = (p: THREE.Vector2, r: Ring) => {
  let hit = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i].y > p.y !== r[j].y > p.y && p.x < ((r[j].x - r[i].x) * (p.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) hit = !hit;
  return hit;
};

/** Sorts outlines into shapes with their holes: the outside runs left round, holes run right round. */
const sort = (rings: Ring[]) => {
  const depth = rings.map((r) => rings.filter((o) => o !== r && inside(r[0], o)).length);
  const shapes = rings.flatMap((r, i) => (depth[i] % 2 ? [] : [{ out: area(r) < 0 ? [...r].reverse() : r, holes: [] as Ring[], level: depth[i] }]));
  rings.forEach((r, i) => {
    if (depth[i] % 2 === 0) return;
    const home = shapes.filter((s) => s.level === depth[i] - 1 && inside(r[0], s.out))[0];
    home?.holes.push(area(r) > 0 ? [...r].reverse() : r);
  });
  return shapes;
};

const build = (pos: number[], nor: number[], uv: number[], idx: number[]) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

/** A cut-out without thickness, facing +z. */
export const sheet = (rings: Ring[]) => {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const { out, holes } of sort(rings)) {
    const base = pos.length / 3;
    [out, ...holes].forEach((r) => r.forEach((p) => pos.push(p.x, p.y, 0)));
    THREE.ShapeUtils.triangulateShape(out, holes).forEach((t) => idx.push(...t.map((i) => base + i)));
  }
  const n = pos.length / 3;
  return build(pos, Array.from({ length: n }, () => [0, 0, 1]).flat(), Array.from({ length: n }, (_, i) => [pos[i * 3], pos[i * 3 + 1]]).flat(), idx);
};

/**
 * A block from z = 0 up to z = `high`, its edges rounded by `round` in front and `back` behind.
 * Curves are shaded smoothly, corners sharper than about 40 degrees stay corners.
 */
export const block = (rings: Ring[], high: number, round = 0, back = round, steps = 5) => {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  // From the back edge to the front edge: how far in, how high, and where the surface looks.
  const profile: { d: number; z: number; out: number; up: number }[] = [];
  for (let i = 0; i <= (back ? steps : 0); i++) {
    const a = back ? (i / steps) * (Math.PI / 2) : Math.PI / 2;
    profile.push({ d: back * (1 - Math.sin(a)), z: back * (1 - Math.cos(a)), out: Math.sin(a), up: -Math.cos(a) });
  }
  for (let i = 0; i <= (round ? steps : 0); i++) {
    const a = round ? (i / steps) * (Math.PI / 2) : 0;
    profile.push({ d: round * (1 - Math.cos(a)), z: high - round * (1 - Math.sin(a)), out: Math.cos(a), up: Math.sin(a) });
  }
  for (const { out, holes } of sort(rings)) {
    const inset: { front: Ring[]; back: Ring[] } = { front: [], back: [] };
    for (const r of [out, ...holes]) {
      const n = r.length;
      const edge = r.map((p, i) => {
        const q = r[(i + 1) % n];
        const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        return new THREE.Vector2((q.y - p.y) / l, -(q.x - p.x) / l);
      });
      const miter = r.map((_, i) => {
        const a = edge[(i + n - 1) % n];
        const b = edge[i];
        const m = a.clone().add(b);
        const l = m.lengthSq() || 1;
        return m.multiplyScalar(Math.min(2 / l, 1.6 / Math.sqrt(l)));
      });
      const soft = r.map((_, i) => edge[(i + n - 1) % n].dot(edge[i]) > 0.76);
      const mean = r.map((_, i) => edge[(i + n - 1) % n].clone().add(edge[i]).normalize());
      const base = pos.length / 3;
      for (const q of profile)
        r.forEach((p, i) => {
          const x = p.x - miter[i].x * q.d;
          const y = p.y - miter[i].y * q.d;
          for (const e of [soft[i] ? mean[i] : edge[(i + n - 1) % n], soft[i] ? mean[i] : edge[i]]) {
            pos.push(x, y, q.z);
            nor.push(e.x * q.out, e.y * q.out, q.up);
            uv.push(x, y);
          }
        });
      const row = n * 2;
      for (let k = 0; k + 1 < profile.length; k++)
        for (let i = 0; i < n; i++) {
          const a = base + k * row + i * 2 + 1;
          const b = base + k * row + ((i + 1) % n) * 2;
          idx.push(a, b, b + row, a, b + row, a + row);
        }
      inset.front.push(r.map((p, i) => new THREE.Vector2(p.x - miter[i].x * round, p.y - miter[i].y * round)));
      inset.back.push(r.map((p, i) => new THREE.Vector2(p.x - miter[i].x * back, p.y - miter[i].y * back)));
    }
    for (const [side, z, up] of [["front", high, 1], ["back", 0, -1]] as const) {
      const base = pos.length / 3;
      const [o, ...h] = inset[side];
      [o, ...h].forEach((r) => r.forEach((p) => (pos.push(p.x, p.y, z), nor.push(0, 0, up), uv.push(p.x, p.y))));
      THREE.ShapeUtils.triangulateShape(o, h).forEach(([a, b, c]) => idx.push(base + a, base + (up > 0 ? b : c), base + (up > 0 ? c : b)));
    }
  }
  return build(pos, nor, uv, idx);
};

/** A hexagon that stands on a corner: how far its sides are from the middle, and the radius of its corners. */
export const hexagon = (side: number, r: number, steps = 24): Ring =>
  Array.from({ length: 6 }, (_, c) => {
    const way = Math.PI / 6 + (c * Math.PI) / 3;
    const far = (side - r) / Math.cos(Math.PI / 6);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const a = way + (i / steps - 0.5) * (Math.PI / 3);
      return new THREE.Vector2(Math.cos(way) * far + Math.cos(a) * r, Math.sin(way) * far + Math.sin(a) * r);
    });
  }).flat();

/** A rectangle around the middle whose corners swing in gently, as on a phone. `r` is how far the corner reaches. */
export const slab = (w: number, h: number, r: number, n = 2, steps = 18): Ring => {
  const p: Ring = [];
  for (let c = 0; c < 4; c++)
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      const u = Math.pow(Math.cos(a), 2 / n);
      const v = Math.pow(Math.sin(a), 2 / n);
      const [x, y] = c === 0 ? [u, v] : c === 1 ? [-v, u] : c === 2 ? [-u, -v] : [v, -u];
      const sx = c === 0 || c === 3 ? 1 : -1;
      const sy = c < 2 ? 1 : -1;
      p.push(new THREE.Vector2(sx * (w / 2 - r) + x * r, sy * (h / 2 - r) + y * r));
    }
  return p.filter((q, i) => q.distanceTo(p[(i + p.length - 1) % p.length]) > 1e-4);
};
