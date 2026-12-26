/*
 * 0 to 8 s: one thing that keeps changing. A carton; seen exactly from its corner it is a cell
 * of the honeycomb; the cell opens its wings and is a bee; it turns around and is a speech
 * bubble. Then all four stand behind each other, slide together and are the logo.
 */
import * as THREE from "three";
import { DARK, YELLOW } from "../balkanbee/logo";
import { HITS, T } from "./clock";
import { cl, DEG, ease, EZ, land, lerp, move, swell, zoom } from "./motion";
import { block, crate, type Ring } from "./shapes";
import { look, paint, shade, type Paint, type Studio } from "./studio";
import { board, carton, KRAFT, MARK, solid } from "./things";

/** The edge of the carton. */
const A = 430;
/** Seen from its corner, the way the logo draws it. */
const CORNER = look(-45, 35.2644);
/** The logo's drawing, 256 across, at the size of the carton seen from there. */
const K = (A * Math.SQRT2) / 226.2;
const GAP = 1.05;
/** The frame on which the cartons and the cells are the same picture. */
const SWAP = T.honeycomb + 10;

/** Quicker and quicker, down to nothing. */
const away = (t: number) => t * t;

const satin = (color: string) => paint({ color, rough: 0.32, gloss: 0.85, walls: 0.4 });
const at = (m: THREE.Object3D, x: number, y: number, z: number) => (m.position.set(x, y, z), m);

/** The carton's three sides as plates, as the logo sees them. */
const sides = (): Ring[] => {
  const r = 121;
  const g = 3.6;
  const p = (deg: number, k = r) => new THREE.Vector2(Math.cos(deg * DEG) * k, Math.sin(deg * DEG) * k);
  // Each plate moves out from the middle a little, which opens the gaps.
  const plate = (mid: number) => [p(mid, g), p(mid - 60).add(p(mid, g)).sub(p(mid - 60, g)), p(mid).sub(p(mid, 0)), p(mid + 60).add(p(mid, g)).sub(p(mid + 60, g))];
  return [plate(90), plate(210), plate(330)];
};

export const origin = (studio: Studio) => {
  const world = new THREE.Group();
  studio.scene.add(world);

  // The carton. It turns around its middle.
  const box = carton(A, A, A, KRAFT, YELLOW);
  box.tape.material.transparent = true;
  const pivot = new THREE.Group();
  box.group.position.y = -A / 2;
  pivot.add(box.group);
  world.add(pivot);
  const plain = new THREE.Color(KRAFT);
  const yellow = new THREE.Color(YELLOW);
  const dark = new THREE.Color(DARK);

  // Its neighbours: they lie in the plane that the corner view sees from the front.
  const cells = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++) {
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q - r));
      if (ring > 2) continue;
      const off = new THREE.Vector3(q, q - r, r).multiplyScalar(A * GAP);
      cells.push({ ring, off, flat: off.clone().applyQuaternion(CORNER.clone().invert()).divideScalar(K) });
    }
  const crateShape = crate(A, A, A, 9);
  crateShape.translate(0, -A / 2, 0);
  const crates = cells
    .filter((c) => c.ring)
    .map((c) => {
      const m = solid(crateShape, board(KRAFT));
      world.add(m);
      return { ...c, m };
    });

  // From here on everything faces the camera that looks from the corner.
  const front = new THREE.Group();
  front.position.y = A / 2;
  front.quaternion.copy(CORNER);
  front.scale.setScalar(K);
  world.add(front);
  const wall = shade(12000 / K, [20, 28]);
  wall.position.z = -330;
  front.add(wall);

  const cellShape = block(MARK.cell(0.985), 74, 4, 4, 5);
  cellShape.translate(0, 0, -59);
  const comb = cells.map((c) => {
    const m = solid(cellShape, satin(YELLOW));
    front.add(m);
    return { ...c, m };
  });

  const bee = new THREE.Group();
  const wing = (rings: Ring[]) => {
    const g = block(rings, 30, 2.6, 2.6, 6);
    g.translate(0, 0, -15);
    return solid(g, satin(YELLOW));
  };
  const parts = { top: wing(MARK.top()), left: wing(MARK.left()), right: wing(MARK.right()) };
  // Each wing beats around its own root, and the root swings out to the side.
  const roots = { left: new THREE.Group(), right: new THREE.Group() };
  roots.left.add(parts.left);
  roots.right.add(parts.right);
  bee.add(parts.top, roots.left, roots.right);
  front.add(bee);

  // The four layers of the logo, from the back: chat, honeycomb, package, bee.
  const stack = new THREE.Group();
  const layer = (rings: Ring[], high: number, color: string, k = 1) => {
    const g = block(rings, high, 2.6, 2.6, 6);
    g.translate(0, 0, -high / 2);
    g.scale(k, k, 1);
    const m = solid(g, satin(color));
    stack.add(m);
    return m;
  };
  const chat = layer(MARK.base(), 30, YELLOW);
  const cell = layer(MARK.cell(), 16, DARK, 0.975);
  const cube = layer(sides(), 14, YELLOW, 0.93);
  const top = layer([...MARK.top(), ...MARK.left(), ...MARK.right()], 38, DARK);
  const ball = new THREE.SphereGeometry(12.5, 36, 24);
  const dots = [-40, 0, 40].map((x) => {
    const m = solid(ball, satin(YELLOW));
    at(m, x, 0, 26);
    stack.add(m);
    return m;
  });
  front.add(stack);
  const lines = guides(front);

  front.updateWorldMatrix(true, true); // it stands still, and the camera asks for it before the first picture

  const flat = (m: Paint, v: number) => (m.uniforms.uFlat.value = v);
  const still = look(0);

  return (f: number) => {
    world.visible = f < T.yellow + 4;
    if (!world.visible) return;
    const studioFloor = studio.floor;

    // ---- the camera
    const swing = move(f, T.honeycomb - 6, 48);
    const slow = ease(f, -20, T.package + 60, EZ.inOut);
    const from = look(lerp(-40, -31, slow), lerp(19, 23, slow));
    const turn = from.clone().slerp(CORNER, swing);
    const tilt = move(f, T.honeycomb + 24, 46) - move(f, T.bee - 5, 40);
    const beeTurn = move(f, T.bee + 2, 44) - move(f, HITS.flip - 5, 34);
    const yaw = tilt * 27 + beeTurn * lerp(-20, 16, ease(f, T.bee - 10, HITS.flip - 6)) + ease(f, HITS.flip, 345, EZ.inOut) * 12 - ease(f, 340, 362) * 12;
    const pitch = tilt * 30 + beeTurn * 20 + ease(f, HITS.flip - 6, 330, EZ.inOut) * 7;
    turn.multiply(look(yaw, pitch));
    const near = move(f, T.bee - 4, 48);
    const apart = move(f, T.ideas - 6, 48) - move(f, T.logo - 7, 34);
    const push = move(f, T.yellow - 7, 46);
    let size = lerp(lerp(0.95, 1.03, slow), 0.246, swing);
    size = zoom(size, 0.9, near);
    size = lerp(size, 0.518, apart);
    size *= 1 + 0.05 * ease(f, T.logo, T.yellow - 14, EZ.inOut);
    size = zoom(size, 42, push);
    // The middle of the picture while there is no title, the middle of the stage under one.
    const titled = f < 200 ? 1 - ease(f, 104, 134, EZ.soft) : ease(f, 344, 372, EZ.soft);
    const into = new THREE.Vector3(99, -99, 15).applyMatrix4(front.matrixWorld);
    const mid = new THREE.Vector3(0, A / 2, 0);
    const eye = mid.clone().lerp(into, ease(f, T.yellow - 26, T.yellow - 4, EZ.soft));
    studio.shot = { at: [eye.x, eye.y, eye.z], turn, zoom: size, fov: lerp(24, 7, swing) + 15 * near, cy: lerp(960, 1040, titled) };
    studio.reach = f < SWAP ? lerp(760, 2600, swing) : lerp(lerp(2300, 760, near), 1250, apart);
    studio.rig.copy(f < SWAP ? still : CORNER);

    // ---- the carton comes down turning, stands, and is taped
    const down = move(f, HITS.stand - 17, 46);
    pivot.position.y = A / 2 + (1 - down) * 760;
    pivot.rotation.set((1 - down) * 0.5, (1 - down) * -2.5, (1 - down) * 0.42, "YXZ");
    box.tape.material.uniforms.uReveal.value = ease(f, HITS.tape - 20, HITS.tape + 4, EZ.soft);
    box.tape.visible = f > HITS.tape - 20;
    const cartons = f < SWAP;
    pivot.visible = cartons;
    studioFloor.visible = cartons;
    // The floor goes down with the lowest carton, and its shadows go with it.
    studioFloor.position.y = -2 * A * GAP * move(f, T.honeycomb - 8, 44) * 1.2;
    studioFloor.material.uniforms.uFade.value = 1 - ease(f, T.honeycomb - 20, T.honeycomb - 4, EZ.soft);
    const even = ease(f, T.honeycomb - 8, SWAP - 1, EZ.soft);
    // The yellow of the tape spreads over the carton. Only then do the neighbours come out of it.
    const c = ease(f, T.honeycomb - 37, T.honeycomb - 21, EZ.soft);
    const ink = (m: Paint) => {
      (m.uniforms.uColor.value as THREE.Color).copy(plain).lerp(yellow, c);
      m.uniforms.uGrainK.value.y = 0.42 * (1 - c);
      m.uniforms.uGrainK.value.z = 0.5 * (1 - c);
      flat(m, even);
    };
    ink(box.body.material);
    box.tape.material.uniforms.uOpacity.value = 1 - c;
    box.seam.visible = f < HITS.tape + 10; // from here on the tape lies over it
    const apartBy = (ring: number) => move(f, T.honeycomb - 10 + ring * 4, 44);
    for (const next of crates) {
      const out = apartBy(next.ring);
      next.m.visible = cartons && out > 0.0004;
      next.m.position.copy(next.off).multiplyScalar(out).add(mid);
      ink(next.m.material);
    }

    // ---- the honeycomb, and a wave through it
    const facing = f >= SWAP;
    front.visible = facing;
    if (!facing) return;
    for (const c of comb) {
      const gone = c.ring ? ease(f, T.bee - 20 + (2 - c.ring) * 4, T.bee + 2 + (2 - c.ring) * 4, away) : 0;
      let up = 0;
      for (const start of [HITS.wave[0], HITS.wave[2]]) up += Math.exp(-(((f - start - c.ring * 7.5) / 7) ** 2));
      // They take over from the cartons where those are, and as large: the gaps open from there.
      const out = apartBy(c.ring);
      c.m.position.set(c.flat.x * out, c.flat.y * out, up * 62 - gone * 700);
      c.m.scale.setScalar(Math.max(0.001, 1 - gone) * lerp(1 / 0.985, 1, ease(f, SWAP, SWAP + 12, EZ.soft)));
      c.m.visible = c.ring ? gone < 0.99 : studio.chance > ease(f, T.bee - 12, T.bee + 2, EZ.soft);
      flat(c.m.material, 1 - ease(f, SWAP, SWAP + 12, EZ.soft));
      if (!c.ring) c.m.position.z -= ease(f, T.bee - 12, T.bee + 2) * 40;
    }

    // ---- the bee: the box's top is its head, the two sides are its wings. One beat an eighth
    const round = move(f, HITS.flip - 6, 32) * 180;
    const flying = ease(f, T.bee - 8, T.bee + 6, EZ.soft) * (1 - ease(f, HITS.flip - 16, HITS.flip - 4, EZ.soft));
    bee.visible = f > T.bee - 14 && round < 90;
    const beat = Math.sin(((f - T.bee) / 15) * 2 * Math.PI);
    roots.left.rotation.z = -flying * 38 * DEG;
    roots.right.rotation.z = flying * 38 * DEG;
    parts.left.rotation.y = flying * (26 * beat - 2) * DEG;
    parts.right.rotation.y = -parts.left.rotation.y;
    roots.left.position.set(-13 * flying, -2 * flying, -30 * flying);
    roots.right.position.set(13 * flying, -2 * flying, -30 * flying);
    parts.top.position.set(0, 12 * flying, 26 * flying);
    (parts.top.material.uniforms.uColor.value as THREE.Color).copy(yellow).lerp(dark, flying);
    bee.position.set(0, flying * (22 - 5 * Math.cos(((f - T.bee) / 15) * 2 * Math.PI)), 0);
    bee.rotation.y = -round * DEG;

    // ---- the speech bubble, then all four apart, then the logo
    stack.visible = round >= 90;
    const show = land(f, HITS.flip + 4, 26);
    const wide = apart * lerp(1, 1.04, ease(f, T.ideas, T.logo - 14, EZ.inOut));
    stack.rotation.set(wide * 13 * DEG, (180 - round) * DEG - wide * 54 * DEG + swell(f, T.logo + 4, T.yellow + 20) * -13 * DEG, 0, "XYZ");
    chat.position.set(lerp(-26, 0, show), lerp(30, 0, show), -236 * wide);
    chat.scale.setScalar(lerp(0.8, 1, show));
    cell.position.z = lerp(17, -8, ease(f, T.ideas - 14, T.ideas + 10)) - 78 * wide;
    cube.position.z = -4 + 80 * wide;
    top.position.z = 240 * wide;
    top.visible = cube.visible = f > T.ideas - 24;
    // Coming back, the honeycomb takes on the yellow of the plate it sinks into.
    (cell.material.uniforms.uColor.value as THREE.Color).copy(dark).lerp(yellow, f > T.ideas + 30 ? 1 - ease(wide, 0.1, 0.62, EZ.inOut) : 0);
    cell.visible = f < T.logo || wide > 0.02;
    dots.forEach((d, i) => {
      const s = land(f, HITS.dots[i] - 3, 20) * (1 - ease(f, 338 + i * 3, 354 + i * 3, away));
      d.visible = s > 0.01;
      d.scale.setScalar(Math.max(0.001, s));
      d.position.z = 27 + 240 * wide + 5 * swell(f, HITS.dots[i], HITS.dots[i] + 24);
    });
    const plainLight = ease(f, T.yellow - 12, T.yellow - 2, EZ.soft);
    for (const m of [chat, cell, cube, top]) flat(m.material, plainLight);
    // The wall comes when the last cell has gone: they leave through the place where it stands.
    wall.visible = f > T.bee + 6 && f < T.yellow - 4;
    wall.material.uniforms.uFade.value = 0.5 * ease(f, T.bee + 6, T.bee + 28) * (1 - ease(f, T.yellow - 20, T.yellow - 8));
    lines(f, cl(wide));
  };
};

/** The construction lines of the logo sheet: they draw themselves while the layers slide together. */
const guides = (front: THREE.Group) => {
  const g = new THREE.Group();
  g.position.z = -14;
  front.add(g);
  const w = 1.1;
  const list = [0, 60, 120].flatMap((deg, i) =>
    [-1, 1].map((s, j) => {
      const m = paint({ color: "#8d8a8b", flat: 1, opacity: 1 });
      const line = new THREE.Mesh(new THREE.PlaneGeometry(1, w), m);
      const hold = new THREE.Group();
      hold.rotation.z = (deg + 90) * DEG;
      line.position.y = s * 113.1;
      hold.add(line);
      g.add(hold);
      return { line, m, at: T.logo - 24 + i * 5 + j * 3 };
    }),
  );
  return (f: number, _wide: number) => {
    g.visible = f > T.logo - 26 && f < T.logo + 46;
    const go = ease(f, T.logo + 24, T.logo + 44, EZ.inOut);
    for (const { line, m, at: start } of list) {
      const t = land(f, start, 34);
      line.scale.x = Math.max(0.001, t * 228);
      line.position.x = (t - 1) * 114;
      m.uniforms.uOpacity.value = 0.6 * ease(f, start, start + 6) * (1 - go);
    }
  };
};
