/**
 * The little flights: food arcing from the counter into the box, a bottle
 * swooping over the box to fill a dip cup or dress the burger, food hopping
 * back out. Flyers are copies drawn in a fixed layer above the page, so nothing
 * clips them on the way; when one lands, the real thing (already in place,
 * hidden) takes over.
 */

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const center = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** A copy of `art` (a photo or an svg) floating in `layer` over the rectangle `at`. */
export function makeFlyer(layer: HTMLElement, art: Element, at: DOMRect) {
  const el = document.createElement("div");
  el.className = "hk-flyer";
  el.style.left = `${at.left}px`;
  el.style.top = `${at.top}px`;
  el.style.width = `${at.width}px`;
  el.style.height = `${at.height}px`;
  const copy = art.cloneNode(true) as HTMLElement | SVGElement;
  // The original may be dimmed or hidden while it's away; the copy isn't.
  copy.style.removeProperty("opacity");
  copy.style.removeProperty("visibility");
  copy.removeAttribute("data-flying");
  copy.removeAttribute("data-key");
  // Sprites in the box are placed with inline left/top; the flyer box does that.
  copy.style.removeProperty("position");
  copy.style.removeProperty("left");
  copy.style.removeProperty("top");
  copy.style.removeProperty("width");
  copy.style.removeProperty("height");
  el.appendChild(copy);
  layer.appendChild(el);
  return el;
}

/**
 * Fly a flyer sitting on `to` so that it starts over `from`, arcs up and
 * drops into place. Resolves when it has landed.
 */
export function arc(el: HTMLElement, from: DOMRect, to: DOMRect, { duration = 620, spin = 8 } = {}) {
  const a = center(from);
  const b = center(to);
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const s0 = Math.max(0.2, Math.min(1.6, from.width / to.width));
  const lift = Math.max(90, Math.min(220, Math.hypot(dx, dy) * 0.32));
  const apexY = Math.min(dy, 0) - lift;
  const anim = el.animate(
    [
      {
        transform: `translate(${dx}px, ${dy}px) scale(${s0}) rotate(${-spin}deg)`,
        offset: 0,
        easing: "cubic-bezier(.25,.75,.45,1)",
      },
      {
        transform: `translate(${dx * 0.28}px, ${apexY}px) scale(1.05) rotate(${spin * 0.4}deg)`,
        offset: 0.56,
        easing: "cubic-bezier(.6,0,.9,.55)",
      },
      { transform: "translate(0px, -6px) scale(1) rotate(0deg)", offset: 0.93 },
      { transform: "translate(0px, 0px) scale(1) rotate(0deg)", offset: 1 },
    ],
    { duration, fill: "forwards" },
  );
  return anim.finished.then(() => undefined);
}

/** Squash on landing, then settle. Origin is set in CSS (the base of the thing). */
export function land(el: Element, strength = 1) {
  const sx = 1 + 0.09 * strength;
  const sy = 1 - 0.17 * strength;
  el.animate(
    [
      { transform: `scale(${sx}, ${sy})` },
      { transform: `scale(${1 - 0.03 * strength}, ${1 + 0.05 * strength})`, offset: 0.45 },
      { transform: "scale(1, 1)" },
    ],
    { duration: 340, easing: "ease-out" },
  );
}

/** The whole box gives a little jolt when something lands in it. */
export function jolt(el: Element) {
  el.animate(
    [
      { transform: "translateY(0) rotate(0deg)" },
      { transform: "translateY(3px) rotate(-0.6deg)", offset: 0.3 },
      { transform: "translateY(-1px) rotate(0.35deg)", offset: 0.65 },
      { transform: "translateY(0) rotate(0deg)" },
    ],
    { duration: 380, easing: "ease-out" },
  );
}

const TILT = 162;

/**
 * Take the bottle (flyer on `from`) over the box, tip it, run the nozzle
 * along `path` (screen points) and bring it back to `home` (where it came
 * from, unless it was dragged). `grow` scales a small bottle (the phone
 * strip's) up to box size on the way. `onPour` fires as the sauce starts to
 * come out; resolves when the bottle is back.
 */
export function squeeze(
  el: HTMLElement,
  from: DOMRect,
  path: { x: number; y: number }[],
  onPour: () => void,
  { pourMs = 700, home = from, grow = 1 }: { pourMs?: number; home?: DOMRect; grow?: number } = {},
) {
  const c = center(from);
  const rad = (TILT * Math.PI) / 180;
  // The nozzle is the top-middle of the bottle; where it ends up once tipped.
  const half = (from.height / 2) * grow;
  const tip = { x: half * Math.sin(rad), y: -half * Math.cos(rad) };
  const toward = (p: { x: number; y: number }, lift: number) => ({
    x: p.x - c.x - tip.x,
    y: p.y - c.y - tip.y - lift,
  });
  const flyMs = 430;
  const backMs = 420;
  const total = flyMs + pourMs + backMs;
  const frames: Keyframe[] = [
    { transform: "translate(0px, 0px) rotate(0deg) scale(1)", offset: 0, easing: "cubic-bezier(.3,.7,.4,1)" },
  ];
  const first = toward(path[0]!, 26);
  frames.push({
    transform: `translate(${first.x}px, ${first.y}px) rotate(${TILT}deg) scale(${grow})`,
    offset: flyMs / total,
  });
  path.forEach((p, i) => {
    const t = toward(p, 14);
    const k = (flyMs + (pourMs * (i + 1)) / path.length) / total;
    const squish = i % 2 ? `scale(${grow * 1.06}, ${grow * 0.95})` : `scale(${grow * 0.97}, ${grow * 1.03})`;
    frames.push({
      transform: `translate(${t.x}px, ${t.y}px) rotate(${TILT + (i % 2 ? 5 : -5)}deg) ${squish}`,
      offset: Math.min(k, 0.999),
    });
  });
  const h = center(home);
  frames.push({ transform: `translate(${h.x - c.x}px, ${h.y - c.y}px) rotate(0deg) scale(1)`, offset: 1 });
  const anim = el.animate(frames, { duration: total, fill: "forwards", easing: "linear" });
  const pour = window.setTimeout(onPour, flyMs);
  return anim.finished.then(
    () => undefined,
    () => window.clearTimeout(pour),
  );
}

/** A dish hops out of the box and vanishes (it was taken out). */
export function hopOut(el: HTMLElement) {
  const anim = el.animate(
    [
      { transform: "translate(0px, 0px) scale(1) rotate(0deg)", opacity: 1 },
      { transform: "translate(0px, -46px) scale(0.9) rotate(-8deg)", opacity: 1, offset: 0.45 },
      { transform: "translate(0px, -20px) scale(0.4) rotate(-16deg)", opacity: 0 },
    ],
    { duration: 420, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" },
  );
  return anim.finished.then(() => el.remove());
}

/** A dragged dish that missed the box slides back to its place on the counter. */
export function slideHome(el: HTMLElement, home: DOMRect) {
  const r = el.getBoundingClientRect();
  const a = center(r);
  const b = center(home);
  const anim = el.animate(
    [
      { transform: "translate(0px, 0px) scale(1)" },
      { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${home.width / Math.max(1, r.width)})` },
    ],
    { duration: 320, easing: "cubic-bezier(.3,.8,.4,1)", fill: "forwards" },
  );
  return anim.finished.then(() => el.remove());
}

/** A sauce cup popping up under the nozzle, or something "Kthe" put back. */
export function popIn(el: Element) {
  el.animate(
    [
      { transform: "scale(0.2)", opacity: 0 },
      { transform: "scale(1.15)", opacity: 1, offset: 0.6 },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: 420, easing: "ease-out" },
  );
}
