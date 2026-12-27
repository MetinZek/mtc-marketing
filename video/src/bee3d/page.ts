/*
 * The type of the film, in pixels of the picture. Words tip up into place one after another,
 * with a little depth, a soft fade and a light blur; they leave together and quicker.
 */
import * as THREE from "three";
import { DARK, YELLOW } from "../balkanbee/logo";
import type { Line } from "../balkanbee/type";
import { cl, DEG, ease, EZ, land } from "./motion";
import { outline, place, sheet, slab } from "./shapes";
import { paint, type Paint, type Studio } from "./studio";
import { CELL } from "../balkanbee/logo";

const NEVER = 1e6;
const OUT = 15;
/** A title: its two lines and its size. */
export const TITLE = { a: 412, b: 512, s: 88 };

export type Setting = {
  line: Line;
  y: number;
  /** Size of an em in pixels. */
  s: number;
  at: number;
  out?: number;
  every?: number;
  color?: string;
  /** Ends the line with the yellow cell. */
  stop?: boolean;
  o?: number;
  x?: number;
  /** What it lies on, if that is something that moves. */
  home?: THREE.Object3D;
};

const STOP = { size: 0.15, gap: 0.045 };

/** Something flat on the page that comes and goes the way all type does. */
export const sign = (studio: Studio, g: THREE.BufferGeometry, look: { color: string; map?: THREE.Texture }, set: { x: number; y: number; s: number; at: number; out?: number; o?: number; home?: THREE.Object3D }) => {
  const m = paint({ color: look.color, flat: 1, opacity: 1, side: THREE.DoubleSide, map: look.map });
  m.depthTest = m.depthWrite = false;
  const mesh = new THREE.Mesh(g, m);
  const hold = new THREE.Group();
  hold.add(mesh);
  (set.home ?? studio.page).add(hold);
  const { at, out = NEVER, o = 1 } = set;
  return (f: number) => {
    const show = f > at && f < out + OUT;
    hold.visible = show;
    if (!show) return;
    const come = land(f, at, 44);
    const go = ease(f, out, out + OUT, EZ.go);
    const blur = (1 - ease(f, at, at + 22, EZ.out)) * 5 + go * 5;
    hold.position.set(set.x + studio.spread[0] * blur, set.y + (1 - come) * 34 - go * 26 + studio.spread[1] * blur, 0);
    hold.scale.setScalar(set.s);
    // It lies back at first and stands up while it comes.
    hold.rotation.x = -(1 - come) * 62 * DEG + go * 40 * DEG;
    m.uniforms.uOpacity.value = o * ease(f, at, at + 16, EZ.soft) * (1 - ease(f, out, out + OUT, EZ.inOut));
  };
};

/** A centred line of type. */
export const type = (studio: Studio, { line, y, s, at, out, every = 4, color = DARK, stop = false, o = 1, x = 540, home }: Setting) => {
  const wide = line.w + (stop ? STOP.gap + STOP.size : 0);
  const left = x - (wide * s) / 2;
  const words = line.words.map((w, i) => sign(studio, sheet(outline(w.d, 10)), { color }, { x: left + w.x * s, y, s, at: at + i * every, out, o, home }));
  if (stop) {
    const cell = sheet(place(outline(CELL, 6), STOP.size / 226.2, -128, -128));
    words.push(sign(studio, cell, { color: YELLOW }, { x: left + (line.w + STOP.gap + STOP.size / 2) * s, y: y - (STOP.size / 2) * s, s, at: at + line.words.length * every, out, o, home }));
  }
  return (f: number) => words.forEach((w) => w(f));
};

/** A plate in one colour over the whole picture, and over everything on the page with a lower `order`. */
export const cover = (studio: Studio, color: string, order = -1) => {
  const m: Paint = paint({ color, flat: 1, opacity: 1, side: THREE.DoubleSide });
  m.depthTest = m.depthWrite = false;
  const mesh = new THREE.Mesh(sheet([slab(1200, 2100, 2)]), m);
  mesh.position.set(540, 960, 0);
  mesh.renderOrder = order;
  studio.page.add(mesh);
  return (o: number) => {
    mesh.visible = o > 0.001;
    m.uniforms.uOpacity.value = cl(o);
  };
};
