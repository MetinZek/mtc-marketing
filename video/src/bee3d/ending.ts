/*
 * 17.5 to 20 s, flat: white. The logo from the watch rises to its place in one move. Then the
 * names, one after another, ours last.
 */
import * as THREE from "three";
import { DARK } from "../balkanbee/logo";
import { TYPE, type Line } from "../balkanbee/type";
import { HITS, T } from "./clock";
import { lerp, move } from "./motion";
import { NAME, NAME_H } from "./name";
import { sign, type } from "./page";
import { outline, place, sheet } from "./shapes";
import { look, paint, type Studio } from "./studio";
import { printed, texture } from "./things";
import { LEFT_AT } from "./wrist";

const gap = 0.27;
const BRAND: Line = { w: TYPE.brandBy.w + gap + TYPE.mtc.w, words: [...TYPE.brandBy.words, { x: TYPE.brandBy.w + gap, d: TYPE.mtc.words[0].d }] };

export const ending = (studio: Studio) => {
  const mark = printed(1, (color) => paint({ color, flat: 1 }));
  studio.scene.add(mark);
  const words = [
    sign(studio, sheet(place(outline(NAME, 10), 1, -0.5, -NAME_H / 2)), { color: DARK }, { x: 540, y: 838, s: 420, at: HITS.mark + 9 }),
    type(studio, { line: BRAND, y: 1096, s: 58, at: HITS.mark + 28 }),
    type(studio, { line: TYPE.site, y: 1160, s: 38, at: HITS.mark + 38, o: 0.66 }),
    // Our own logo: 1903 x 545.
    sign(studio, new THREE.PlaneGeometry(1903 / 545, -1), { color: "#ffffff", map: texture("/mtc-logo.png") }, { x: 540, y: 1306, s: 89, at: HITS.ours - 12 }),
  ];
  return (f: number) => {
    words.forEach((w) => w(f));
    mark.visible = f >= T.end;
    if (!mark.visible) return;
    studio.floor.visible = false;
    // It is the drawing on the watch until now, and goes on from there.
    const t = move(f, HITS.mark - 13, 46);
    studio.shot = { at: [0, 0, 0], turn: look(0), zoom: lerp(LEFT_AT.k(f), 1.18, t), fov: 24, cx: 540, cy: lerp(LEFT_AT.y(f), 604, t) };
    studio.reach = 260;
  };
};
