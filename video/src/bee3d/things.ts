/*
 * What stands in the studio: the carton, the logo as a solid thing, and the phone with the
 * two app screens. All of it is built here, from the brand's own drawings.
 */
import * as THREE from "three";
import { BASE, CELL, DARK, LEFT, RIGHT, TOP, YELLOW } from "../balkanbee/logo";
import { block, outline, place, sheet, slab, type Ring } from "./shapes";
import { SCREENS, type Layer } from "./screens";
import { paint, type Look, type Paint } from "./studio";

export const KRAFT = "#CFA878";

type Solid = THREE.Mesh<THREE.BufferGeometry, Paint>;
/** A thing that also throws a shadow. */
export const solid = (g: THREE.BufferGeometry, m: Paint, shadow = true): Solid => {
  const mesh = new THREE.Mesh(g, m);
  if (shadow) mesh.layers.enable(1);
  return mesh;
};

/** Paper from close up: fibres, specks, and the faint waves of the board underneath. Grey is the tone, green and blue the slope. */
export const paper = (() => {
  let tile: THREE.Texture | undefined;
  return () => {
    if (tile) return tile;
    const N = 512;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const tone = new Float32Array(N * N);
    const high = new Float32Array(N * N);
    const put = (a: Float32Array, x: number, y: number, v: number) => (a[(((y | 0) % N) + N) % N * N + ((((x | 0) % N) + N) % N)] += v);
    for (let k = 0; k < 5200; k++) {
      const x = rnd() * N;
      const y = rnd() * N;
      const a = (rnd() - 0.5) * 1.3 + (rnd() < 0.25 ? Math.PI / 2 : 0);
      const l = 5 + rnd() * 26;
      const v = (rnd() - 0.52) * 0.15;
      for (let s = 0; s < l; s++) {
        const w = Math.sin((Math.PI * s) / l);
        put(tone, x + Math.cos(a) * s, y + Math.sin(a) * s, v * w);
        put(high, x + Math.cos(a) * s, y + Math.sin(a) * s, Math.abs(v) * 3 * w);
      }
    }
    // Clouds: a few soft waves that fit the tile.
    const waves = Array.from({ length: 26 }, () => ({ u: Math.round((rnd() - 0.5) * 14), v: Math.round((rnd() - 0.5) * 14), p: rnd() * 6.28, a: 0.05 + rnd() * 0.05 }));
    const px = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = 0;
        for (const w of waves) c += w.a * Math.sin((6.2832 * (w.u * x + w.v * y)) / N + w.p);
        const flute = Math.sin((6.2832 * 40 * x) / N);
        const t = tone[i] + c * 0.09 + (rnd() - 0.5) * 0.14 + flute * 0.03;
        const h = (ax: number, ay: number) => high[(((y + ay + N) % N) * N + ((x + ax + N) % N)) as number];
        const sx = h(1, 0) - h(-1, 0) + Math.cos((6.2832 * 40 * x) / N) * 0.14 + (rnd() - 0.5) * 0.25;
        const sy = h(0, 1) - h(0, -1) + (rnd() - 0.5) * 0.25;
        px.set([128 + t * 255, 128 + sx * 90, 128 + sy * 90, 255].map((v) => Math.max(0, Math.min(255, v))), i * 4);
      }
    tile = new THREE.DataTexture(px, N, N);
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
    tile.generateMipmaps = true;
    tile.minFilter = THREE.LinearMipmapLinearFilter;
    tile.magFilter = THREE.LinearFilter;
    tile.anisotropy = 8;
    tile.needsUpdate = true;
    return tile;
  };
})();

/** Carton in any colour. */
export const board = (color: THREE.ColorRepresentation, more: Look = {}) => paint({ color, rough: 0.8, gloss: 0.12, grain: paper(), grainSize: 420, grainDepth: 0.42, bump: 0.5, ...more });

/** A strip `wide` across that follows a path of (y, z) points: tape over the edges of a box. uv.y runs from 0 to 1 along it. */
export const ribbon = (wide: number, path: [number, number][]) => {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const run = [0];
  path.forEach((p, i) => i && run.push(run[i - 1] + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1])));
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The path climbs the front and goes back over the top: its outside is up and in front.
    const n = [0, -(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    for (const s of [-0.5, 0.5]) {
      pos.push(s * wide, p[0], p[1]);
      nor.push(...n);
      uv.push(s + 0.5, run[i] / run[run.length - 1]);
    }
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

/** The logo's outlines around its middle, one unit a pixel of its 256 box, y up. */
const mark = (d: string, k = 1) => place(outline(d, 18), k, -128, -128, true);
export const MARK = { base: (k = 1) => mark(BASE, k), cell: (k = 1) => mark(CELL, k), top: (k = 1) => mark(TOP, k), left: (k = 1) => mark(LEFT, k), right: (k = 1) => mark(RIGHT, k) };
/** The three pieces of the bee, printed flat. `k` is the size of the whole logo's box over 256. */
export const print = (k: number) => sheet([...MARK.top(k), ...MARK.left(k), ...MARK.right(k)]);
/** The whole logo printed flat: the yellow ground, and the pieces a hair above it. */
export const printed = (k: number, look: (c: string) => Paint = (c) => board(c, { grainDepth: 0.2, bump: 0.2 })) => {
  const g = new THREE.Group();
  const base = solid(sheet(MARK.base(k)), look(YELLOW), false);
  const bits = solid(print(k), look(DARK), false);
  bits.position.z = 0.4;
  g.add(base, bits);
  return g;
};

/** A closed carton with its seam and its tape. The tape's `uniforms.uReveal` draws it on, from the front to the back. */
export const carton = (w: number, h: number, d: number, color: THREE.ColorRepresentation, tape: THREE.ColorRepresentation) => {
  const g = new THREE.Group();
  const r = Math.min(w, h, d) * 0.018 + 2;
  const wide = Math.min(w, d) * 0.17;
  const body = solid(crateOf(w, h, d, r), board(color));
  const seam = solid(new THREE.PlaneGeometry(1.6, d - r * 2), paint({ color: "#3a2a1a", rough: 1, opacity: 0.55 }), false);
  seam.rotation.x = -Math.PI / 2;
  seam.position.y = h + 0.3;
  const down = h * 0.24;
  const t = 0.7;
  const R = r + t;
  const path: [number, number][] = [[h - r - down, d / 2 + t]];
  for (let i = 0; i <= 8; i++) path.push([h - r + Math.sin((i / 8) * (Math.PI / 2)) * R, d / 2 - r + Math.cos((i / 8) * (Math.PI / 2)) * R]);
  for (let i = 0; i <= 8; i++) path.push([h - r + Math.cos((i / 8) * (Math.PI / 2)) * R, -d / 2 + r - Math.sin((i / 8) * (Math.PI / 2)) * R]);
  path.push([h - r - down, -d / 2 - t]);
  const strip = solid(ribbon(wide, path), paint({ color: tape, rough: 0.34, gloss: 0.7, walls: 0.7 }), false);
  g.add(body, seam, strip);
  return { group: g, body, seam, tape: strip };
};
const crateOf = (w: number, h: number, d: number, r: number) => {
  const g = block([slab(w, h, r, 2, 5)], d, r, r, 4);
  g.translate(0, h / 2, -d / 2);
  return g;
};

/** The logo as a solid thing, 256 units large around its middle, facing +z. */
export const emblem = () => {
  const g = new THREE.Group();
  const satin = (color: string) => paint({ color, rough: 0.3, gloss: 0.9, walls: 0.55 });
  const deep = 30;
  const base = solid(block(MARK.base(), deep, 3.2, 3.2, 6), satin(YELLOW));
  base.position.z = -deep / 2;
  const piece = (rings: Ring[]) => {
    const m = solid(block(rings, deep + 9, 2.6, 2.6, 6), satin(DARK));
    m.position.z = -deep / 2 - 4.5;
    return m;
  };
  const [top, left, right] = [piece(MARK.top()), piece(MARK.left()), piece(MARK.right())];
  g.add(base, top, left, right);
  return { group: g, base, top, left, right };
};

const loader = new THREE.TextureLoader();
export const waiting: Promise<unknown>[] = [];
export const texture = (url: string) => {
  let done: (v: unknown) => void;
  waiting.push(new Promise((r) => (done = r)));
  const t = loader.load(url, () => done(0), undefined, () => console.error("cannot load " + url));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

export const PHONE = { w: 427, h: 885, d: 50 };
/** The phone, in points of its 393 x 852 screen, its middle at the origin, the screen facing +z. */
export const phone = () => {
  const g = new THREE.Group();
  const { w, h, d } = PHONE;
  const metal = paint({ color: "#b9b6b0", rough: 0.32, metal: 1, walls: 0.75 });
  const glass = paint({ color: "#050506", rough: 0.06, gloss: 1, walls: 0.22 });
  const frame = solid(block([slab(w, h, 84, 2.45, 26)], d, 13, 13, 9), metal);
  frame.position.z = -d / 2;
  const front = solid(block([slab(w - 8, h - 8, 80, 2.45, 26)], 3.2, 2.2, 0, 4), glass, false);
  front.position.z = d / 2 - 1.6;
  const back = solid(block([slab(w - 8, h - 8, 80, 2.45, 26)], 3.2, 2.2, 0, 4), paint({ color: "#3a3937", rough: 0.42, gloss: 1, walls: 0.5 }), false);
  back.rotation.y = Math.PI;
  back.position.z = -d / 2 + 1.6;
  g.add(frame, front, back);
  // Buttons, and the thin lines where the aerials end.
  const button = (x: number, y: number, l: number) => {
    const b = solid(block([slab(15, l, 7, 2, 6)], 7, 2.2, 0, 3), metal, false);
    b.rotation.y = (Math.sign(x) * Math.PI) / 2;
    b.position.set(x - Math.sign(x) * 3.2, y, 0);
    g.add(b);
  };
  button(-w / 2, 262, 30);
  button(-w / 2, 188, 62);
  button(-w / 2, 112, 62);
  button(w / 2, 150, 98);
  for (const [x, y] of [[-1, 330], [1, 330], [-1, -330], [1, -330]]) {
    const l = solid(new THREE.PlaneGeometry(d - 22, 5), paint({ color: "#8f8c86", rough: 0.6, gloss: 0.4 }), false);
    l.rotation.y = (x * Math.PI) / 2;
    l.position.set(x * (w / 2 + 0.25), y, 0);
    g.add(l);
  }
  // The camera on its back.
  const isle = solid(block([slab(196, 204, 62, 2.4, 14)], 13, 6, 0, 5), paint({ color: "#3f3e3c", rough: 0.36, gloss: 1, walls: 0.5 }), false);
  isle.rotation.y = Math.PI;
  isle.position.set(w / 2 - 118, h / 2 - 122, -d / 2 - 1);
  g.add(isle);
  const ring = (r: number, z: number, m: Paint) => {
    const c = solid(block([Array.from({ length: 48 }, (_, i) => new THREE.Vector2(Math.cos((i / 48) * 2 * Math.PI) * r, Math.sin((i / 48) * 2 * Math.PI) * r))], z, 2.5, 0, 4), m, false);
    return c;
  };
  for (const [x, y] of [[42, 46], [42, -46], [-48, 0]]) {
    const outer = ring(40, 12, metal);
    outer.position.set(x, y, 12);
    const lens = ring(33, 1.5, paint({ color: "#08080b", rough: 0.05, gloss: 1.6, walls: 0.35 }));
    lens.position.set(x, y, 23.4);
    isle.add(outer, lens);
  }

  // The screen, in front of the glass by a hair. Its corners are cut by its own outline.
  const screen = new THREE.Group();
  screen.position.z = d / 2 + 1.75;
  g.add(screen);
  const pane = slab(393, 852, 66, 2.45, 26);
  const layers = {} as Record<Layer, Solid>;
  (Object.keys(SCREENS) as Layer[]).forEach((name, i) => {
    const [l, t, r, b] = SCREENS[name];
    const m = paint({ map: texture(`/bee3d/ui/${name}.png`), flat: 1, opacity: 1, color: "#ffffff" });
    const whole = name.endsWith("base");
    const geo = whole ? sheet([pane]) : new THREE.PlaneGeometry(r - l, b - t);
    if (whole) {
      const p = geo.getAttribute("position");
      const uv = geo.getAttribute("uv");
      for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 393 + 0.5, p.getY(k) / 852 + 0.5);
    }
    const mesh = solid(geo, m, false);
    mesh.position.set((l + r) / 2 - 393 / 2, 852 / 2 - (t + b) / 2, whole ? 0 : 0.5);
    mesh.renderOrder = whole ? 10 : 20 + i;
    layers[name] = mesh;
    screen.add(mesh);
  });
  const island = solid(sheet([slab(125, 36.5, 18.2, 2, 14)]), paint({ color: "#000000", flat: 1, opacity: 1 }), false);
  island.position.set(0, 852 / 2 - 29.7, 0.7);
  island.renderOrder = 12;
  screen.add(island);
  // What the glass in front of the picture reflects. The parts that fly are drawn after it, and
  // take on their own share of it (uShine) as they sink into the glass.
  const shine = solid(sheet([slab(w - 13, h - 13, 77, 2.45, 26)]), paint({ color: "#000000", flat: 1, additive: true }), false);
  shine.material.uniforms.uShine.value = 1;
  shine.material.depthWrite = false;
  shine.position.z = 1.1;
  shine.renderOrder = 13;
  screen.add(shine);
  return { group: g, screen, layers, island, shine };
};
