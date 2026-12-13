/**
 * The 3D layer over the box, drawn with three.js through the very camera
 * that took HOOK's photo of the box (box-geometry's CAMERA), so a point in
 * the world lands on the same spot of the photo. It adds what a photo
 * can't: steam curling up off hot food, crumbs and a puff of flour when
 * something lands, a breath of air when the lid shuts, a few soft specks of
 * light drifting round the box in depth (they go behind it and its lid, and
 * lean with the pointer), and confetti at the end.
 *
 * It draws nothing you can tap and owns no state of the game: the game
 * tells it where hot food is and when things happen. three.js is loaded
 * only once the page is up, and if WebGL isn't there the game is the same
 * without it.
 */

import type * as Three from "three";
import { BED, BOX, CAMERA, VIEW } from "./box-geometry";

/** Something hot in the box, in world units: steam rises from (x, y, z), spread over r. */
export type HotSpot = { id: string; x: number; y: number; z: number; r: number };

export type Fx = {
  /** What's steaming now. */
  setSources(spots: HotSpot[]): void;
  /** Something landed: crumbs, a puff of flour, and if it's hot a burst of steam. */
  land(at: HotSpot, crumbs?: boolean): void;
  /** The lid came down: air pushes out round the rim. */
  shut(): void;
  /** Confetti, for the end. */
  confetti(): void;
  /** The lid's angle, degrees from shut. */
  setLid(theta: number): void;
  dispose(): void;
};

/** Where the box's art sits on the page, and the canvas: read every frame so the world follows the box when it moves. */
export type Frame = () => { box: DOMRect; view: DOMRect } | null;

const { w: BW, d: BD, h: BH, t: BT } = BOX;
const MAX = 700;
const CONFETTI = 150;

/** Particle kinds, as the shader knows them. */
const PUFF = 0;
const DOT = 1;
const BOKEH = 2;
const WISP = 3;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pickOf = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;

const VERT = /* glsl */ `
attribute float size;
attribute vec4 tint;
attribute float spin;
attribute float kind;
uniform float uScale;
varying vec4 vTint;
varying float vSpin;
varying float vKind;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = size * uScale / max(1.0, -mv.z);
  vTint = tint;
  vSpin = spin;
  vKind = kind;
}
`;

const FRAG = /* glsl */ `
uniform sampler2D uPuff;
uniform sampler2D uWisp;
varying vec4 vTint;
varying float vSpin;
varying float vKind;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float a;
  if (vKind < 0.5) {
    float c = cos(vSpin), s = sin(vSpin);
    a = texture2D(uPuff, mat2(c, -s, s, c) * p + 0.5).a;
  } else if (vKind < 1.5) {
    a = smoothstep(0.5, 0.32, length(p));
  } else if (vKind > 2.5) {
    float c = cos(vSpin), s = sin(vSpin);
    a = texture2D(uWisp, mat2(c, -s, s, c) * p + 0.5).a;
  } else {
    float r = length(p);
    a = smoothstep(0.5, 0.4, r) * (0.5 + 0.5 * smoothstep(0.15, 0.45, r));
  }
  a *= vTint.a;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vTint.rgb, a);
}
`;

/** A soft, lumpy puff: a few blurred blobs, so steam doesn't look like a row of dots. */
function puffTexture(THREE: typeof Three) {
  const n = 128;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 9; i++) {
    const a = rand(0, Math.PI * 2);
    const d = i === 0 ? 0 : rand(8, 26);
    const x = n / 2 + Math.cos(a) * d;
    const y = n / 2 + Math.sin(a) * d;
    const r = i === 0 ? 46 : rand(18, 34);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** A curl of steam: soft blobs up a lazy S, thinning towards the top. */
function wispTexture(THREE: typeof Three) {
  const n = 128;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const bend = rand(0.6, 1.2) * (Math.random() < 0.5 ? -1 : 1);
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const x = n / 2 + Math.sin(t * Math.PI * 1.6) * 14 * bend;
    const y = n * (0.86 - t * 0.72);
    const r = 20 - t * 9;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${0.32 - t * 0.12})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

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

  /** Pixels per world unit at depth 1, for sizing the points. */
  const uScale = { value: 1 };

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
    uScale.value = fpx * dpr();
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

  // Everything soft (steam, puffs, crumbs, light) is one cloud of points.
  const pos = new Float32Array(MAX * 3);
  const size = new Float32Array(MAX);
  const tint = new Float32Array(MAX * 4);
  const spin = new Float32Array(MAX);
  const kind = new Float32Array(MAX);
  const geometry = new THREE.BufferGeometry();
  const attr = (a: Float32Array, n: number) => new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", attr(pos, 3));
  geometry.setAttribute("size", attr(size, 1));
  geometry.setAttribute("tint", attr(tint, 4));
  geometry.setAttribute("spin", attr(spin, 1));
  geometry.setAttribute("kind", attr(kind, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const puffTex = puffTexture(THREE);
  const wispTex = wispTexture(THREE);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uScale, uPuff: { value: puffTex }, uWisp: { value: wispTex } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });
  const cloud = new THREE.Points(geometry, material);
  cloud.frustumCulled = false;
  scene.add(cloud);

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

  /* ---- Particles ------------------------------------------------------ */
  type P = {
    kind: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    age: number;
    life: number;
    s0: number;
    s1: number;
    a: number;
    r: number;
    g: number;
    b: number;
    spin: number;
    vs: number;
    floor: number;
    drag: number;
    rise: number;
    wob: number;
  };
  const live: P[] = [];
  const add = (p: Partial<P> & Pick<P, "kind" | "x" | "y" | "z" | "life">) => {
    if (live.length >= MAX - BOKEH_N) return;
    live.push({
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      s0: 10,
      s1: 10,
      a: 1,
      r: 1,
      g: 1,
      b: 1,
      spin: rand(0, 6.28),
      vs: 0,
      floor: -1e9,
      drag: 0,
      rise: 0,
      wob: rand(0, 6.28),
      ...p,
    });
  };
  const hex = (c: number) => ({ r: ((c >> 16) & 255) / 255, g: ((c >> 8) & 255) / 255, b: (c & 255) / 255 });
  const STEAM = hex(0xfff8ee);
  const CRUMBS = [0xe2a53c, 0xc9832a, 0xf0c060, 0xb86d1f].map(hex);
  const FLOUR = hex(0xfff3dc);

  function steam(s: HotSpot, strong: boolean) {
    const a = rand(0, Math.PI * 2);
    const d = Math.sqrt(Math.random()) * s.r;
    add({
      kind: WISP,
      x: s.x + Math.cos(a) * d,
      y: s.y + rand(14, 30),
      z: s.z + Math.sin(a) * d * 0.6,
      vx: rand(-6, 6),
      vy: rand(34, 52),
      vz: rand(-5, 5),
      rise: rand(16, 26),
      life: rand(2.4, 3.6),
      s0: rand(50, 70),
      s1: rand(150, 220),
      a: strong ? rand(0.85, 1) : rand(0.6, 0.75),
      ...STEAM,
      spin: rand(-0.25, 0.25),
      vs: rand(-0.12, 0.12),
    });
  }

  // Drifting light: kept in screen terms (where across, where down, how deep), so it always fills the view.
  const BOKEH_N = 22;
  const D0 = 2516; // how deep the middle of the box is
  const bokeh = Array.from({ length: BOKEH_N }, (_, i) => {
    const behind = i % 3 !== 0;
    return {
      u: Math.random(),
      v: Math.random(),
      depth: behind ? rand(2700, 4200) : rand(1300, 2200),
      px: behind ? rand(4, 11) : rand(10, 24),
      a: behind ? rand(0.12, 0.3) : rand(0.06, 0.14),
      speed: rand(0.006, 0.016),
      phase: rand(0, 6.28),
      warm: Math.random() < 0.55,
    };
  });

  /* ---- State from the game --------------------------------------------- */
  let sources = new Map<string, HotSpot>();
  const boost = new Map<string, number>();
  const owed = new Map<string, number>();
  /** The specks of light fade in once three.js is up. */
  let ambientLevel = 0;
  let lidTheta = 0;
  let confettiOn = false;
  type C = { x: number; y: number; z: number; vy: number; sway: number; ph: number } & {
    rx: number;
    ry: number;
    rz: number;
    vr: Three.Vector3;
  };
  let bits: C[] = [];

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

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
    ambientLevel += (1 - ambientLevel) * Math.min(1, dt * 1.2);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);

    // Steam: a little all the time while there's hot food, a lot just after it lands.
    {
      for (const s of sources.values()) {
        const hot = (boost.get(s.id) ?? 0) > time;
        const rate = hot ? 10 : 2.6;
        const due = (owed.get(s.id) ?? Math.random()) + rate * dt;
        const n = Math.floor(due);
        owed.set(s.id, due - n);
        for (let i = 0; i < n; i++) steam(s, hot);
      }
    }

    // Move what's alive, and write it out.
    let n = 0;
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i]!;
      p.age += dt;
      if (p.age >= p.life) {
        live.splice(i, 1);
        continue;
      }
      const t = p.age / p.life;
      if (p.kind === PUFF || p.kind === WISP) {
        p.vy += p.rise * dt;
        p.vx += Math.sin(time * 1.7 + p.wob) * 22 * dt;
        p.vz += Math.cos(time * 1.3 + p.wob) * 12 * dt;
      } else {
        p.vy -= 1500 * dt;
      }
      if (p.drag) {
        const f = Math.max(0, 1 - p.drag * dt);
        p.vx *= f;
        p.vz *= f;
        if (p.kind !== DOT) p.vy *= f;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < p.floor) {
        p.y = p.floor;
        p.vy = Math.abs(p.vy) > 160 ? -p.vy * 0.3 : 0;
        p.vx *= 0.5;
        p.vz *= 0.5;
      }
      p.spin += p.vs * dt;
      const fade =
        p.kind === WISP
          ? Math.min(1, t / 0.3) * Math.pow(1 - t, 1.3)
          : p.kind === PUFF
            ? Math.min(1, t / 0.12) * Math.pow(1 - t, 1.2)
            : Math.min(1, (1 - t) / 0.3);
      pos[n * 3] = p.x;
      pos[n * 3 + 1] = p.y;
      pos[n * 3 + 2] = p.z;
      size[n] = p.s0 + (p.s1 - p.s0) * Math.sqrt(t);
      tint[n * 4] = p.r;
      tint[n * 4 + 1] = p.g;
      tint[n * 4 + 2] = p.b;
      tint[n * 4 + 3] = p.a * fade;
      spin[n] = p.spin;
      kind[n] = p.kind;
      n++;
    }

    // The specks of light, placed through the camera from where they are on screen.
    {
      const f = CAMERA.focal * k;
      const cx = ax + VIEW.ox * k;
      const cy = ay + VIEW.oy * k;
      for (const b of bokeh) {
        b.v -= b.speed * dt;
        if (b.v < -0.08) {
          b.v = 1.08;
          b.u = Math.random();
        }
        const lean = (D0 / b.depth - 1) * 0.03;
        const sx = (b.u + Math.sin(time * 0.3 + b.phase) * 0.01 - pointer.x * lean) * W;
        const sy = (b.v - pointer.y * lean) * H;
        v3.set(((sx - cx) * b.depth) / f, ((cy - sy) * b.depth) / f, -b.depth).applyMatrix4(camera.matrixWorld);
        pos[n * 3] = v3.x;
        pos[n * 3 + 1] = v3.y;
        pos[n * 3 + 2] = v3.z;
        size[n] = (b.px * b.depth) / f;
        const c = b.warm ? [1, 0.84, 0.5] : [0.82, 0.9, 1];
        tint[n * 4] = c[0]!;
        tint[n * 4 + 1] = c[1]!;
        tint[n * 4 + 2] = c[2]!;
        tint[n * 4 + 3] = b.a * ambientLevel * (0.75 + 0.25 * Math.sin(time * 1.1 + b.phase));
        spin[n] = 0;
        kind[n] = BOKEH;
        n++;
      }
    }
    geometry.setDrawRange(0, n);
    for (const name of ["position", "size", "tint", "spin", "kind"]) {
      const a = geometry.getAttribute(name) as Three.BufferAttribute;
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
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
    setSources(spots) {
      const next = new Map(spots.map((s) => [s.id, s]));
      for (const id of owed.keys()) if (!next.has(id)) owed.delete(id);
      // Nothing steaming any more (the lid is coming down): what's rising thins out at once.
      if (next.size === 0) for (const p of live) if (p.kind === WISP) p.life = Math.min(p.life, p.age + 0.45);
      sources = next;
      schedule();
    },
    land(s, crumbs = true) {
      if (sources.has(s.id)) boost.set(s.id, time + 2.6);
      const floor = BED + 4;
      for (let i = 0; i < (crumbs ? 16 : 0); i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(60, 220);
        add({
          kind: DOT,
          x: s.x + rand(-0.4, 0.4) * s.r,
          y: s.y + rand(0, 14),
          z: s.z + rand(-0.3, 0.3) * s.r,
          vx: Math.cos(a) * sp,
          vy: rand(160, 420),
          vz: Math.sin(a) * sp * 0.7,
          floor,
          drag: 1.5,
          life: rand(0.8, 1.4),
          s0: rand(7, 12),
          s1: rand(5, 9),
          a: 1,
          ...pickOf(CRUMBS),
        });
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rand(-0.3, 0.3);
        add({
          kind: PUFF,
          x: s.x + Math.cos(a) * s.r * 0.6,
          y: Math.max(floor, s.y - 10),
          z: s.z + Math.sin(a) * s.r * 0.4,
          vx: Math.cos(a) * rand(120, 200),
          vy: rand(10, 40),
          vz: Math.sin(a) * rand(80, 140),
          drag: 3.5,
          life: rand(0.7, 1.1),
          s0: 30,
          s1: rand(90, 130),
          a: 0.5,
          ...FLOUR,
        });
      }
      schedule();
    },
    shut() {
      // Air pushed out along the front and the sides as the lid closes.
      for (let i = 0; i < 18; i++) {
        const side = i % 3;
        const x = side === 0 ? rand(-BW / 2, BW / 2) : side === 1 ? -BW / 2 : BW / 2;
        const z = side === 0 ? BD / 2 : rand(-BD / 2, BD / 2);
        add({
          kind: PUFF,
          x,
          y: BH + rand(-6, 6),
          z,
          vx: side === 1 ? -rand(150, 260) : side === 2 ? rand(150, 260) : rand(-40, 40),
          vy: rand(-30, 30),
          vz: side === 0 ? rand(150, 260) : rand(-30, 30),
          drag: 3,
          life: rand(0.7, 1.2),
          s0: 30,
          s1: rand(60, 95),
          a: 0.3,
          ...FLOUR,
        });
      }
      schedule();
    },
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
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisible);
      geometry.dispose();
      material.dispose();
      puffTex.dispose();
      wispTex.dispose();
      confetti.geometry.dispose();
      confettiMat.dispose();
      occluders.traverse((o) => (o as Three.Mesh).geometry?.dispose());
      hidden.dispose();
      renderer.dispose();
    },
  };
}
