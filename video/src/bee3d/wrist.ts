/*
 * 16 to 17.5 s: the watch, the mockup from our case study. The photo has been given its shape
 * back, so it turns in space like the things around it. Then the app's icon on it opens.
 */
import * as THREE from "three";
import { DARK, YELLOW } from "../balkanbee/logo";
import { HITS, T } from "./clock";
import { DEG, ease, EZ, lerp, move, zoom } from "./motion";
import { between, look, paint, type Shot, type Studio } from "./studio";
import { MARK, texture, waiting } from "./things";
import { sheet } from "./shapes";

/** The photo: its size, how large the film shows it, and where on it the app's icon is, with the radius of its white and the scale of its logo. */
const PHOTO = { w: 2400, h: 1350, k: 1.06 };
const ICON = { x: 1207.3, y: 644, r: 63, k: 0.294, up: 3 };
/** How far above the parcels the watch waits. */
const SKY = 2700;

/** The camera goes into the icon. */
const close = (f: number) => zoom(1.02, 3.9, move(f, HITS.open, 50)) * (1 + 0.04 * ease(f, HITS.whip - 4, T.watch + 70, EZ.out));
/** Where the icon's logo is on the picture, and how large: the last scene takes it over from there. */
export const LEFT_AT = { y: (f: number) => 960 - ICON.up * PHOTO.k * close(f), k: (f: number) => ICON.k * PHOTO.k * close(f) };

export const wrist = (studio: Studio) => {
  const world = new THREE.Group();
  studio.scene.add(world);
  const g = new THREE.PlaneGeometry(PHOTO.w, PHOTO.h, 400, 225);
  const m = paint({ map: texture("/bee3d/watch.png"), flat: 1, opacity: 1 });
  const arm = new THREE.Mesh(g, m);
  world.add(arm);
  const icon = new THREE.Vector3(ICON.x - PHOTO.w / 2, PHOTO.h / 2 - ICON.y, 0);
  // Its depth: the grey of a second picture.
  waiting.push(
    new Promise<void>((done) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        [c.width, c.height] = [img.width, img.height];
        const x = c.getContext("2d")!;
        x.drawImage(img, 0, 0);
        const px = x.getImageData(0, 0, c.width, c.height).data;
        const deep = (u: number, v: number) => {
          const a = Math.min(c.width - 1.001, Math.max(0, u * c.width - 0.5));
          const b = Math.min(c.height - 1.001, Math.max(0, v * c.height - 0.5));
          const [i, j, s, t] = [Math.floor(a), Math.floor(b), a % 1, b % 1];
          const q = (k: number, l: number) => px[(l * c.width + k) * 4];
          return ((q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t) * (400 / 255);
        };
        const p = g.getAttribute("position");
        for (let i = 0; i < p.count; i++) p.setZ(i, deep(p.getX(i) / PHOTO.w + 0.5, 0.5 - p.getY(i) / PHOTO.h));
        g.computeVertexNormals();
        icon.z = deep(ICON.x / PHOTO.w, ICON.y / PHOTO.h);
        done();
      };
      img.src = "/bee3d/deep.png";
    }),
  );
  // The icon drawn again, sharp however close the camera comes.
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 96), paint({ color: "#ffffff", flat: 1, opacity: 1 }));
  const sign = new THREE.Group();
  const base = new THREE.Mesh(sheet(MARK.base()), paint({ color: YELLOW, flat: 1, opacity: 1 }));
  const bits = new THREE.Mesh(sheet([...MARK.top(), ...MARK.left(), ...MARK.right()]), paint({ color: DARK, flat: 1, opacity: 1 }));
  sign.add(base, bits);
  [disc, base, bits].forEach((x, i) => {
    x.renderOrder = 80 + i;
    x.material.depthTest = false;
  });
  world.add(disc, sign);

  const mid = new THREE.Vector3(0, 440 + SKY, 0);
  return (f: number) => {
    world.visible = f > HITS.whip - 18 && f < T.end;
    if (!world.visible) return;
    world.position.copy(mid);
    const settle = ease(f, HITS.whip - 4, T.watch + 70, EZ.out);
    const open = move(f, HITS.open, 50);
    const turn = lerp(lerp(-26, 7, settle), 0, open);
    const nod = lerp(lerp(16, -5, settle), 0, open);
    arm.rotation.set(nod * DEG, turn * DEG, 0, "YXZ");
    arm.scale.setScalar(PHOTO.k);
    const spot = icon.clone().multiplyScalar(PHOTO.k).applyEuler(arm.rotation);
    disc.position.copy(spot);
    disc.rotation.copy(arm.rotation);
    sign.position.copy(spot).add(new THREE.Vector3(0, ICON.up * PHOTO.k, 0));
    sign.rotation.copy(arm.rotation);
    const drawn = ease(f, HITS.open - 26, HITS.open - 16, EZ.soft);
    disc.visible = sign.visible = drawn > 0.002;
    for (const x of [disc, base, bits]) x.material.uniforms.uOpacity.value = drawn;
    // The white opens faster than the camera comes: it covers the watch before that gets coarse.
    const grow = zoom(1, 9, move(f, HITS.open + 2, 40));
    disc.scale.setScalar(ICON.r * PHOTO.k * grow);
    sign.scale.setScalar(ICON.k * PHOTO.k);
    const eye = mid.clone().add(spot.clone().multiplyScalar(ease(f, T.watch + 4, HITS.open + 4, EZ.soft)));
    const mine: Shot = { at: [eye.x, eye.y, eye.z], turn: look(0), zoom: close(f), fov: 26, cy: 960 };
    // The camera tears itself off the parcels and looks up here.
    const whip = move(f, HITS.whip + 2, 40);
    studio.shot = whip < 1 ? between(studio.shot, mine, whip) : mine;
    if (whip === 1) studio.floor.visible = false;
    studio.rig.identity();
  };
};
