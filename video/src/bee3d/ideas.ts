/*
 * 2.2 to 8 s, flat: the four ideas as the drawings they are. The carton seen from its corner is
 * a hexagon with three lines; the hexagon is a cell among cells; the cell comes apart into a head
 * and two wings; a dark one opens over them and is a speech bubble. All four lie side by side,
 * slide together and are the logo, and the picture goes into its yellow.
 *
 * Everything lies on the page and moves in straight lines, and each drawing comes out from
 * behind the one before it. One unit is a pixel of the logo's own 256 box.
 */
import * as THREE from "three";
import { BASE, CELL_W, DARK, GUIDES, LEFT, RIGHT, TOP, YELLOW } from "../balkanbee/logo";
import { TYPE } from "../balkanbee/type";
import { HITS, T } from "./clock";
import { DEG, ease, EZ, land, lerp, move, zoom } from "./motion";
import { DRAWN, FLAT, front } from "./origin";
import { TITLE, type } from "./page";
import { hexagon, outline, place, sheet, type Ring } from "./shapes";
import { paint, type Studio } from "./studio";

const GREY = "#8d8a8b";
const drawing = (d: string) => place(outline(d, 18), 1, -128, -128);
const SIDE = CELL_W / 2;
/** The logo's hexagon without its tail. This large its own outline shows every knot, so the cells are drawn exactly. */
export const HEX = hexagon(SIDE, 24);
/** How large a drawing is that stands alone, as large as the carton was. */
const BIG = DRAWN.side / SIDE;
/** The bee is a little smaller: there are words around it. */
const BEE = 2.12;
/** A cell of the honeycomb, and from one to the next. */
const SMALL = 1.08;
const PITCH = CELL_W * 1.055;
/** Four side by side: how large, and how far from the middle. */
const FOUR = { k: 1.26, x: 196, y: 204 };
/** Nothing reaches farther than this from the middle. */
const EDGE = 385;
/** The logo, and the middle of the picture under a title. */
const LOGO = 2.2;
const STAGE = 1040;
/** So large the cells lie on the logo's ground without a corner sticking out. */
const WITHIN = 0.985;
/** The point of the logo's yellow that the picture goes into, and how far: there is room for the whole picture around it. */
const INTO = { x: 94, y: 93, k: 40 };

const angle = (deg: number) => new THREE.Vector2(Math.cos(deg * DEG), -Math.sin(deg * DEG));

/** The outline of a cell between the carton's sharp corners (0) and the logo's round ones (1). */
const cell = () => {
  const N = 720;
  const reach = (ring: Ring, a: THREE.Vector2) => {
    let far = 0;
    ring.forEach((p, i) => {
      const e = ring[(i + 1) % ring.length].clone().sub(p);
      const det = a.cross(e);
      if (Math.abs(det) < 1e-9) return;
      const s = p.cross(a) / det;
      if (s >= -1e-6 && s <= 1 + 1e-6) far = Math.max(far, p.cross(e) / det);
    });
    return far;
  };
  const ways = Array.from({ length: N }, (_, i) => angle((i * 360) / N));
  const sharp = ways.map((_, i) => SIDE / Math.cos(((((i * 360) / N + 30) % 60) - 30) * DEG));
  const round = ways.map((a) => reach(HEX, a));
  const g = sheet([ways.map((a) => a.clone().multiplyScalar(SIDE))]);
  const at = g.getAttribute("position");
  return { g, set: (t: number) => (ways.forEach((a, i) => at.setXY(i, a.x * lerp(sharp[i], round[i], t), a.y * lerp(sharp[i], round[i], t))), (at.needsUpdate = true)) };
};

export const ideas = (studio: Studio) => {
  // The camera of the page: at the end it goes into the logo.
  const view = new THREE.Group();
  studio.page.add(view);
  const group = () => {
    const g = new THREE.Group();
    view.add(g);
    return g;
  };
  const cut = (g: THREE.BufferGeometry, color: string, home: THREE.Object3D, order: number) => {
    const m = paint({ color, flat: 1, opacity: 1, side: THREE.DoubleSide });
    m.depthTest = m.depthWrite = false;
    const mesh = new THREE.Mesh(g, m);
    mesh.renderOrder = order;
    home.add(mesh);
    return mesh;
  };
  const stroke = (color: string, home: THREE.Object3D, order: number) => {
    const line = cut(new THREE.PlaneGeometry(1, 1), color, home, order);
    /** From one point to another, `wide` across. */
    return Object.assign(line, {
      go: (a: THREE.Vector2, b: THREE.Vector2, wide: number) => {
        const d = b.clone().sub(a);
        line.visible = d.length() > 0.01;
        line.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0);
        line.rotation.z = Math.atan2(d.y, d.x);
        line.scale.set(Math.max(0.001, d.length()), wide, 1);
      },
    });
  };
  const whole = sheet([HEX]);

  // The package: a hexagon, and the edges of a box.
  const pack = group();
  const face = cell();
  const packed = cut(face.g, YELLOW, pack, 6);
  const rays = [150, 30, 270].map((deg) => ({ line: stroke(DARK, pack, 7), way: angle(deg) }));
  const drawn = [0, 1, 2].map(() => stroke(DARK, view, 7)); // the same three while the carton still turns

  // The honeycomb: one cell, and six around it.
  const comb = group();
  const heart = cut(whole, YELLOW, comb, 5);
  const around = [0, 180, 60, 120, -60, -120].map((deg, i) => ({ m: cut(whole, YELLOW, comb, 4), way: angle(deg), pair: i >> 1 }));

  // The bee: its head and its wings, which come apart in the directions of the box's sides.
  const bee = group();
  // Each piece has a dark one on it, which grows out of its middle: the logo's.
  const bits = ([[TOP, 90], [LEFT, 210], [RIGHT, 330]] as const).map(([d, deg]) => {
    const rings = drawing(d);
    const box = new THREE.Box2().setFromPoints(rings[0]).getCenter(new THREE.Vector2());
    const g = sheet(rings.map((r) => r.map((p) => p.clone().sub(box))));
    return { yellow: cut(g, YELLOW, bee, 8), dark: cut(g, DARK, bee, 8.5), box, way: angle(deg) };
  });
  const names = ([[TYPE.head, 90, -26], [TYPE.leftWing, 210, 58], [TYPE.rightWing, 330, 58]] as const).map(([line, deg, y], i) => {
    const way = angle(deg);
    const from = way.clone().multiplyScalar((SIDE / Math.cos(30 * DEG) + 16) * BEE).add(new THREE.Vector2(540, DRAWN.y));
    const to = from.clone().addScaledVector(way, 46);
    const at = HITS.parts[i];
    return { line: stroke(GREY, view, 9), from, to, at, word: type(studio, { line, x: to.x, y: to.y + y, s: 34, at, every: 0, out: T.chat - 12 }) };
  });

  // The speech bubble: the logo's ground with its tail, a dark cell on it, three dots.
  const chat = group();
  const tail = cut(sheet(drawing(BASE)), YELLOW, chat, 20);
  const dark = cut(whole, DARK, chat, 21);
  const dots = [-40, 0, 40].map((x) => {
    const m = cut(new THREE.CircleGeometry(12, 64), YELLOW, chat, 22);
    m.position.x = x;
    return m;
  });

  // The long lines of the construction sheet, along the four slanting sides.
  const guides = GUIDES.map(([x1, y1, x2, y2], i) => {
    const [a, b] = [new THREE.Vector2(x1 - 128, y1 - 128), new THREE.Vector2(x2 - 128, y2 - 128)];
    // As long as on the sheet, as far as the film's frame allows.
    const trim = (p: THREE.Vector2, q: THREE.Vector2) => p.clone().lerp(q, Math.max(0, (Math.abs(p.x) - EDGE / LOGO) / Math.abs(q.x - p.x)));
    return { line: stroke(DARK, view, 9), a: trim(a, b), b: trim(b, a), at: T.logo - 10 + i * 4 };
  });

  // The title lies on the same page: when the picture goes into the logo, it stays behind.
  const title = [
    type(studio, { line: TYPE.ideas, y: TITLE.a, s: TITLE.s, at: T.ideas, home: view }),
    type(studio, { line: TYPE.logo, y: TITLE.b, s: TITLE.s, at: T.logo - 10, stop: true, home: view }),
  ];

  return (f: number) => {
    view.visible = f > T.package && f < T.yellow + 2;
    names.forEach((n) => n.word(f));
    if (!view.visible) return;
    title.forEach((t) => t(f));
    const flat = f >= FLAT;

    // ---- where they are: one after another in the middle, all four side by side, and together
    const four = f > T.ideas - 16;
    const apart = HITS.apart.map((at) => move(f, at, 40));
    const one = move(f, T.logo - 1, 34);
    // In the middle each is as large as the one before leaves off. Behind the bubble they are a little smaller than it.
    const middle = four ? BIG * 0.9 : zoom(zoom(BIG, SMALL, move(f, T.honeycomb, 44)), BEE, move(f, T.bee - 4, 36));
    const slot = (g: THREE.Group, i: number, x: number, y: number, from = middle, to = FOUR.k) => {
      const away = apart[i] * (1 - one);
      g.position.set(540 + x * FOUR.x * away, lerp(DRAWN.y, STAGE, apart[0]) + y * FOUR.y * away, 0);
      g.scale.setScalar(zoom(zoom(from, to, apart[i]), LOGO, one));
    };
    slot(chat, 0, 1, 1, BIG);
    slot(comb, 1, 1, -1);
    slot(pack, 2, -1, -1);
    slot(bee, 3, -1, 1, middle, FOUR.k * 1.08); // its pieces lie a little inside the hexagon

    // ---- the package
    pack.visible = (flat && f < T.honeycomb) || (four && f < T.logo + 20);
    face.set(ease(f, FLAT, FLAT + 16, EZ.soft));
    packed.scale.setScalar(lerp(1, WITHIN, one));
    const reach = 1.22 * land(f, T.package + 10, 34) * (1 - ease(f, T.honeycomb - 13, T.honeycomb - 1, EZ.go));
    const again = lerp(0.9, 1.14, apart[2]) * (1 - ease(f, T.logo - 14, T.logo - 2, EZ.go));
    const ray = four ? (again * SIDE) / Math.cos(30 * DEG) : (reach * DRAWN.edge) / BIG;
    rays.forEach((r) => r.line.go(new THREE.Vector2(), r.way.clone().multiplyScalar(ray), four ? 3 / FOUR.k : 4 / BIG));
    // As long as the carton still turns, the lines lie on its edges.
    const [mid, ...ends] = flat ? [] : front(studio);
    drawn.forEach((l, i) => (l.visible = !flat) && l.go(mid, mid.clone().lerp(ends[i], reach), 4));

    // ---- the honeycomb
    comb.visible = (flat && f < T.bee + 14) || (four && f < T.logo + 20);
    heart.visible = f >= T.honeycomb - 14;
    // It breaks where the pieces of the bee are: what is left of the cells draws back into the middle.
    const left = Math.max(0.001, 1 - ease(f, T.bee - 5, T.bee + 10, EZ.inOut));
    const k = four ? lerp(0.34, WITHIN, one) : left;
    heart.scale.setScalar(k);
    around.forEach((c) => {
      const out = four ? 1 - move(f, T.logo - 3, 30) : move(f, HITS.cells[c.pair] + 1, 30) * (1 - move(f, T.bee - 9, 26));
      const far = PITCH * out * (four ? k : 1);
      c.m.visible = out > 0.0005;
      c.m.position.set(c.way.x * far, c.way.y * far, 0);
      c.m.scale.setScalar(k);
    });

    // ---- the bee
    bee.visible = (f > T.bee - 6 && f < T.chat + 10) || four;
    const open = 15 * move(f, HITS.bee + 1, 38) * (1 - move(f, T.chat - 7, 28));
    // The dark goes from the bubble into the bee.
    const dye = ease(f, T.logo - 13, T.logo + 3, EZ.inOut);
    for (const b of bits) {
      for (const m of [b.yellow, b.dark]) m.position.set(b.box.x + b.way.x * open, b.box.y + b.way.y * open, 0);
      b.dark.visible = dye > 0;
      b.dark.scale.setScalar(Math.max(0.001, dye));
      b.yellow.visible = dye < 1;
    }
    for (const n of names) {
      const come = land(f, n.at, 26);
      const go = ease(f, T.chat - 14, T.chat - 2, EZ.go);
      n.line.visible = f > n.at && go < 1;
      if (n.line.visible) n.line.go(n.from.clone().lerp(n.to, go), n.from.clone().lerp(n.to, come), 3);
    }

    // ---- the speech bubble
    chat.visible = f > T.chat - 14;
    const grow = move(f, HITS.bubble, 38);
    const slide = land(f, HITS.bubble + 7, 28);
    const shut = ease(f, T.logo - 16, T.logo - 3, EZ.go);
    dark.scale.setScalar(Math.max(0.001, grow * (1 - shut)));
    // Its ground lies a hair inside the dark, except for the tail, and becomes the logo's.
    const aside = lerp(-14, 1.2 * (1 - one), slide) * grow;
    tail.visible = f > HITS.bubble + 6;
    tail.scale.setScalar(lerp(0.8, lerp(WITHIN, 1, one), slide) * grow);
    tail.position.set(aside, aside, 0);
    dark.visible = shut < 1;
    dots.forEach((d, i) => {
      const s = land(f, HITS.dots[i] - 3, 22) * (1 - ease(f, T.logo - 18 + i, T.logo - 8 + i, EZ.go));
      d.visible = s > 0.004;
      d.scale.setScalar(Math.max(0.001, s));
    });
    // On top while it hides the others, and under them when they come together.
    const low = f > T.ideas + 32;
    [tail, dark, ...dots].forEach((m, i) => (m.renderOrder = (low ? 0 : 20) + Math.min(i, 2)));

    // ---- the construction lines, and into the yellow
    for (const l of guides) {
      const come = land(f, l.at, 34);
      const go = ease(f, T.yellow - 28 + (l.at - T.logo + 10) / 2, T.yellow - 11 + (l.at - T.logo + 10) / 2, EZ.inOut);
      l.line.visible = f > l.at && go < 1;
      const on = (t: number) => l.a.clone().lerp(l.b, t).multiplyScalar(LOGO).add(new THREE.Vector2(540, STAGE));
      if (l.line.visible) l.line.go(on(go), on(come), 2.4);
    }
    const push = move(f, T.yellow - 7, 46);
    const z = zoom(1, INTO.k, push);
    const p = new THREE.Vector2(540 + INTO.x * LOGO, STAGE + INTO.y * LOGO);
    const c = p.clone().lerp(new THREE.Vector2(540, 960), ease(f, T.yellow - 26, T.yellow - 4, EZ.soft));
    view.scale.setScalar(z);
    view.position.set(c.x - p.x * z, c.y - p.y * z, 0);
  };
};
