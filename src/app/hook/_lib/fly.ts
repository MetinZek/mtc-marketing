/**
 * The little flights: an ingredient arcing from its tub into the box, a
 * bottle swooping over the burger to squeeze a zigzag, a cup hopping into
 * its compartment. Flyers are clones drawn in a fixed layer above the
 * page, so nothing clips them on the way; when one lands, the real thing
 * (already in place, hidden) takes over.
 */

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const center = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** A copy of `art` (an svg) floating in `layer` over the rectangle `at`. */
export function makeFlyer(layer: HTMLElement, art: Element, at: DOMRect) {
  const el = document.createElement("div");
  el.className = "hk-flyer";
  el.style.left = `${at.left}px`;
  el.style.top = `${at.top}px`;
  el.style.width = `${at.width}px`;
  el.style.height = `${at.height}px`;
  el.appendChild(art.cloneNode(true));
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
 * Take the bottle (flyer on `from`) over the burger, tip it, run the
 * nozzle along `path` (screen points) and bring it home. `onPour` fires
 * as the sauce starts to come out; resolves when the bottle is back.
 */
export function squeeze(
  el: HTMLElement,
  from: DOMRect,
  path: { x: number; y: number }[],
  onPour: () => void,
  pourMs = 900,
) {
  const c = center(from);
  const rad = (TILT * Math.PI) / 180;
  // The nozzle is the top-middle of the bottle; where it ends up once tipped.
  const half = from.height / 2;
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
    transform: `translate(${first.x}px, ${first.y}px) rotate(${TILT}deg) scale(1)`,
    offset: flyMs / total,
  });
  path.forEach((p, i) => {
    const t = toward(p, 14);
    const k = (flyMs + (pourMs * (i + 1)) / path.length) / total;
    const squish = i % 2 ? "scale(1.06, 0.95)" : "scale(0.97, 1.03)";
    frames.push({
      transform: `translate(${t.x}px, ${t.y}px) rotate(${TILT + (i % 2 ? 5 : -5)}deg) ${squish}`,
      offset: Math.min(k, 0.999),
    });
  });
  frames.push({ transform: "translate(0px, 0px) rotate(0deg) scale(1)", offset: 1 });
  const anim = el.animate(frames, { duration: total, fill: "forwards", easing: "linear" });
  const pour = window.setTimeout(onPour, flyMs);
  return anim.finished.then(
    () => undefined,
    () => window.clearTimeout(pour),
  );
}
