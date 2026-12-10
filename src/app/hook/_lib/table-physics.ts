import type MatterNS from "matter-js";
import type { Product } from "../_data/menu";

/**
 * The builder table: a top-down physics world (no gravity, lots of air
 * friction, like plates sliding on a tray) whose bodies drive absolutely
 * positioned <img> elements. React owns the elements; this owns where they
 * are. Items drop in from above, shove their neighbours when they land, and
 * can be grabbed, dragged and flicked. As the tray fills up everything is
 * scaled down a little so it keeps fitting.
 */

type Matter = typeof MatterNS;

/** Item widths in the data are for a table this wide. */
const REF_WIDTH = 760;
/** Inset of the invisible walls from the paper's edge. */
const PAD = 8;
/** How much of the table the food may cover before everything shrinks. */
const FILL = 0.5;
const DROP_MS = 300;
const MAX_SPEED = 38;

export type TableEntity = {
  uid: string;
  product: Product;
  body: MatterNS.Body;
  el: HTMLElement;
  /** Rendered size in px. */
  w: number;
  h: number;
  landAt: number;
  z: number;
};

export type TableSnapshot = {
  width: number;
  height: number;
  items: { product: Product; x: number; y: number; angle: number; w: number; h: number }[];
};

type Drag = {
  uid: string;
  pointerId: number;
  constraint: MatterNS.Constraint;
  startX: number;
  startY: number;
  startT: number;
  moved: boolean;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class TablePhysics {
  private M: Matter;
  private engine: MatterNS.Engine;
  private walls: MatterNS.Body[] = [];
  private entities = new Map<string, TableEntity>();
  private drag: Drag | null = null;
  private raf = 0;
  private running = false;
  private lastTap: { uid: string; t: number } | null = null;
  private zTop = 1;
  private tipping = false;
  private crowd = 1;
  width = 0;
  height = 0;

  /** A tap (no drag) on an item. */
  onTap?: (uid: string) => void;
  /** Two quick taps on the same item. */
  onDoubleTap?: (uid: string) => void;

  constructor(M: Matter, width: number, height: number) {
    this.M = M;
    this.engine = M.Engine.create({ gravity: { x: 0, y: 0, scale: 0.001 }, enableSleeping: true });
    this.engine.positionIterations = 8;
    this.engine.velocityIterations = 6;
    this.setSize(width, height);
  }

  /** Base scale for the table width: items shrink a bit slower than the table on phones. */
  private baseScale() {
    return Math.pow(Math.max(this.width, 1) / REF_WIDTH, 0.82);
  }

  private sizeFor(product: Product, crowd = this.crowd) {
    const w = product.table.width * this.baseScale() * crowd;
    return { w, h: (w * product.imageHeight) / product.imageWidth };
  }

  private buildWalls() {
    const { M, width: W, height: H } = this;
    if (this.walls.length) M.Composite.remove(this.engine.world, this.walls);
    const t = 600;
    const opts = { isStatic: true, restitution: 0.5, friction: 0.05 };
    this.walls = [
      M.Bodies.rectangle(W / 2, PAD - t / 2, W + t * 2, t, opts), // top
      M.Bodies.rectangle(W / 2, H - PAD + t / 2, W + t * 2, t, opts), // bottom
      M.Bodies.rectangle(PAD - t / 2, H / 2, t, H + t * 2, opts), // left
      M.Bodies.rectangle(W - PAD + t / 2, H / 2, t, H + t * 2, opts), // right
    ];
    M.Composite.add(this.engine.world, this.walls);
  }

  setSize(width: number, height: number) {
    if (width < 10 || height < 10) return;
    const oldW = this.width;
    const oldH = this.height;
    this.width = width;
    this.height = height;
    this.buildWalls();
    if (oldW && oldH && (oldW !== width || oldH !== height)) {
      for (const entity of this.entities.values()) {
        const { x, y } = entity.body.position;
        this.M.Body.setPosition(entity.body, { x: (x / oldW) * width, y: (y / oldH) * height });
      }
      this.updateCrowd(true);
    }
  }

  /** Shrinks or grows everything so the food covers about FILL of the table. */
  private updateCrowd(force = false) {
    let area = 0;
    for (const entity of this.entities.values()) {
      const { w, h } = this.sizeFor(entity.product, 1);
      area += w * h;
    }
    const next = area > 0 ? Math.min(1, Math.sqrt((FILL * this.width * this.height) / area)) : 1;
    if (!force && Math.abs(next - this.crowd) < 0.03) return;
    this.crowd = next;
    for (const entity of this.entities.values()) {
      const { w, h } = this.sizeFor(entity.product);
      const ratio = w / entity.w;
      if (Math.abs(ratio - 1) > 0.001) this.M.Body.scale(entity.body, ratio, ratio);
      entity.w = w;
      entity.h = h;
      entity.el.style.width = `${w}px`;
      entity.el.style.height = `${h}px`;
    }
  }

  private findSpot(w: number, h: number) {
    const { width: W, height: H } = this;
    const minX = Math.min(W / 2, w / 2 + PAD);
    const maxX = Math.max(W / 2, W - w / 2 - PAD);
    const minY = Math.min(H / 2, h / 2 + PAD);
    const maxY = Math.max(H / 2, H - h / 2 - PAD);
    let best = { x: W / 2, y: H / 2 };
    let bestScore = -Infinity;
    for (let i = 0; i < 36; i += 1) {
      const x = rand(minX, maxX);
      const y = rand(minY, maxY);
      let score = Infinity;
      for (const entity of this.entities.values()) {
        const p = entity.body.position;
        const reach = (Math.max(entity.w, entity.h) + Math.max(w, h)) * 0.34;
        score = Math.min(score, Math.hypot(p.x - x, p.y - y) - reach);
      }
      if (score === Infinity) score = 0;
      score -= Math.hypot(x - W / 2, y - H / 2) * 0.12;
      if (score > bestScore) {
        bestScore = score;
        best = { x, y };
      }
    }
    return best;
  }

  /** Puts a new item on the table. `delay` staggers several drops. */
  add(uid: string, product: Product, el: HTMLElement, delay = 0) {
    if (this.entities.has(uid)) return;
    const { M } = this;
    // Work out the crowd factor with the newcomer counted in.
    const { w: w1, h: h1 } = this.sizeFor(product, 1);
    let area = w1 * h1;
    for (const entity of this.entities.values()) {
      const s = this.sizeFor(entity.product, 1);
      area += s.w * s.h;
    }
    const crowd = Math.min(1, Math.sqrt((FILL * this.width * this.height) / area));
    const { w, h } = this.sizeFor(product, crowd);
    const spot = this.findSpot(w, h);
    const spec = product.table;
    const common: MatterNS.IBodyDefinition = {
      angle: rand(-0.35, 0.35),
      frictionAir: 0.13,
      friction: 0.08,
      restitution: 0.42,
      density: spec.density,
      isSensor: true,
    };
    const body =
      spec.shape === "circle"
        ? M.Bodies.circle(spot.x, spot.y, (Math.min(w, h) / 2) * spec.fit, common)
        : M.Bodies.rectangle(spot.x, spot.y, w * spec.fit, h * spec.fit, {
            ...common,
            chamfer: { radius: Math.min(w, h) * spec.fit * 0.18 },
          });
    M.Composite.add(this.engine.world, body);
    this.zTop += 1;
    const entity: TableEntity = { uid, product, body, el, w, h, landAt: performance.now() + delay + DROP_MS, z: this.zTop };
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.zIndex = String(entity.z);
    this.entities.set(uid, entity);
    this.render(entity);
    this.updateCrowd(true);
    this.start();
  }

  remove(uid: string) {
    const entity = this.entities.get(uid);
    if (!entity) return;
    if (this.drag?.uid === uid) this.endDrag();
    this.M.Composite.remove(this.engine.world, entity.body);
    this.entities.delete(uid);
    this.updateCrowd();
  }

  has(uid: string) {
    return this.entities.has(uid);
  }

  uids() {
    return [...this.entities.keys()];
  }

  private wakeAll() {
    for (const entity of this.entities.values()) this.M.Sleeping.set(entity.body, false);
  }

  /** Lands an item: it becomes solid and nudges whatever is close. */
  private land(entity: TableEntity) {
    const { M } = this;
    entity.body.isSensor = false;
    M.Sleeping.set(entity.body, false);
    M.Body.setAngularVelocity(entity.body, rand(-0.03, 0.03));
    const p = entity.body.position;
    const reach = Math.max(entity.w, entity.h) * 0.9;
    for (const other of this.entities.values()) {
      if (other === entity || other.body.isSensor) continue;
      const q = other.body.position;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > reach) continue;
      const push = (1 - dist / reach) * 0.012 * other.body.mass * (entity.body.mass / (other.body.mass + 1)) ** 0.25;
      M.Sleeping.set(other.body, false);
      M.Body.applyForce(other.body, q, { x: (dx / dist) * push, y: (dy / dist) * push });
    }
  }

  shake() {
    const { M } = this;
    this.wakeAll();
    for (const entity of this.entities.values()) {
      const f = 0.05 * entity.body.mass;
      M.Body.applyForce(entity.body, entity.body.position, { x: rand(-f, f), y: rand(-f, f) });
      M.Body.setAngularVelocity(entity.body, rand(-0.18, 0.18));
    }
    this.start();
  }

  /** Tips the tray to the right: everything slides off, then `done` runs. */
  tipOff(done: () => void) {
    if (this.tipping) return;
    this.tipping = true;
    const { M } = this;
    if (this.drag) this.endDrag();
    const right = this.walls[3];
    if (right) M.Composite.remove(this.engine.world, right);
    this.engine.gravity.x = 1;
    this.engine.gravity.y = 0.15;
    for (const entity of this.entities.values()) {
      entity.body.frictionAir = 0.02;
      entity.body.isSensor = false;
      M.Sleeping.set(entity.body, false);
      M.Body.setAngularVelocity(entity.body, rand(-0.05, 0.08));
    }
    this.start();
    window.setTimeout(() => {
      done();
      this.engine.gravity.x = 0;
      this.engine.gravity.y = 0;
      this.tipping = false;
      this.buildWalls();
    }, 900);
  }

  snapshot(): TableSnapshot {
    return {
      width: this.width,
      height: this.height,
      items: [...this.entities.values()]
        .sort((a, b) => a.z - b.z)
        .map((e) => ({ product: e.product, x: e.body.position.x, y: e.body.position.y, angle: e.body.angle, w: e.w, h: e.h })),
    };
  }

  // ---- Pointer --------------------------------------------------------

  pointerDown(uid: string, x: number, y: number, pointerId: number) {
    const entity = this.entities.get(uid);
    if (!entity || this.tipping) return;
    if (this.drag) this.endDrag();
    const { M } = this;
    entity.body.isSensor = false;
    M.Sleeping.set(entity.body, false);
    const constraint = M.Constraint.create({
      pointA: { x, y },
      bodyB: entity.body,
      pointB: { x: x - entity.body.position.x, y: y - entity.body.position.y },
      stiffness: 0.14,
      damping: 0.12,
      length: 0,
    });
    M.Composite.add(this.engine.world, constraint);
    this.drag = { uid, pointerId, constraint, startX: x, startY: y, startT: performance.now(), moved: false };
    this.zTop += 1;
    entity.z = this.zTop;
    entity.el.style.zIndex = String(entity.z + 1000);
    entity.el.dataset.dragging = "true";
    this.start();
  }

  pointerMove(x: number, y: number, pointerId: number) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== pointerId) return;
    drag.constraint.pointA = { x, y };
    if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) > 6) drag.moved = true;
  }

  pointerUp(pointerId: number) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== pointerId) return;
    const quick = performance.now() - drag.startT < 260;
    const tapped = !drag.moved && quick;
    const uid = drag.uid;
    this.endDrag();
    if (!tapped) return;
    const now = performance.now();
    if (this.lastTap && this.lastTap.uid === uid && now - this.lastTap.t < 340) {
      this.lastTap = null;
      this.onDoubleTap?.(uid);
    } else {
      this.lastTap = { uid, t: now };
      this.onTap?.(uid);
    }
  }

  private endDrag() {
    const drag = this.drag;
    if (!drag) return;
    this.M.Composite.remove(this.engine.world, drag.constraint);
    const entity = this.entities.get(drag.uid);
    if (entity) {
      entity.el.style.zIndex = String(entity.z);
      delete entity.el.dataset.dragging;
    }
    this.drag = null;
  }

  // ---- Loop -----------------------------------------------------------

  private render(entity: TableEntity) {
    const { x, y } = entity.body.position;
    entity.el.style.transform = `translate3d(${(x - entity.w / 2).toFixed(2)}px, ${(y - entity.h / 2).toFixed(2)}px, 0) rotate(${entity.body.angle.toFixed(4)}rad)`;
  }

  private step = () => {
    if (!this.running) return;
    const now = performance.now();
    for (const entity of this.entities.values()) {
      if (entity.body.isSensor && !this.tipping && now >= entity.landAt && this.drag?.uid !== entity.uid) this.land(entity);
    }
    this.M.Engine.update(this.engine, 1000 / 60);
    let awake = !!this.drag || this.tipping;
    for (const entity of this.entities.values()) {
      const v = entity.body.velocity;
      const speed = Math.hypot(v.x, v.y);
      if (speed > MAX_SPEED) this.M.Body.setVelocity(entity.body, { x: (v.x / speed) * MAX_SPEED, y: (v.y / speed) * MAX_SPEED });
      if (!entity.body.isSleeping || entity.body.isSensor) awake = true;
      this.render(entity);
    }
    if (awake) {
      this.raf = requestAnimationFrame(this.step);
    } else {
      this.running = false;
    }
  };

  start() {
    if (this.running) return;
    this.running = true;
    this.raf = requestAnimationFrame(this.step);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    this.M.Composite.clear(this.engine.world, false);
    this.M.Engine.clear(this.engine);
    this.entities.clear();
  }
}
