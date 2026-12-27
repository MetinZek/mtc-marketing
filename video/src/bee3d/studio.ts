/*
 * The film's photo studio: a white room with one large soft light, drawn with WebGL.
 *
 * A frame is the mean of many quick pictures. In each one the clock, the camera's lens, the
 * lamp and the white ceiling stand somewhere else within their size. Added up, that gives
 * what a real camera gives: smooth edges, motion blur, depth of field, soft shadows and the
 * faint darkness where two things touch. All the "somewhere else" comes from fixed series,
 * so a frame always looks the same and nothing flickers.
 *
 * One unit is one pixel of the 1080 x 1920 picture, for what stands in the middle of the stage.
 */
import * as THREE from "three";

export const W = 1080;
export const H = 1920;
/** The middle of the stage on the picture. */
export const CX = 540;
export const CY = 1040;

/** Low-discrepancy numbers, 0 to 1. */
const halton = (i: number, base: number) => {
  let f = 1;
  let r = 0;
  for (let n = i + 1; n > 0; n = Math.floor(n / base)) r += (f /= base) * (n % base);
  return r;
};
const disc = (u: number, v: number) => {
  const r = Math.sqrt(u);
  return [r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v)] as const;
};

/** Where the lamp stands, seen from the stage, and how large it is. */
const KEY = new THREE.Vector3(-0.42, 0.7, 0.86).normalize();
const KEY_SIZE = 0.34;

const LIGHT = /* glsl */ `
  uniform vec3 uKey; uniform vec3 uDome; uniform float uKeyI; uniform float uDomeI; uniform float uBounce;
  uniform highp sampler2DShadow uKeyMap; uniform highp sampler2DShadow uDomeMap;
  uniform mat4 uKeyM; uniform mat4 uDomeM; uniform float uTexel; uniform vec3 uUp;
  float lit(highp sampler2DShadow map, mat4 m, vec3 p, float wide) {
    vec3 c = (m * vec4(p, 1.0)).xyz;
    if (any(lessThan(c, vec3(0.012))) || any(greaterThan(c, vec3(0.988)))) return 1.0;
    float t = uTexel * wide;
    float s = texture(map, c + vec3(-0.4, -1.1, 0.0) * t) + texture(map, c + vec3(1.1, -0.4, 0.0) * t)
            + texture(map, c + vec3(0.4, 1.1, 0.0) * t) + texture(map, c + vec3(-1.1, 0.4, 0.0) * t);
    if (wide < 2.0) return s * 0.25;
    s += texture(map, c + vec3(-1.7, -1.5, 0.0) * t) + texture(map, c + vec3(1.5, -1.7, 0.0) * t)
       + texture(map, c + vec3(1.7, 1.5, 0.0) * t) + texture(map, c + vec3(-1.5, 1.7, 0.0) * t);
    return s * 0.125;
  }`;

/** What the studio looks like in a mirror: lamps and white walls, drawn softer the rougher the mirror. */
const ROOM = /* glsl */ `
  float lamp(vec3 r, vec3 c, vec3 u, vec2 size, float s) {
    float z = dot(r, c);
    if (z <= 0.0) return 0.0;
    vec3 v = cross(c, u);
    vec2 p = abs(vec2(dot(r, u), dot(r, v)) / z);
    vec2 e = smoothstep(size + s, size - s, p);
    return e.x * e.y * smoothstep(0.0, 0.25, z);
  }
  float room(vec3 r, float rough, float base) {
    float s = 0.03 + rough * 0.85;
    float dim = 1.0 / (1.0 + rough * 1.6);
    float a = base * mix(0.55, 1.0, smoothstep(-0.2, 0.7, r.y));
    a += lamp(r, normalize(vec3(-0.62, 0.52, 0.60)), normalize(vec3(0.70, 0.0, 0.72)), vec2(0.42, 0.62), s) * 3.4 * dim;
    a += lamp(r, normalize(vec3(0.93, 0.12, 0.30)), normalize(vec3(-0.31, 0.0, 0.95)), vec2(0.16, 0.95), s) * 3.0 * dim;
    a += lamp(r, vec3(0.0, 1.0, 0.0), vec3(1.0, 0.0, 0.0), vec2(1.1, 0.7), s) * 1.5 * dim;
    a += smoothstep(-0.02 + s * 0.3, -0.45 - s * 0.3, r.y) * 0.75 * base;
    return a;
  }
  // What a pane of glass adds to the picture behind it, seen along v.
  vec3 glass(vec3 v, vec3 n) {
    float f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
    return vec3(room(uRoom * reflect(-v, n), 0.12, 0.1) * (0.04 + 0.84 * f) * 0.3);
  }`;

export type Look = {
  color?: THREE.ColorRepresentation;
  /** 0 is a mirror, 1 is chalk. */
  rough?: number;
  /** How much of the room it reflects. 0 for paper. */
  gloss?: number;
  metal?: number;
  /** How bright the walls are in its reflections. Glass wants them dark. */
  walls?: number;
  /** 1 shows the colour itself, without any light on it. */
  flat?: number;
  opacity?: number;
  map?: THREE.Texture;
  /** Paper: a tile whose grey moves the colour, and whose slope moves the light. */
  grain?: THREE.Texture;
  grainSize?: number;
  grainDepth?: number;
  bump?: number;
  additive?: boolean;
  side?: THREE.Side;
};

const white = (() => {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
})();

/** Shared by every material, set once per picture. */
const light = {
  uKey: { value: new THREE.Vector3() },
  uDome: { value: new THREE.Vector3() },
  uKeyI: { value: 0 },
  uDomeI: { value: 0 },
  uBounce: { value: 0.62 },
  uKeyMap: { value: null as THREE.Texture | null },
  uDomeMap: { value: null as THREE.Texture | null },
  uKeyM: { value: new THREE.Matrix4() },
  uDomeM: { value: new THREE.Matrix4() },
  uTexel: { value: 1 / 1024 },
  uUp: { value: new THREE.Vector3(0, 1, 0) },
  /** Turns a direction into the lamps' own room. */
  uRoom: { value: new THREE.Matrix3() },
  uEye: { value: new THREE.Vector3() },
};

export const paint = (look: Look) => {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: look.side ?? THREE.FrontSide,
    transparent: look.opacity !== undefined || !!look.additive || !!look.map,
    blending: look.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    premultipliedAlpha: false,
    uniforms: {
      ...light,
      uColor: { value: new THREE.Color(look.color ?? 0xffffff) },
      uRough: { value: look.rough ?? 0.6 },
      uGloss: { value: look.gloss ?? 0 },
      uMetal: { value: look.metal ?? 0 },
      uWalls: { value: look.walls ?? 0.5 },
      uFlat: { value: look.flat ?? 0 },
      uOpacity: { value: look.opacity ?? 1 },
      uMap: { value: look.map ?? white },
      uReveal: { value: 1 },
      uShine: { value: 0 },
      /** Only what lies within this hexagon is drawn: its middle, and how far its sides are from there. Below 0 it is all. */
      uHex: { value: new THREE.Vector3(0, 0, -1) },
      uGrain: { value: look.grain ?? white },
      uGrainK: { value: new THREE.Vector4(1 / (look.grainSize ?? 512), look.grain ? (look.grainDepth ?? 0.3) : 0, look.grain ? (look.bump ?? 0) : 0, look.additive ? 1 : 0) },
    },
    vertexShader: /* glsl */ `
      out vec3 vW; out vec3 vN; out vec2 vUv; out vec3 vP; out vec3 vO;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vUv = uv; vP = position; vO = normal;
        vN = transpose(mat3(viewMatrix)) * (normalMatrix * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vW; in vec3 vN; in vec2 vUv; in vec3 vP; in vec3 vO;
      out vec4 o;
      uniform vec3 uColor; uniform float uRough; uniform float uGloss; uniform float uMetal; uniform float uWalls; uniform float uFlat; uniform float uOpacity; uniform float uReveal; uniform float uShine; uniform vec3 uHex;
      uniform sampler2D uMap; uniform sampler2D uGrain; uniform vec4 uGrainK; uniform vec3 uEye; uniform mat3 uRoom;
      ${LIGHT}
      ${ROOM}
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        if (uReveal < 1.0 && vUv.y > uReveal) discard;
        if (uHex.z >= 0.0) {
          vec2 h = abs(vW.xy - uHex.xy);
          if (max(h.x, h.x * 0.5 + h.y * 0.8660254) > uHex.z) discard;
        }
        vec4 map = texture(uMap, vUv);
        vec3 albedo = uColor * map.rgb;
        float alpha = uOpacity * map.a;
        if (alpha < 0.002) discard;
        if (uGrainK.y > 0.0) {
          // The tile lies flat on whichever side of the box this is.
          vec3 a = abs(vO);
          vec2 q = (a.z > a.x && a.z > a.y ? vP.xy : a.y > a.x ? vP.xz : vP.zy) * uGrainK.x;
          vec3 g = texture(uGrain, q).rgb;
          albedo *= 1.0 + (g.r - 0.5) * uGrainK.y;
          vec3 up = abs(n.y) > 0.8 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
          vec3 tx = normalize(cross(up, n));
          n = normalize(n + (tx * (g.g - 0.5) + cross(n, tx) * (g.b - 0.5)) * uGrainK.z);
        }
        vec3 p = vW + normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0) * 1.2;
        float k = dot(n, uKey);
        float d = dot(n, uDome);
        float e = 0.0;
        if (uFlat < 1.0) {
          if (k > 0.0) e += uKeyI * k * lit(uKeyMap, uKeyM, p, 1.0);
          if (d > 0.0) e += uDomeI * d * lit(uDomeMap, uDomeM, p, 1.0);
          e += uBounce * (0.5 - 0.42 * dot(n, uUp));
        }
        // Light bounces about inside a colour: its shade is deeper in tone, not greyer.
        vec3 deep = pow(max(albedo, vec3(1e-4)), vec3(1.0 + 0.3 * clamp(1.0 - e, 0.0, 1.0)));
        vec3 c = deep * e * (1.0 - uMetal);
        if (uGloss > 0.0 || uMetal > 0.0) {
          vec3 v = normalize(uEye - vW);
          vec3 r = reflect(-v, n);
          float f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
          float s = room(uRoom * r, uRough, uWalls);
          vec3 f0 = mix(vec3(0.04), albedo, uMetal);
          c += s * (f0 + (max(vec3(1.0 - uRough), f0) - f0) * f) * mix(uGloss, 1.0, uMetal);
        }
        c = mix(c, albedo, uFlat);
        if (uShine > 0.0) c += uShine * glass(normalize(uEye - vW), n);
        o = vec4(c, uGrainK.w > 0.5 ? 1.0 : alpha);
        if (uGrainK.w > 0.5) o.rgb *= alpha;
      }`,
  });
  return m;
};
export type Paint = ReturnType<typeof paint>;

/** The white floor, or a white wall: nothing but the shadows on it. `soft` is how far a shadow's edge is smoothed, for the lamp and for the ceiling. */
const shadePaint = (soft: [number, number]) =>
  new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...light, uDark: { value: 0.62 }, uFade: { value: 1 }, uSoft: { value: new THREE.Vector2(...soft) } },
    vertexShader: `out vec3 vW; out vec3 vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0)); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vW; in vec3 vN; out vec4 o; uniform float uDark; uniform float uFade; uniform vec2 uSoft;
      ${LIGHT}
      void main() {
        float k = uKeyI * max(dot(uKey, vN), 0.0);
        float d = uDomeI * max(dot(uDome, vN), 0.0) + 1e-4;
        float e = (k * lit(uKeyMap, uKeyM, vW, uSoft.x) + d * lit(uDomeMap, uDomeM, vW, uSoft.y)) / (k + d);
        // White paper glows a little into its own shadows, warmer than grey.
        o = vec4(1.0 - (1.0 - e) * uDark * uFade * vec3(0.985, 1.0, 1.02), 1.0);
      }`,
  });

export const shade = (size: number, soft: [number, number] = [4, 18]) => new THREE.Mesh(new THREE.PlaneGeometry(size, size), shadePaint(soft));

/** Everything a picture needs to know about the camera. */
export type Shot = {
  /** What it looks at, and how it is turned: see `look`. */
  at: [number, number, number];
  turn: THREE.Quaternion;
  /** Pixels per unit at that point. */
  zoom: number;
  /** The opening of the lens, in degrees from top to bottom. Small is flat, like a drawing. */
  fov: number;
  /** Depth of field: how many pixels a point 100 units behind the subject spreads. */
  blur?: number;
  /** Where on the picture the subject stands, if not in the middle of the stage. */
  cx?: number;
  cy?: number;
};

/** A camera that goes `yaw` degrees around the subject and `pitch` degrees up. */
export const look = (yaw: number, pitch = 0, roll = 0) => {
  const r = Math.PI / 180;
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch * r, yaw * r, -roll * r, "YXZ"));
};

/** Where a camera sees a point of the stage, in pixels of the picture. */
export const seen = (s: Shot, p: THREE.Vector3) => {
  const v = p.clone().sub(new THREE.Vector3(...s.at)).applyQuaternion(s.turn.clone().invert());
  const dist = H / 2 / Math.tan((s.fov * Math.PI) / 360) / s.zoom;
  const k = (s.zoom * dist) / (dist - v.z);
  return new THREE.Vector2((s.cx ?? CX) + v.x * k, (s.cy ?? CY) - v.y * k);
};

/** From one camera to another: 0 is `a`, 1 is `b`. */
export const between = (a: Shot, b: Shot, t: number): Shot => {
  const mix = (x: number, y: number) => x + (y - x) * t;
  return {
    at: [mix(a.at[0], b.at[0]), mix(a.at[1], b.at[1]), mix(a.at[2], b.at[2])],
    turn: a.turn.clone().slerp(b.turn, t),
    zoom: a.zoom * Math.pow(b.zoom / a.zoom, t),
    fov: mix(a.fov, b.fov),
    blur: mix(a.blur ?? 0, b.blur ?? 0),
    cx: mix(a.cx ?? CX, b.cx ?? CX),
    cy: mix(a.cy ?? CY, b.cy ?? CY),
  };
};

export class Studio {
  readonly scene = new THREE.Scene();
  /** Type and other flat things on top of the picture, in its pixels: x to the right, y down. */
  readonly page = new THREE.Scene();
  readonly floor: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  readonly background = new THREE.Color(1, 1, 1);
  shot: Shot = { at: [0, 0, 0], turn: look(0), zoom: 1, fov: 24 };
  /** How the lamps are turned. They usually stand still. */
  readonly rig = new THREE.Quaternion();
  /** A number from 0 to 1 that differs in every picture of a frame. What is shown only while it is below x is x visible. */
  chance = 0;
  /** This picture's place within the frame's many: for things that blur by standing in many places. */
  spread: readonly [number, number] = [0, 0];
  private readonly gl: THREE.WebGLRenderer;
  private readonly cam = new THREE.PerspectiveCamera();
  private readonly pageCam = new THREE.PerspectiveCamera();
  private readonly lampCam = new THREE.OrthographicCamera(-1500, 1500, 1500, -1500, 1, 7000);
  private readonly shade = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 });
  private readonly maps: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private readonly picture: THREE.WebGLRenderTarget;
  private readonly sum: THREE.WebGLRenderTarget;
  private readonly quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly quadScene = new THREE.Scene();
  private readonly quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly add: THREE.ShaderMaterial;
  private readonly show: THREE.ShaderMaterial;

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly scale = 1,
    shadow = 1024,
  ) {
    const gl = (this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true }));
    const w = Math.round(W * scale);
    const h = Math.round(H * scale);
    gl.setPixelRatio(1);
    gl.setSize(w, h, false);
    gl.autoClear = false;
    const depth = () => {
      const t = new THREE.WebGLRenderTarget(shadow, shadow, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: true });
      t.depthTexture = new THREE.DepthTexture(shadow, shadow, THREE.UnsignedIntType);
      t.depthTexture.compareFunction = THREE.LessEqualCompare;
      t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter;
      return t;
    };
    this.maps = [depth(), depth()];
    light.uKeyMap.value = this.maps[0].depthTexture;
    light.uDomeMap.value = this.maps[1].depthTexture;
    light.uTexel.value = 1 / shadow;
    this.picture = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const vertexShader = `out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
    this.add = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { t: { value: this.picture.texture }, k: { value: 1 } },
      vertexShader,
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform float k; void main() { o = vec4(texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb * k, k); }`,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendEquation: THREE.AddEquation,
    });
    this.show = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { t: { value: this.sum.texture } },
      vertexShader,
      fragmentShader: /* glsl */ `
        precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t;
        float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        void main() {
          vec3 c = clamp(texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb, 0.0, 1.0);
          c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
          // Half a grey level of noise, so that soft shadows show no steps. Pure white stays pure.
          float n = hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 71.3) - 1.0;
          o = vec4(c + n * (0.6 / 255.0) * step(c.g, 0.9985), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.add);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.floor = shade(9000);
    this.floor.rotation.x = -Math.PI / 2;
    this.scene.add(this.floor);
    this.scene.matrixWorldAutoUpdate = this.page.matrixWorldAutoUpdate = false;
  }

  /** Points a lamp's camera at the stage and takes its shadow picture. */
  private cast(dir: THREE.Vector3, target: THREE.WebGLRenderTarget, m: THREE.Matrix4) {
    const c = this.lampCam;
    const at = new THREE.Vector3(...(this.stage ?? this.shot.at));
    c.position.copy(at).addScaledVector(dir, 3500);
    c.up.set(0, Math.abs(dir.y) > 0.97 ? 0 : 1, Math.abs(dir.y) > 0.97 ? 1 : 0);
    c.lookAt(at);
    const r = this.reach;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    m.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    this.gl.setRenderTarget(target);
    this.gl.clear(true, true, false);
    this.scene.overrideMaterial = this.shade;
    c.layers.set(1);
    this.gl.render(this.scene, c);
    this.scene.overrideMaterial = null;
  }
  /** Half the width of what can throw a shadow, around the point the camera looks at, or around `stage`. */
  reach = 1100;
  stage: Shot["at"] | null = null;

  private aim(jx: number, jy: number, lx: number, ly: number) {
    const s = this.shot;
    const c = this.cam;
    const dist = H / 2 / Math.tan((s.fov * Math.PI) / 360) / s.zoom;
    const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(s.turn);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(s.turn);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(s.turn);
    // The lens: a point 100 units behind the subject spreads over `blur` pixels.
    const open = ((s.blur ?? 0) * dist) / 100 / s.zoom;
    c.position.set(...s.at).addScaledVector(dir, dist).addScaledVector(right, lx * open).addScaledVector(up, ly * open);
    // It looks straight ahead, and the film is shifted instead, so that the subject stays where it is.
    c.quaternion.copy(s.turn);
    const near = Math.max(20, dist * 0.12);
    const far = dist + 9000;
    const k = near / dist;
    const hw = (W / 2 / s.zoom) * k;
    const hh = (H / 2 / s.zoom) * k;
    const px = (2 * hw) / W;
    const ox = -lx * open * k + (W / 2 - (s.cx ?? CX) + jx) * px;
    const oy = -ly * open * k + ((s.cy ?? CY) - H / 2 + jy) * px;
    c.projectionMatrix.makePerspective(-hw + ox, hw + ox, hh + oy, -hh + oy, near, far, THREE.WebGLCoordinateSystem);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.matrixAutoUpdate = true;
    c.updateMatrixWorld(true);
    light.uEye.value.copy(c.position);
    // The page: its own camera straight in front, one unit a pixel, so that type can tilt.
    const p = this.pageCam;
    const d = 3200;
    p.position.set(W / 2, H / 2, -d);
    p.up.set(0, -1, 0);
    p.lookAt(W / 2, H / 2, 0);
    const kn = 100 / d;
    p.projectionMatrix.makePerspective((-W / 2 + jx) * kn, (W / 2 + jx) * kn, (H / 2 + jy) * kn, (-H / 2 + jy) * kn, 100, d + 4000, THREE.WebGLCoordinateSystem);
    p.projectionMatrixInverse.copy(p.projectionMatrix).invert();
    p.updateMatrixWorld(true);
  }

  /** How many pixels the quickest thing in the picture travels while the shutter is open: what decides how many pictures a frame needs. */
  motion(update: (f: number, spread: readonly [number, number]) => void, f: number, shutter = 0.5) {
    const steps = [0, 0.25, 0.5, 0.75, 1];
    const cast = (p: THREE.Vector3, m: THREE.Matrix4) => {
      const v = new THREE.Vector4(p.x, p.y, p.z, 1).applyMatrix4(m);
      return v.w > 0 ? new THREE.Vector2((v.x / v.w) * (W / 2), (v.y / v.w) * (H / 2)) : null;
    };
    const moment = (t: number) => {
      update(t, this.spread);
      this.scene.updateMatrixWorld();
      this.page.updateMatrixWorld();
      this.aim(0, 0, 0, 0);
      const points = new Map<THREE.Object3D, (THREE.Vector2 | null)[]>();
      for (const [scene, cam] of [[this.scene, this.cam], [this.page, this.pageCam]] as const) {
        const view = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse);
        scene.traverseVisible((o) => {
          if (!(o instanceof THREE.Mesh) || o.material.uniforms?.uDark) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          const b = o.geometry.boundingBox as THREE.Box3;
          const m = view.clone().multiply(o.matrixWorld);
          const at = (k: "x" | "y" | "z", s: number) => b.min[k] + (b.max[k] - b.min[k]) * s;
          points.set(o, steps.flatMap((x) => steps.flatMap((y) => [0, 1].map((z) => cast(new THREE.Vector3(at("x", x), at("y", y), at("z", z)), m)))));
        });
      }
      return { points, view: this.cam.projectionMatrix.clone().multiply(this.cam.matrixWorldInverse), at: new THREE.Vector3(...this.shot.at) };
    };
    const a = moment(f - shutter / 2);
    const b = moment(f + shutter / 2);
    let most = 0;
    const see = (p: THREE.Vector2 | null, q: THREE.Vector2 | null) => {
      if (!p || !q) return;
      const inside = (v: THREE.Vector2) => Math.abs(v.x) < W * 0.52 && Math.abs(v.y) < H * 0.52;
      if (inside(p) || inside(q)) most = Math.max(most, p.distanceTo(q));
    };
    a.points.forEach((list, o) => list.forEach((p, i) => see(p, b.points.get(o)?.[i] ?? null)));
    // And what the camera alone does to the middle of the stage: near a thing, none of its corners may be in the picture.
    const back = a.view.clone().invert();
    const deep = new THREE.Vector4(a.at.x, a.at.y, a.at.z, 1).applyMatrix4(a.view);
    for (const x of [-1, -0.5, 0, 0.5, 1])
      for (const y of [-1, -0.5, 0, 0.5, 1]) see(new THREE.Vector2((x * W) / 2, (y * H) / 2), cast(new THREE.Vector3(x, y, deep.z / deep.w).applyMatrix4(back), b.view));
    return most;
  }

  /** Draws the film's moment `f`, in frames, as the mean of `n` pictures over the open shutter. */
  draw(update: (f: number, spread: readonly [number, number]) => void, f: number, n: number, shutter = 0.5) {
    const gl = this.gl;
    gl.setRenderTarget(this.sum);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, false, false);
    const golden = Math.PI * (3 - Math.sqrt(5));
    let up = 0;
    const domes = Array.from({ length: n }, (_, i) => {
      const y = 0.3 + (0.7 * (i + 0.5)) / n; // a ceiling, not the horizon
      const a = i * golden;
      const r = Math.sqrt(1 - y * y);
      up += y / n;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
    // Neighbours in time shall not be neighbours in light.
    let step = Math.max(1, Math.round(n * 0.382));
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    while (gcd(step, n) !== 1) step++;
    const side = new THREE.Vector3().crossVectors(KEY, new THREE.Vector3(0, 1, 0)).normalize();
    const over = new THREE.Vector3().crossVectors(side, KEY);
    for (let i = 0; i < n; i++) {
      const j = (i * step) % n;
      this.spread = disc((j + 0.5) / n, halton(j, 3));
      this.chance = (((i * 5 + 2) % n) + 0.5) / n;
      update(f + ((i + 0.5) / n - 0.5) * shutter, this.spread);
      this.scene.updateMatrixWorld();
      this.page.updateMatrixWorld();
      const [a, b] = disc((j + 0.5) / n, (j * 0.61803) % 1);
      light.uKey.value.copy(KEY).addScaledVector(side, a * KEY_SIZE).addScaledVector(over, b * KEY_SIZE).normalize().applyQuaternion(this.rig);
      light.uDome.value.copy(domes[(j * 7 + 3) % n]).applyQuaternion(this.rig);
      light.uUp.value.set(0, 1, 0).applyQuaternion(this.rig);
      light.uRoom.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(this.rig).transpose());
      light.uKeyI.value = 0.6;
      light.uDomeI.value = 0.52 / up;
      this.cast(light.uKey.value, this.maps[0], light.uKeyM.value);
      this.cast(light.uDome.value, this.maps[1], light.uDomeM.value);
      const [lx, ly] = disc(halton(i, 5), halton(i, 7));
      this.aim(halton(i, 2) - 0.5, halton(i, 3) - 0.5, lx, ly);
      gl.setRenderTarget(this.picture);
      gl.setClearColor(this.background, 1);
      gl.clear(true, true, false);
      this.cam.layers.set(0);
      gl.render(this.scene, this.cam);
      gl.clearDepth();
      gl.render(this.page, this.pageCam);
      gl.setRenderTarget(this.sum);
      this.quad.material = this.add;
      this.add.uniforms.k.value = 1 / n;
      gl.render(this.quadScene, this.quadCam);
    }
    gl.setRenderTarget(null);
    this.quad.material = this.show;
    gl.render(this.quadScene, this.quadCam);
  }
}
