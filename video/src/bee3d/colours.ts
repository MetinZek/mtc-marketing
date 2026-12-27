/*
 * 8 to 10 s, flat: the picture has gone into the logo's yellow. A white hexagon opens in it with
 * the letters of the font, and in that a dark one: always further in, on the third, the fifth
 * and the eighth eighth. The dark is the screen of the phone that comes next.
 */
import * as THREE from "three";
import { CELL_W, DARK, YELLOW } from "../balkanbee/logo";
import { TYPE, type Line } from "../balkanbee/type";
import { T } from "./clock";
import { HEX } from "./ideas";
import { ease, EZ, land, lerp, move } from "./motion";
import { cover } from "./page";
import { outline, place, sheet } from "./shapes";
import { paint, type Studio } from "./studio";

const MID = { x: 540, y: 960 };
/** A hexagon with sides this far from its middle covers the picture. */
const ALL = 1130;

export const colours = (studio: Studio) => {
  const ground = cover(studio, YELLOW, 30);
  /** The letters lie in their hexagon, and are cut by its edge. */
  const letters = (line: Line, size: number, color: string, order: number) => {
    const m = paint({ color, flat: 1, opacity: 1, side: THREE.DoubleSide });
    m.depthTest = m.depthWrite = false;
    m.uniforms.uHex.value.set(MID.x, MID.y, -1);
    const g = new THREE.Group();
    for (const w of line.words) {
      const word = new THREE.Mesh(sheet(place(outline(w.d, 18), size, w.x - line.w / 2, 0.36)), m);
      word.renderOrder = order;
      g.add(word);
    }
    studio.page.add(g);
    return { g, m };
  };
  const pane = sheet(place([HEX], 2 / CELL_W));
  const open = (color: string, line: Line, size: number, ink: string, at: number, order: number) => {
    const m = paint({ color, flat: 1, opacity: 1, side: THREE.DoubleSide });
    m.depthTest = m.depthWrite = false;
    const mesh = new THREE.Mesh(pane, m);
    mesh.position.set(MID.x, MID.y, 0);
    mesh.renderOrder = order;
    studio.page.add(mesh);
    const word = letters(line, size, ink, order + 1);
    return (f: number, on: boolean, out = 0) => {
      const t = move(f, at, 32);
      mesh.visible = word.g.visible = on && t > 0;
      if (!mesh.visible) return;
      mesh.scale.setScalar(Math.max(0.001, t * ALL));
      word.m.uniforms.uHex.value.z = t < 1 ? t * ALL : -1;
      word.m.uniforms.uOpacity.value = 1 - out;
      word.g.position.set(MID.x, MID.y, 0);
      word.g.scale.setScalar(lerp(0.72, 1, land(f, at - 9, 42)));
    };
  };
  const first = letters(TYPE.yellow, 172, DARK, 31);
  const white = open("#ffffff", TYPE.font, 430, DARK, T.white, 32);
  const dark = open(DARK, TYPE.dark, 172, YELLOW, T.dark, 34);
  return (f: number) => {
    const on = f >= T.yellow + 2 && f < T.app - 10;
    ground(on ? 1 : 0);
    first.g.visible = on;
    white(f, on);
    dark(f, on, ease(f, T.app - 22, T.app - 12, EZ.inOut));
    if (!on) return;
    studio.floor.visible = false;
    first.m.uniforms.uOpacity.value = ease(f, T.yellow + 2, T.yellow + 12, EZ.soft);
    first.g.position.set(MID.x, lerp(MID.y + 34, MID.y, land(f, T.yellow + 2, 34)), 0);
  };
};
