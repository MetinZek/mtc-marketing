/*
 * 0 to 2.4 s, in space: a carton comes down, stands and is taped. Then it turns its corner to us
 * and loses its shadows. Seen from there it is a hexagon with three lines, and flat: ideas.ts
 * takes it over as a drawing.
 */
import * as THREE from "three";
import { YELLOW } from "../balkanbee/logo";
import { HITS, T } from "./clock";
import { ease, EZ, lerp, move } from "./motion";
import { look, seen, type Studio } from "./studio";
import { carton, KRAFT } from "./things";

/** The edge of the carton. */
const A = 430;
/** Seen from its corner, the way the logo draws it. */
const CORNER = look(-45, 35.2644);
/** How large it is there. */
const SIZE = 0.9;
/** From here on it is a drawing. */
export const FLAT = T.package + 27;
/** The round edges of the carton take a little off its outline. */
const ROUND = (A * 0.018 + 2) * (Math.SQRT2 - 1);
/** The drawing's middle on the picture, how far its sides are from there, and how long the edges are that meet in the middle. */
export const DRAWN = { y: 960, side: (A / Math.SQRT2 - ROUND) * SIZE, edge: A * Math.sqrt(2 / 3) * SIZE };

/** The corner that comes to the front, and where its three edges lead: left, right, down. */
const FRONT = [[-1, 1, 1], [-1, 1, -1], [1, 1, 1], [-1, -1, 1]].map(([x, y, z]) => new THREE.Vector3((x * A) / 2, ((y + 1) * A) / 2, (z * A) / 2));
/** The same four points on the picture. */
export const front = (studio: Studio) => FRONT.map((p) => seen(studio.shot, p));

export const origin = (studio: Studio) => {
  const box = carton(A, A, A, KRAFT, YELLOW);
  box.tape.material.transparent = true;
  // It turns around its middle.
  const pivot = new THREE.Group();
  box.group.position.y = -A / 2;
  pivot.add(box.group);
  studio.scene.add(pivot);
  const plain = new THREE.Color(KRAFT);
  const yellow = new THREE.Color(YELLOW);

  return (f: number) => {
    pivot.visible = f < FLAT;
    if (f >= T.app - 10) return;
    studio.floor.visible = pivot.visible;
    if (!pivot.visible) return;

    // ---- the camera
    const swing = move(f, HITS.corner + 1, 46);
    const slow = ease(f, -20, 165, EZ.inOut);
    const turn = look(lerp(-40, -31, slow), lerp(19, 23, slow)).slerp(CORNER, swing);
    studio.shot = { at: [0, A / 2, 0], turn, zoom: lerp(lerp(0.95, 1.03, slow), SIZE, swing), fov: lerp(24, 2, swing), cy: lerp(1040, DRAWN.y, swing) };
    studio.reach = 760;
    studio.rig.identity();

    // ---- it comes down turning, stands, and is taped
    const down = move(f, HITS.stand - 17, 46);
    pivot.position.y = A / 2 + (1 - down) * 760;
    pivot.rotation.set((1 - down) * 0.5, (1 - down) * -2.5, (1 - down) * 0.42, "YXZ");
    box.tape.material.uniforms.uReveal.value = ease(f, HITS.tape - 20, HITS.tape + 4, EZ.soft);
    box.tape.visible = f > HITS.tape - 20;
    box.seam.visible = f < HITS.tape + 10; // from here on the tape lies over it

    // ---- the yellow of the tape spreads over it, and the light goes even
    const c = ease(f, HITS.corner - 14, HITS.corner + 4, EZ.soft);
    const even = ease(f, HITS.corner + 1, HITS.corner + 24, EZ.soft);
    const m = box.body.material.uniforms;
    (m.uColor.value as THREE.Color).copy(plain).lerp(yellow, c);
    m.uGrainK.value.y = 0.42 * (1 - c);
    m.uGrainK.value.z = 0.5 * (1 - c);
    m.uFlat.value = even;
    box.tape.material.uniforms.uOpacity.value = 1 - c;
    studio.floor.position.y = 0;
    studio.floor.material.uniforms.uFade.value = 1 - ease(f, HITS.corner - 12, HITS.corner + 8, EZ.soft);
  };
};
