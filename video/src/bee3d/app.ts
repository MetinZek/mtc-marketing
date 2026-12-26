/*
 * 10 to 16 s: the dark side of the block is the screen of a phone. The camera draws back, the
 * login screen puts itself together, a tap, and the phone turns round once and shows the home
 * screen, a parcel in front of it. Then the parcels land, one on every eighth.
 */
import * as THREE from "three";
import { DARK, YELLOW } from "../balkanbee/logo";
import { HITS, T } from "./clock";
import { DEG, ease, EZ, lerp, move, swell, zoom } from "./motion";
import { place, outline, sheet, slab } from "./shapes";
import type { Layer } from "./screens";
import { look, paint, type Studio } from "./studio";
import { board, carton, KRAFT, PHONE, phone, print, printed } from "./things";
import { NAME, NAME_H } from "./name";

const LOGIN: Layer[] = ["login-logo", "login-name", "login-google", "login-facebook", "login-apple", "login-or", "login-phone", "login-foot"];
const HOME: Layer[] = ["home-head", "home-search", "home-banner", "home-story0", "home-story1", "home-story2", "home-story3"];
/** How far each part of the home screen floats in front of the glass. */
const FLOAT = [66, 96, 138, 74, 88, 102, 116];

/** A parcel in the brand's colours: what is printed on its front, and its name on the side. */
const parcel = (w: number, h: number, d: number, look: "yellow" | "dark" | "white" | "kraft") => {
  const [ground, tape] = { yellow: [YELLOW, DARK], dark: [DARK, YELLOW], white: ["#f6f5f3", YELLOW], kraft: [KRAFT, YELLOW] }[look];
  const c = carton(w, h, d, ground, tape);
  const k = (Math.min(w, h) * 0.56) / 256;
  const ink = (color: string) => board(color, { grainDepth: 0.16, bump: 0.2 });
  const art = look === "white" ? printed(k) : new THREE.Mesh(print(k), ink(look === "dark" ? YELLOW : DARK));
  // The tape reaches a quarter down: the print keeps clear of it.
  art.position.set(0, h * 0.4, d / 2 + 0.6);
  const s = Math.min(d * 0.62, 190);
  const name = new THREE.Mesh(sheet(place(outline(NAME, 8), s, -0.5, -NAME_H / 2, true)), ink(look === "dark" ? YELLOW : DARK));
  name.rotation.y = Math.PI / 2;
  name.position.set(w / 2 + 0.6, h * 0.3, 0);
  const other = name.clone();
  other.rotation.y = -Math.PI / 2;
  other.position.x = -w / 2 - 0.6;
  c.group.add(art, name, other);
  return c.group;
};

export const app = (studio: Studio) => {
  const world = new THREE.Group();
  studio.scene.add(world);
  const p = phone();
  world.add(p.group);
  // The dark of the block, until the screen has its own. It has the screen's round corners.
  const dark = new THREE.Mesh(sheet([slab(393, 852, 66, 2.45, 26)]), paint({ color: DARK, flat: 1, opacity: 1 }));
  dark.position.z = 0.3;
  dark.renderOrder = 11;
  p.screen.add(dark);

  const hero = parcel(470, 322, 270, "yellow");
  world.add(hero);
  // Where each of the others stands, how it is turned, and on which eighth it lands.
  const others = [
    { g: parcel(300, 300, 300, "dark"), x: -400, y: 0, z: 70, turn: 24 },
    { g: parcel(300, 300, 300, "white"), x: 400, y: 0, z: 70, turn: -24 },
    { g: parcel(212, 212, 212, "kraft"), x: -396, y: 300, z: 62, turn: 8 },
    { g: parcel(212, 212, 212, "yellow"), x: 396, y: 300, z: 62, turn: -8 },
  ];
  others.forEach((o) => world.add(o.g));

  const rest = Object.fromEntries((Object.keys(p.layers) as Layer[]).map((n) => [n, p.layers[n].position.z])) as Record<Layer, number>;
  return (f: number) => {
    world.visible = f >= T.app - 10 && f < T.watch + 14;
    if (!world.visible) return;
    studio.floor.visible = true;
    studio.floor.position.y = 0;
    studio.floor.material.uniforms.uFade.value = ease(f, T.app - 6, T.app + 16);
    studio.rig.identity();

    // ---- the camera
    const back = move(f, T.app - 2, 58);
    const near = move(f, T.home + 6, 60);
    const wide = move(f, T.trade - 9, 54);
    const drift = ease(f, T.app + 10, HITS.tap, EZ.inOut);
    const hold = ease(f, T.home, T.trade - 10, EZ.inOut);
    const pile = ease(f, T.trade - 10, T.watch, EZ.inOut);
    const middle = PHONE.h / 2 + 34;
    studio.shot = {
      at: [0, lerp(lerp(middle, 446, near), 440, wide), 0],
      turn: look(lerp(lerp(0, -7, near) + 15 * hold * near, -9, wide) + 16 * pile * wide, lerp(lerp(0, 5, back), 9, near) + 3 * wide),
      // The parcel in front ends 350 above the edge of the picture, the pile 150 beside it.
      zoom: lerp(lerp(zoom(3.05, 1.0, back) * (1 + 0.035 * drift), 0.955, near) * (1 + 0.02 * hold), 0.66, wide),
      fov: 26,
      cy: lerp(lerp(960, 1040, back), 1026, near),
    };
    studio.reach = lerp(820, 1000, wide);
    studio.stage = [...studio.shot.at];

    // ---- the phone
    const once = move(f, HITS.spin - 9, 50);
    const lean = lerp(0, -27, back) + 13 * drift;
    const after = lerp(-24, -8, hold) + 8 * wide;
    p.group.position.set(0, lerp(middle, PHONE.h / 2 + 14, near), 0);
    p.group.rotation.set(lerp(lerp(0, -2, back), 0, near) * DEG, (lerp(lean, after, once) + 360 * once) * DEG, 0, "YXZ");
    const turned = (lerp(lean, after, once) + 360 * once) % 360;
    const home = once > 0.5 || (turned > 90 && turned < 270);
    dark.visible = f < T.app + 14;
    dark.material.uniforms.uOpacity.value = 1 - ease(f, T.app - 8, T.app + 12, EZ.soft);
    p.shine.visible = f > T.app - 8.5; // with the first movement: the dark before it is exact
    p.layers["login-base"].visible = !home;
    p.layers["home-base"].visible = home;
    const lay = (n: Layer, t: number, from: number, to: number, o: number) => {
      const m = p.layers[n];
      const above = lerp(from, to, t);
      m.visible = o > 0.003;
      m.position.z = rest[n] + above;
      m.material.uniforms.uOpacity.value = o;
      m.material.uniforms.uShine.value = 1 - ease(above, 0, 44);
      return m;
    };
    LOGIN.forEach((n, i) => {
      const hit = i === 0 ? T.app + 8 : HITS.login[i - 1];
      const m = lay(n, move(f, hit - 6, 30), 260, 0, home ? 0 : ease(f, hit - 14, hit + 2, EZ.soft));
      if (n !== "login-phone") return;
      // The tap: the button gives way, and comes back with the turn.
      const press = swell(f, HITS.tap - 7, HITS.tap + 13);
      m.scale.setScalar(1 - 0.055 * press);
      (m.material.uniforms.uColor.value as THREE.Color).setScalar(1 - 0.16 * press);
    });
    const shut = move(f, HITS.shut - 6, 30);
    HOME.forEach((n, i) => {
      const hit = HITS.layers[i];
      const come = move(f, hit - 8, 40);
      lay(n, come, 380, FLOAT[i] * (1 - shut), home ? ease(f, hit - 9, hit + 2, EZ.soft) : 0);
    });
    // The dots under the banner and the story at the edge stay on the glass, and follow the rest.
    lay("home-pager", 1, 0, 0, home ? ease(f, HITS.layers[2], HITS.layers[2] + 14, EZ.soft) : 0);
    lay("home-story4", 1, 0, 0, home ? ease(f, HITS.layers[6] - 2, HITS.layers[6] + 12, EZ.soft) : 0);

    // ---- the parcels
    const slide = move(f, HITS.spin - 13, 46);
    hero.visible = slide > 0.001;
    hero.position.set((1 - slide) * 1250, 0, 268);
    hero.rotation.y = lerp(38, 11, slide) * DEG + lerp(0, -11, wide) * DEG;
    others.forEach((o, i) => {
      const t = move(f, HITS.parcels[i] - 10, 30);
      o.g.visible = t > 0.001;
      o.g.position.set(o.x, o.y + (1 - t) * 2700, o.z);
      o.g.rotation.set(0, (o.turn + (1 - t) * (i % 2 ? -70 : 70)) * DEG, (1 - t) * (i % 2 ? -14 : 14) * DEG);
    });
  };
};
