/*
 * 8 to 10 s: the logo's yellow has filled the picture and is one side of a large block. The
 * block turns twice: white with the letters of the font, then dark. Three, three and two
 * eighths, the rhythm of the music there.
 */
import * as THREE from "three";
import { DARK, YELLOW } from "../balkanbee/logo";
import { TYPE, type Line } from "../balkanbee/type";
import { T } from "./clock";
import { ease, EZ, lerp, move } from "./motion";
import { outline, place, sheet } from "./shapes";
import { look, paint, type Studio } from "./studio";

export const colours = (studio: Studio) => {
  const world = new THREE.Group();
  studio.scene.add(world);
  // So wide that the picture never ends beside it while it turns.
  const W = 1720;
  const block = new THREE.Group();
  block.position.z = -W / 2;
  world.add(block);
  const side = (turn: number, color: string, line: Line, ink: string, size: number) => {
    const g = new THREE.Group();
    g.rotation.y = turn;
    const ground = paint({ color, flat: 1 });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(W, 2700), ground);
    plate.position.z = W / 2;
    const paper = new THREE.Color(color);
    const letters = new THREE.Group();
    const m = paint({ color: ink, flat: 1, opacity: 1 });
    for (const w of line.words) {
      const word = new THREE.Mesh(sheet(place(outline(w.d, 18), size, w.x - line.w / 2, 0, true)), m);
      letters.add(word);
    }
    letters.position.set(0, -size * 0.36, W / 2 + 1);
    g.add(plate, letters);
    block.add(g);
    return { ground, paper, letters, m, turn };
  };
  const faces = [side(0, YELLOW, TYPE.yellow, DARK, 172), side(Math.PI / 2, "#ffffff", TYPE.font, DARK, 430), side(Math.PI, DARK, TYPE.dark, YELLOW, 172)];
  return (f: number) => {
    world.visible = f >= T.yellow + 4 && f < T.app - 10;
    if (!world.visible) return;
    studio.floor.visible = false;
    studio.shot = { at: [0, 0, 0], turn: look(0), zoom: 1, fov: 34, cy: 960 };
    studio.rig.identity();
    const turned = move(f, T.white - 4, 36) + move(f, T.dark - 4, 36);
    block.rotation.y = (-turned * Math.PI) / 2;
    faces.forEach((s, i) => {
      // A side that turns away gets less light.
      const c = Math.cos((turned - i) * (Math.PI / 2));
      (s.ground.uniforms.uColor.value as THREE.Color).copy(s.paper).multiplyScalar(lerp(0.62, 1, Math.max(0, c) ** 0.7));
    });
    faces[0].m.uniforms.uOpacity.value = ease(f, T.yellow + 5, T.yellow + 16, EZ.soft);
    faces[0].letters.position.y = lerp(-90, -172 * 0.36, ease(f, T.yellow + 5, T.yellow + 34, EZ.out));
    faces[2].m.uniforms.uOpacity.value = 1 - ease(f, T.app - 22, T.app - 12, EZ.inOut);
  };
};
