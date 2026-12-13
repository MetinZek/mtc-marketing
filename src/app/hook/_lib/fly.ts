/**
 * The little flights: food and dip cups arcing from the counter into the
 * box (a portion of shrimp or rings piece by piece), a cup tipping its
 * sauce over the burger, food hopping back out. Flyers are copies drawn in
 * a fixed layer above the page, so nothing clips them on the way; when one
 * lands, the real thing (already in place, hidden) takes over.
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
 * drops into place (`lift`: how high it goes, in px). Resolves when it has landed.
 */
export function arc(
  el: HTMLElement,
  from: DOMRect,
  to: DOMRect,
  { duration = 620, spin = 8, lift: high }: { duration?: number; spin?: number; lift?: number } = {},
) {
  const a = center(from);
  const b = center(to);
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const s0 = Math.max(0.2, Math.min(1.6, from.width / to.width));
  const lift = high ?? Math.max(90, Math.min(220, Math.hypot(dx, dy) * 0.32));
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

/** The whole box gives a little jolt when something lands in it (less for one piece of a portion). */
export function jolt(el: Element, k = 1) {
  el.animate(
    [
      { transform: "translateY(0) rotate(0deg)" },
      { transform: `translateY(${3 * k}px) rotate(${-0.6 * k}deg)`, offset: 0.3 },
      { transform: `translateY(${-1 * k}px) rotate(${0.35 * k}deg)`, offset: 0.65 },
      { transform: "translateY(0) rotate(0deg)" },
    ],
    { duration: 380, easing: "ease-out" },
  );
}

/**
 * A dip cup (flyer on `from`) flies over the burger, tips its sauce out at
 * `to` (a screen point) and is gone. `onPour` fires as the sauce comes out;
 * resolves when the cup has gone.
 */
export function pour(el: HTMLElement, from: DOMRect, to: { x: number; y: number }, onPour: () => void) {
  const c = center(from);
  const dx = to.x - c.x;
  const dy = to.y - c.y - from.height * 0.45;
  const lift = Math.max(70, Math.min(180, Math.hypot(dx, dy) * 0.28));
  const duration = 980;
  const anim = el.animate(
    [
      { transform: "translate(0px, 0px) rotate(0deg) scale(1)", opacity: 1, easing: "cubic-bezier(.3,.7,.4,1)" },
      {
        transform: `translate(${dx * 0.55}px, ${Math.min(dy, 0) - lift}px) rotate(-8deg) scale(1.05)`,
        opacity: 1,
        offset: 0.32,
      },
      { transform: `translate(${dx}px, ${dy - 18}px) rotate(-12deg) scale(1)`, opacity: 1, offset: 0.52 },
      { transform: `translate(${dx + 10}px, ${dy - 10}px) rotate(-78deg) scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${dx + 14}px, ${dy - 14}px) rotate(-84deg) scale(0.9)`, opacity: 1, offset: 0.86 },
      { transform: `translate(${dx + 20}px, ${dy - 40}px) rotate(-60deg) scale(0.6)`, opacity: 0 },
    ],
    { duration, fill: "forwards" },
  );
  const t = window.setTimeout(onPour, duration * 0.6);
  return anim.finished.then(
    () => undefined,
    () => window.clearTimeout(t),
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

/** Something "Kthe" put back pops in. */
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

let netId = 0;

/** Where a drawing's content really is on screen (its box has room around it). */
export function contentRect(art: Element) {
  const parts = art.querySelectorAll("[data-piece]");
  const list = parts.length > 0 ? Array.from(parts) : Array.from(art.children).filter((c) => c.tagName !== "defs");
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  for (const el of list) {
    const q = el.getBoundingClientRect();
    if (q.width === 0 && q.height === 0) continue;
    l = Math.min(l, q.left);
    t = Math.min(t, q.top);
    r = Math.max(r, q.right);
    b = Math.max(b, q.bottom);
  }
  return l < r ? new DOMRect(l, t, r - l, b - t) : art.getBoundingClientRect();
}

/**
 * A fishing net with a copy of `art` in it, hanging on its rope, drawn in
 * `layer` so that the copy sits exactly on `to` (screen px) and the bag
 * fits round `hug` (where the food really is). The net is a bag gathered at
 * the top: cords behind the food, the food, cords in front. Returns the net
 * and the food in it (hidden until it's caught).
 */
export function makeNet(layer: HTMLElement, art: Element, to: DOMRect, hug: DOMRect = to) {
  const id = `hk-net-${++netId}`;
  // the photos have a soft edge of nothing round them: the net hugs the food, not that
  hug = new DOMRect(hug.left + hug.width * 0.09, hug.top + hug.height * 0.1, hug.width * 0.82, hug.height * 0.84);
  const padX = Math.max(6, hug.width * 0.05);
  const padTop = Math.max(24, hug.height * 0.4);
  const padBot = Math.max(4, hug.height * 0.04);
  const W = hug.width + padX * 2;
  const H = hug.height + padTop + padBot;
  const left = hug.left - padX;
  const top = hug.top - padTop;
  const cx = W / 2;
  const cy = padTop * 0.22;
  const n = (v: number) => Math.round(v * 10) / 10;
  const bag =
    `M${n(cx)} ${n(cy)} C${n(W * 0.12)} ${n(cy + H * 0.1)} 0 ${n(H * 0.45)} ${n(W * 0.03)} ${n(H * 0.72)} ` +
    `C${n(W * 0.06)} ${n(H * 0.97)} ${n(W * 0.25)} ${n(H)} ${n(cx)} ${n(H)} ` +
    `C${n(W * 0.75)} ${n(H)} ${n(W * 0.94)} ${n(H * 0.97)} ${n(W * 0.97)} ${n(H * 0.72)} ` +
    `C${n(W)} ${n(H * 0.45)} ${n(W * 0.88)} ${n(cy + H * 0.1)} ${n(cx)} ${n(cy)} Z`;
  const cell = n(Math.max(8, Math.min(18, hug.width / 9)));
  // the cords that run from the knot at the top down round the bag
  const cords = [0.18, 0.34, 0.5, 0.66, 0.82]
    .map((k) => {
      const x = W * k;
      const bulge = (k - 0.5) * W * 0.5;
      return `M${n(cx)} ${n(cy)} C${n(cx + bulge * 1.6)} ${n(cy + H * 0.25)} ${n(x + bulge * 0.5)} ${n(H * 0.7)} ${n(x)} ${n(H - Math.abs(k - 0.5) * H * 0.12)}`;
    })
    .join("");
  const mesh = (opacity: number, knots: boolean) =>
    `<defs><pattern id="${id}-${knots ? "f" : "b"}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<path d="M0 0H${cell}M0 0V${cell}" stroke="#f6f2ea" stroke-width="1.5" fill="none"/>` +
    (knots ? `<circle r="1.9" fill="#f6f2ea"/>` : "") +
    `</pattern><clipPath id="${id}-${knots ? "fc" : "bc"}"><path d="${bag}"/></clipPath></defs>` +
    `<rect width="${n(W)}" height="${n(H)}" fill="url(#${id}-${knots ? "f" : "b"})" clip-path="url(#${id}-${knots ? "fc" : "bc"})" opacity="${opacity}"/>`;
  const svg = (inner: string, cls: string) =>
    `<svg class="${cls}" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}" overflow="visible" aria-hidden="true">${inner}</svg>`;

  const el = document.createElement("div");
  el.className = "hk-net";
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.style.width = `${W}px`;
  el.style.height = `${H}px`;
  el.insertAdjacentHTML("beforeend", svg(mesh(0.4, false), "hk-net-back"));

  const food = document.createElement("div");
  food.className = "hk-net-food";
  food.style.left = `${to.left - left}px`;
  food.style.top = `${to.top - top}px`;
  food.style.width = `${to.width}px`;
  food.style.height = `${to.height}px`;
  food.style.visibility = "hidden";
  const copy = art.cloneNode(true) as HTMLElement | SVGElement;
  for (const p of ["opacity", "visibility", "position", "left", "top", "width", "height"]) copy.style.removeProperty(p);
  copy.removeAttribute("data-flying");
  copy.removeAttribute("data-key");
  food.appendChild(copy);
  el.appendChild(food);

  el.insertAdjacentHTML(
    "beforeend",
    svg(
      mesh(0.95, true) +
        `<path d="${bag}" fill="none" stroke="#f6f2ea" stroke-width="2.2"/>` +
        `<path d="${cords}" fill="none" stroke="#f6f2ea" stroke-width="1.6" opacity="0.9"/>` +
        `<path d="M${n(cx)} ${n(cy)} V-2000" stroke="#c9a46a" stroke-width="3.2"/>` +
        `<path d="M${n(cx)} ${n(cy)} V-2000" stroke="#8a6a3c" stroke-width="3.2" stroke-dasharray="3 5" opacity="0.6"/>` +
        `<circle cx="${n(cx)}" cy="${n(cy)}" r="4.5" fill="none" stroke="#c9a46a" stroke-width="2.6"/>`,
      "hk-net-front",
    ),
  );
  layer.appendChild(el);
  return { el, food };
}

/**
 * Lower a net (made on its landing spot, waiting `rise` px above it) into
 * place with a little sway; resolves once it's down.
 */
export function lowerNet(el: HTMLElement, rise: number, duration = 520) {
  const anim = el.animate(
    [
      { transform: `translateY(${-rise}px) rotate(0deg)` },
      { transform: `translateY(${-rise * 0.45}px) rotate(-2.5deg)`, offset: 0.45 },
      { transform: "translateY(5px) rotate(1deg)", offset: 0.85 },
      { transform: "translateY(0px) rotate(0deg)" },
    ],
    { duration, easing: "ease-in-out", fill: "forwards" },
  );
  return anim.finished.then(() => undefined);
}

/** The empty net goes back up on its rope and fades. */
export function liftNet(el: HTMLElement) {
  const anim = el.animate(
    [
      { transform: "translateY(0px)", opacity: 1 },
      { transform: "translateY(-14px)", opacity: 1, offset: 0.3 },
      { transform: "translateY(-90px)", opacity: 0 },
    ],
    { duration: 380, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" },
  );
  return anim.finished.then(() => el.remove());
}
