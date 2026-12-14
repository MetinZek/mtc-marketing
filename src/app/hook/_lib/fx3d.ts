/**
 * The 3D layer over the box, drawn with three.js through the very camera
 * that took HOOK's photo of the box (box-geometry's CAMERA), so a point in
 * the world lands on the same spot of the photo. It adds what a photo
 * can't: confetti at the end. (No steam, smoke or crumbs: HOOK asked for a
 * calm box.)
 *
 * It draws nothing you can tap and owns no state of the game: the game
 * tells it when things happen. three.js is loaded
 * only once the page is up, and if WebGL isn't there the game is the same
 * without it.
 */

import type * as Three from "three";
import { BED, BOX, CAMERA, VIEW } from "./box-geometry";

export type Fx = {
  /** Confetti, for the end. */
  confetti(): void;
  /** The lid's angle, degrees from shut. */
  setLid(theta: number): void;
  dispose(): void;
};

/** Where the box's art sits on the page, and the canvas: read every frame so the world follows the box when it moves. */
export type Frame = () => { box: DOMRect; view: DOMRect } | null;

const { w: BW, d: BD, h: BH, t: BT } = BOX;
const CONFETTI = 150;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pickOf = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;

export async function createFx(canvas: HTMLCanvasElement, frame: Frame): Promise<Fx | null> {
  const THREE = await import("three");
  let renderer: Three.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  /* ---- The photo's camera ---------------------------------------- */
  const near = 200;
  const far = 9000;
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, CAMERA.y, CAMERA.z);
  camera.rotation.set(-CAMERA.elevation, 0, 0);
  camera.updateMatrixWorld(true);
  /** Art units to canvas pixels, and the origin of the art on the canvas: set each frame. */
  let k = 1;
  let ax = 0;
  let ay = 0;
  let W = 1;
  let H = 1;
  /** Fit the camera to where the box is drawn right now. */
  function fit() {
    const f = frame();
    if (!f || f.view.width < 2 || f.view.height < 2) return false;
    const { box, view } = f;
    if (Math.round(view.width) !== W || Math.round(view.height) !== H) {
      W = Math.round(view.width);
      H = Math.round(view.height);
      renderer.setPixelRatio(dpr());
      renderer.setSize(W, H, false);
    }
    k = box.width / VIEW.w;
    ax = box.left - view.left;
    ay = box.top - view.top;
    const fpx = CAMERA.focal * k;
    const cx = ax + VIEW.ox * k;
    const cy = ay + VIEW.oy * k;
    camera.projectionMatrix.set(
      (2 * fpx) / W, 0, 1 - (2 * cx) / W, 0,
      0, (2 * fpx) / H, (2 * cy) / H - 1, 0,
      0, 0, -(far + near) / (far - near), (-2 * far * near) / (far - near),
      0, 0, -1, 0,
    ); // prettier-ignore
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    return true;
  }

  /* ---- The scene ----------------------------------------------------- */
  const scene = new THREE.Scene();

  // The box itself, drawn into depth only: what's behind its walls or its lid stays hidden there.
  const hidden = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const occluders = new THREE.Group();
  const slab = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hidden);
    m.position.set(x, y, z);
    occluders.add(m);
  };
  slab(BW, BH, BT, 0, BH / 2, BD / 2 - BT / 2); // front
  slab(BW, BH, BT, 0, BH / 2, -BD / 2 + BT / 2); // back
  slab(BT, BH, BD, -BW / 2 + BT / 2, BH / 2, 0); // left
  slab(BT, BH, BD, BW / 2 - BT / 2, BH / 2, 0); // right
  slab(BW, BED, BD, 0, BED / 2, 0); // the floor and the paper on it
  const lid = new THREE.Group();
  lid.position.set(0, BH, -BD / 2);
  const lidSheet = new THREE.Mesh(new THREE.PlaneGeometry(BW, BD), hidden);
  lidSheet.rotation.x = -Math.PI / 2;
  lidSheet.position.set(0, 0, BD / 2);
  lid.add(lidSheet);
  occluders.add(lid);
  occluders.renderOrder = -1;
  occluders.traverse((o) => (o.renderOrder = -1));
  scene.add(occluders);

  // Confetti: little cards that tumble, lit so they flash as they turn.
  const confettiMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 21), confettiMat, CONFETTI);
  confetti.frustumCulled = false;
  for (let i = 0; i < CONFETTI; i++) confetti.setColorAt(i, new THREE.Color(0xffffff));
  confetti.count = 0;
  scene.add(confetti);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-300, 1200, 900);
  scene.add(sun);

  /* ---- State from the game --------------------------------------------- */
  let lidTheta = 0;
  let confettiOn = false;
  type C = { x: number; y: number; z: number; vy: number; sway: number; ph: number } & {
    rx: number;
    ry: number;
    rz: number;
    vr: Three.Vector3;
  };
  let bits: C[] = [];

  /* ---- The loop --------------------------------------------------------- */
  let raf = 0;
  let last = 0;
  let time = 0;
  const v3 = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const one = new THREE.Vector3(1, 1, 1);
  const color = new THREE.Color();
  const PALETTE = [0xf4a915, 0xffd25e, 0xffffff, 0x8fb8ff, 0xe8503a].map((c) => new THREE.Color(c));

  function tick(now: number) {
    raf = 0;
    if (document.hidden) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += dt;
    if (!fit()) {
      schedule();
      return;
    }

    // Confetti.
    if (confettiOn) {
      let alive = 0;
      bits.forEach((c, i) => {
        c.vy = Math.max(-300, c.vy - 900 * dt);
        c.y += c.vy * dt;
        c.x += Math.sin(time * 2 + c.ph) * c.sway * dt;
        c.rx += c.vr.x * dt;
        c.ry += c.vr.y * dt;
        c.rz += c.vr.z * dt;
        if (c.y > -1600) alive++;
        q.setFromEuler(e3.set(c.rx, c.ry, c.rz));
        m4.compose(v3.set(c.x, c.y, c.z), q, one);
        confetti.setMatrixAt(i, m4);
      });
      confetti.instanceMatrix.needsUpdate = true;
      if (alive === 0) {
        confettiOn = false;
        confetti.count = 0;
        bits = [];
      }
    }

    renderer.render(scene, camera);
    schedule();
  }

  /** One frame at a time while the page is in view; a hidden tab costs nothing. */
  function schedule() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
  }
  const onVisible = () => {
    last = 0;
    schedule();
  };
  document.addEventListener("visibilitychange", onVisible);
  schedule();

  /* ---- What the game calls ---------------------------------------------- */
  return {
    confetti() {
      if (!fit()) return;
      const f = CAMERA.focal * k;
      const cx = ax + VIEW.ox * k;
      const cy = ay + VIEW.oy * k;
      bits = Array.from({ length: CONFETTI }, (_, i) => {
        const depth = rand(1700, 3300);
        const sx = rand(-0.05, 1.05) * W;
        const sy = -rand(0.02, 0.9) * H;
        v3.set(((sx - cx) * depth) / f, ((cy - sy) * depth) / f, -depth).applyMatrix4(camera.matrixWorld);
        confetti.setColorAt(i, color.copy(pickOf(PALETTE)));
        return {
          x: v3.x,
          y: v3.y,
          z: v3.z,
          vy: rand(-180, -40),
          sway: rand(40, 120),
          ph: rand(0, 6.28),
          rx: rand(0, 6.28),
          ry: rand(0, 6.28),
          rz: rand(0, 6.28),
          vr: new THREE.Vector3(rand(-9, 9), rand(-7, 7), rand(-5, 5)),
        };
      });
      confetti.count = CONFETTI;
      if (confetti.instanceColor) confetti.instanceColor.needsUpdate = true;
      confettiOn = true;
      schedule();
    },
    setLid(theta) {
      if (theta === lidTheta) return;
      lidTheta = theta;
      lid.rotation.x = -(theta * Math.PI) / 180;
    },
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisible);
      confetti.geometry.dispose();
      confettiMat.dispose();
      occluders.traverse((o) => (o as Three.Mesh).geometry?.dispose());
      hidden.dispose();
      renderer.dispose();
    },
  };
}
