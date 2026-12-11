"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import { categories, productById, products, shelves, squashOf, type Category, type Product } from "../_data/products";
import { euro, venue } from "../_data/venue";
import { DROP_ZONE, LID_CENTRE, LID_OPEN, VIEW, inside } from "../_lib/box-geometry";
import { layoutBox, type Line, type Spot } from "../_lib/box-layout";
import { arc, hopOut, jolt, land, makeFlyer, popIn, reducedMotion, slideHome, squeeze } from "../_lib/fly";
import { orderText, receipt } from "../_lib/order";
import { BoxBack, BoxFront, applyLid } from "./art/BoxArt";
import { BottleArt } from "./art/BottleArt";
import { HookGlyph } from "./Logo";
import { RollingPrice } from "./RollingPrice";

/**
 * The game: HOOK's products on a steel counter around an open HOOK box.
 * Tap one, or drag it over the box, and it flies in; sauces are squeezed
 * in from the bottles. Tap something in the box to take it out. "Mbylle"
 * shuts the lid and the receipt slides out; "Porosit" copies the order and
 * a fishing line hooks the box away.
 */

/* ------------------------------------------------------------------ */
/* State                                                                */
/* ------------------------------------------------------------------ */

type Phase = "intro" | "opening" | "build" | "closing" | "receipt" | "reopening" | "sending" | "sent";
type Mode = "pickup" | "delivery";
type Step = { type: "add" | "remove"; id: string };

type State = {
  phase: Phase;
  /** What's in the box: one line per product, in the order they first went in. */
  lines: Line[];
  /** Adds and removes, newest last, for "Kthe". */
  history: Step[];
  toast: { key: number; text: string } | null;
  mode: Mode;
  /** The shelf the phone strip shows. */
  tab: Category;
};

type Action =
  | { type: "phase"; phase: Phase; toast?: string }
  | { type: "add"; id: string; uid: number; fly: boolean; undo?: boolean }
  | { type: "landed"; id: string }
  | { type: "remove"; id: string; undo?: boolean }
  | { type: "toast"; text: string }
  | { type: "reset" }
  | { type: "mode"; mode: Mode }
  | { type: "tab"; tab: Category };

const initial: State = { phase: "intro", lines: [], history: [], toast: null, mode: "delivery", tab: "pjatat" };

/** The most of one product a box takes. */
const MAX_QTY = 9;

/** What the toast adds when the same thing goes in again. */
const AGAIN = ["", "", "Edhe një!", "Tre! Për gjithë shoqërinë?", "Kjo po bëhet festë!"];

let toastKey = 0;
const withToast = (text: string) => ({ key: ++toastKey, text });

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "phase":
      return {
        ...state,
        phase: action.phase,
        toast: action.toast ? withToast(action.toast) : action.phase === "sending" ? null : state.toast,
      };
    case "add": {
      const p = productById[action.id];
      if (!p) return state;
      const line = state.lines.find((l) => l.id === action.id);
      const qty = (line?.qty ?? 0) + 1;
      const shown = (line?.shown ?? 0) + (action.fly ? 0 : 1);
      const lines = line
        ? state.lines.map((l) => (l.id === action.id ? { ...l, qty, shown } : l))
        : [...state.lines, { id: action.id, qty, shown, uid: action.uid }];
      const text = action.undo
        ? `${p.name}, u kthye në box.`
        : qty > 1
          ? `${p.name} ×${qty}. ${AGAIN[Math.min(qty, AGAIN.length - 1)]}`
          : p.toast;
      return {
        ...state,
        lines,
        history: action.undo ? state.history.slice(0, -1) : [...state.history, { type: "add", id: action.id }],
        toast: withToast(text),
      };
    }
    case "landed":
      return {
        ...state,
        lines: state.lines.map((l) => (l.id === action.id ? { ...l, shown: Math.min(l.qty, l.shown + 1) } : l)),
      };
    case "remove": {
      const p = productById[action.id];
      const line = state.lines.find((l) => l.id === action.id);
      if (!p || !line) return state;
      const lines =
        line.qty > 1
          ? state.lines.map((l) =>
              l.id === action.id ? { ...l, qty: l.qty - 1, shown: Math.min(l.shown, l.qty - 1) } : l,
            )
          : state.lines.filter((l) => l.id !== action.id);
      return {
        ...state,
        lines,
        history: action.undo ? state.history.slice(0, -1) : [...state.history, { type: "remove", id: action.id }],
        toast: withToast(`${p.name}, jashtë.`),
      };
    }
    case "toast":
      return { ...state, toast: withToast(action.text) };
    case "reset":
      return {
        ...initial,
        phase: "build",
        mode: state.mode,
        tab: state.tab,
        toast: withToast("Box i ri, bosh e gati. Mbushe!"),
      };
    case "mode":
      return { ...state, mode: action.mode };
    case "tab":
      return { ...state, tab: action.tab };
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

/** Box art units (design pixels) to stage ems, rounded so the browser keeps the value exactly as written. */
const em = (px: number) => `${Math.round((px / 16) * 1000) / 1000}em`;
const ems = (n: number) => `${Math.round(n * 1000) / 1000}em`;

/** A photo's size fitted into a w x h frame; flat shots are squashed so they lie on the counter. */
function fitPhoto(p: Product, w: number, h: number) {
  const a = (p.h / p.w) * squashOf(p);
  return a * w > h ? { width: h / a, height: h } : { width: w, height: a * w };
}

/** "Extra Tartar" is just "Tartar" on its bottle. */
const shortName = (p: Product) => p.name.replace(/^Extra /, "");

/** A fresh <img> of a product for a flyer. */
function photoEl(p: Product) {
  const img = document.createElement("img");
  img.src = p.image;
  img.alt = "";
  img.draggable = false;
  return img;
}

const easeOutBack = (t: number) => 1 + 2.5 * Math.pow(t - 1, 3) + 1.5 * Math.pow(t - 1, 2);
const easeIn = (t: number) => t * t * t;

/** A flight into the box, asked for by a tap or a drop and started once the box shows the new spot. */
type Flight = {
  id: string;
  /** Where it takes off, on screen. */
  from: DOMRect;
  /** Sauces: the bottle drawing that flies, and where it goes back to. */
  bottle?: { art: SVGSVGElement; home: DOMRect };
  /** Let go over the box: a shorter hop. */
  dropped?: boolean;
};

type Drag = {
  id: string;
  source: HTMLElement;
  art: HTMLElement | SVGSVGElement;
  pointerId: number;
  x0: number;
  y0: number;
  /** The phone strip scrolls sideways, so there only a pull upwards picks a thing up. */
  strip: boolean;
  ghost: HTMLElement | null;
  over: boolean;
};

/* ------------------------------------------------------------------ */
/* The game                                                             */
/* ------------------------------------------------------------------ */

export function BoxBuilder() {
  const [state, dispatch] = useReducer(reducer, initial);
  const { phase, lines } = state;
  const sceneRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const uid = useRef(0);
  const queue = useRef<Flight[]>([]);
  /** Things "Kthe" put back, to pop in once they are drawn. */
  const pops = useRef<string[]>([]);
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);
  const lidBusy = useRef(false);
  const sealRef = useRef<HTMLButtonElement>(null);

  const spots = useMemo(() => layoutBox(lines), [lines]);
  const { total } = receipt(lines);
  const inFlight = lines.some((l) => l.shown < l.qty);
  const building = phase === "build";

  /* ---- Where a spot in the box is on screen ------------------------- */
  function screenRect(spot: Spot) {
    const r = slotRef.current!.getBoundingClientRect();
    const k = r.width / VIEW.w;
    return new DOMRect(r.left + spot.left * k, r.top + spot.top * k, spot.width * k, spot.height * k);
  }

  function overBox(x: number, y: number) {
    const slot = slotRef.current;
    if (!slot) return false;
    const r = slot.getBoundingClientRect();
    const k = r.width / VIEW.w;
    return inside(DROP_ZONE, (x - r.left) / k, (y - r.top) / k);
  }

  /* ---- Flights ------------------------------------------------------- */
  function launch(f: Flight) {
    const layer = flyRef.current;
    const p = productById[f.id];
    const spot = spots.find((s) => s.id === f.id);
    const target = sceneRef.current?.querySelector<HTMLElement>(`[data-item="${f.id}"]`);
    const arrive = () => {
      target?.removeAttribute("data-flying");
      dispatch({ type: "landed", id: f.id });
    };
    if (!layer || !p || !spot || !target || !slotRef.current) {
      if (f.bottle) f.bottle.art.style.visibility = "";
      arrive();
      return;
    }
    const to = screenRect(spot);

    if (f.bottle) {
      // The bottle does the travelling; the cup pops up under the nozzle.
      const { art, home } = f.bottle;
      const flyer = makeFlyer(layer, art, f.from);
      art.style.visibility = "hidden";
      const c = { x: to.left + to.width / 2, y: to.top + to.height * 0.45 };
      const path = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        return { x: c.x + Math.cos(a) * to.width * 0.2, y: c.y + Math.sin(a) * to.height * 0.16 };
      });
      const slot = slotRef.current.getBoundingClientRect();
      const grow = Math.max(1, (slot.height * 0.3) / Math.max(1, f.from.height));
      void squeeze(
        flyer,
        f.from,
        path,
        () => {
          arrive();
          popIn(target);
        },
        { home, grow },
      ).then(() => {
        flyer.remove();
        art.style.visibility = "";
      });
      return;
    }

    const flyer = makeFlyer(layer, photoEl(p), to);
    flyer.style.rotate = `${spot.rot}deg`;
    void arc(flyer, f.from, to, f.dropped ? { duration: 440, spin: 4 } : undefined).then(() => {
      flyer.remove();
      arrive();
      land(target);
      if (boxRef.current) jolt(boxRef.current);
    });
  }

  useLayoutEffect(() => {
    if (queue.current.length > 0) queue.current.splice(0).forEach(launch);
    for (const id of pops.current.splice(0)) {
      const el = sceneRef.current?.querySelector(`[data-item="${id}"]`);
      if (el) popIn(el);
    }
  });

  /* ---- Putting things in and taking them out ------------------------ */
  function add(id: string, source: HTMLElement | null, dropped?: DOMRect) {
    if (phase !== "build") return;
    const p = productById[id];
    if (!p) return;
    if ((lines.find((l) => l.id === id)?.qty ?? 0) >= MAX_QTY) {
      dispatch({ type: "toast", text: `${MAX_QTY} herë ${p.name}? Mjaft për një box!` });
      return;
    }
    const art = source?.querySelector<HTMLElement | SVGSVGElement>("img, svg") ?? null;
    const fly = !!art && !reducedMotion();
    if (fly && art) {
      if (p.bottle) {
        const svg = art as SVGSVGElement;
        // That bottle is still out pouring.
        if (!dropped && svg.style.visibility === "hidden") return;
        const home = svg.getBoundingClientRect();
        queue.current.push({ id, from: dropped ?? home, bottle: { art: svg, home } });
      } else {
        queue.current.push({ id, from: dropped ?? art.getBoundingClientRect(), dropped: !!dropped });
      }
    }
    dispatch({ type: "add", id, uid: ++uid.current, fly });
  }

  function pick(id: string, source: HTMLElement) {
    if (justDragged.current) return;
    add(id, source);
  }

  function takeOut(id: string, undo = false) {
    if (phase !== "build") return;
    const line = lines.find((l) => l.id === id);
    const p = productById[id];
    const spot = spots.find((s) => s.id === id);
    if (!line || !p) return;
    if (spot && line.shown > 0 && flyRef.current && !reducedMotion()) {
      const flyer = makeFlyer(flyRef.current, photoEl(p), screenRect(spot));
      flyer.style.rotate = `${spot.rot}deg`;
      void hopOut(flyer);
    }
    dispatch({ type: "remove", id, undo });
  }

  function undo() {
    const last = state.history[state.history.length - 1];
    if (!last || phase !== "build" || inFlight) return;
    if (last.type === "add") {
      takeOut(last.id, true);
      return;
    }
    if (!reducedMotion()) pops.current.push(last.id);
    dispatch({ type: "add", id: last.id, uid: ++uid.current, fly: false, undo: true });
  }

  /* ---- Dragging things over the box --------------------------------- */
  function pickDown(e: React.PointerEvent<HTMLElement>, id: string, strip = false) {
    if (phase !== "build" || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    const art = e.currentTarget.querySelector<HTMLElement | SVGSVGElement>("img, svg");
    if (!art) return;
    drag.current = {
      id,
      source: e.currentTarget,
      art,
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      strip,
      ghost: null,
      over: false,
    };
  }

  const onDragMove = useEffectEvent((e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.ghost) {
      if (Math.hypot(dx, dy) < 8) return;
      if ((d.strip && (Math.abs(dx) > Math.abs(dy) || dy > 0)) || phase !== "build" || !flyRef.current) {
        drag.current = null;
        return;
      }
      d.ghost = makeFlyer(flyRef.current, d.art, d.art.getBoundingClientRect());
      d.ghost.classList.add("hk-ghost");
      d.art.style.opacity = "0.25";
      sceneRef.current?.setAttribute("data-dragging", "");
    }
    const tilt = Math.max(-10, Math.min(10, dx * 0.03));
    d.ghost.style.transform = `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(1.08)`;
    const over = overBox(e.clientX, e.clientY);
    if (over !== d.over) {
      d.over = over;
      sceneRef.current?.toggleAttribute("data-over", over);
    }
  });

  const onDragEnd = useEffectEvent((e: PointerEvent, cancelled: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    drag.current = null;
    const ghost = d.ghost;
    if (!ghost) return;
    // The click that follows a drag is not a tap.
    justDragged.current = true;
    window.setTimeout(() => (justDragged.current = false), 0);
    sceneRef.current?.removeAttribute("data-dragging");
    sceneRef.current?.removeAttribute("data-over");
    if (!cancelled && d.over && phase === "build") {
      const from = ghost.getBoundingClientRect();
      ghost.remove();
      d.art.style.opacity = "";
      add(d.id, d.source, from);
      return;
    }
    void slideHome(ghost, d.art.getBoundingClientRect()).then(() => {
      d.art.style.opacity = "";
    });
  });

  useEffect(() => {
    const move = (e: PointerEvent) => onDragMove(e);
    const up = (e: PointerEvent) => onDragEnd(e, false);
    const cancel = (e: PointerEvent) => onDragEnd(e, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);

  /* ---- The lid -------------------------------------------------------- */
  function swingLid(from: number, to: number, ms: number, ease: (t: number) => number) {
    const box = boxRef.current;
    return new Promise<void>((resolve) => {
      if (!box || reducedMotion()) {
        resolve();
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / ms);
        applyLid(box, from + (to - from) * ease(t));
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function openBox() {
    if (phase !== "intro" || lidBusy.current) return;
    lidBusy.current = true;
    dispatch({ type: "phase", phase: "opening" });
    if (!reducedMotion()) {
      boxRef.current?.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
        { duration: 500, easing: "ease-out" },
      );
    }
    void swingLid(0, LID_OPEN, 900, easeOutBack).then(() => {
      lidBusy.current = false;
      dispatch({ type: "phase", phase: "build", toast: "Box-i është hapur. Mbushe si të duash!" });
    });
  }

  function closeBox() {
    if (phase !== "build" || lines.length === 0 || inFlight || lidBusy.current) return;
    lidBusy.current = true;
    dispatch({ type: "phase", phase: "closing" });
    void swingLid(LID_OPEN, 0, 620, easeIn).then(() => {
      lidBusy.current = false;
      if (boxRef.current && !reducedMotion()) jolt(boxRef.current);
      dispatch({ type: "phase", phase: "receipt" });
    });
  }

  function reopen() {
    if (phase !== "receipt" || lidBusy.current) return;
    lidBusy.current = true;
    dispatch({ type: "phase", phase: "reopening" });
    void swingLid(0, LID_OPEN, 800, easeOutBack).then(() => {
      lidBusy.current = false;
      dispatch({ type: "phase", phase: "build", toast: "Box-i u hap sërish. Vazhdo!" });
      // The receipt's buttons are gone; carry on from the dock.
      requestAnimationFrame(() => sealRef.current?.focus({ preventScroll: true }));
    });
  }

  /* ---- Sending ------------------------------------------------------ */
  function send() {
    if (phase !== "receipt") return;
    navigator.clipboard?.writeText(orderText(lines, state.mode)).catch(() => undefined);
    dispatch({ type: "phase", phase: "sending" });
    const box = boxRef.current;
    const hook = hookRef.current;
    if (!box || !hook || reducedMotion()) {
      dispatch({ type: "phase", phase: "sent" });
      return;
    }
    const down = hook.animate(
      [
        { transform: "translateY(-120vh)" },
        { transform: "translateY(10px)", offset: 0.8 },
        { transform: "translateY(0)" },
      ],
      { duration: 700, delay: 250, easing: "cubic-bezier(.3,.8,.4,1)", fill: "forwards" },
    );
    void down.finished.then(() => {
      const up = box.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(14px) rotate(0deg)", offset: 0.12 },
          { transform: "translateY(-40px) rotate(-2deg)", offset: 0.35 },
          { transform: "translateY(-140vh) rotate(3deg)" },
        ],
        { duration: 1200, easing: "cubic-bezier(.55,0,.75,.4)", fill: "forwards" },
      );
      void up.finished.then(() => dispatch({ type: "phase", phase: "sent" }));
    });
  }

  function again() {
    const box = boxRef.current;
    box?.getAnimations().forEach((a) => a.cancel());
    hookRef.current?.getAnimations().forEach((a) => a.cancel());
    dispatch({ type: "reset" });
    if (box && !reducedMotion()) {
      box.animate(
        [
          { transform: "translateY(-110vh)" },
          { transform: "translateY(12px)", offset: 0.78 },
          { transform: "translateY(-4px)", offset: 0.9 },
          { transform: "translateY(0)" },
        ],
        { duration: 900, easing: "cubic-bezier(.5,0,.6,1)" },
      );
    }
  }

  /* ---- Render ------------------------------------------------------- */
  const theta = phase === "build" || phase === "closing" ? LID_OPEN : 0;
  const hint =
    phase === "build"
      ? lines.length === 0
        ? "Kliko ose tërhiq një produkt në box."
        : "Kliko diçka në box për ta nxjerrë."
      : phase === "receipt"
        ? "Shiko faturën dhe porosit."
        : phase === "sending" || phase === "sent"
          ? "Porosia u kopjua. Ngjite te shënimi në Wolt."
          : "";

  const tile = (id: string, i: number) => {
    const p = productById[id]!;
    const size = fitPhoto(p, 11, 7.8);
    return (
      <li key={id} style={{ ["--i" as string]: i }}>
        <button
          type="button"
          className="hk-pick hk-tile"
          data-pick={id}
          disabled={!building}
          onClick={(e) => pick(id, e.currentTarget)}
          onPointerDown={(e) => pickDown(e, id)}
          aria-label={`Shto ${p.name} në box, ${euro(p.price)}${p.was ? `, ofertë (ishte ${euro(p.was)})` : ""}`}
        >
          <span className="hk-tile-photo">
            <Photo p={p} style={{ width: ems(size.width), height: ems(size.height) }} />
          </span>
          <span className="hk-tag">{p.name}</span>
          <Price p={p} />
        </button>
      </li>
    );
  };

  return (
    <>
      <div className="hk-scene" ref={sceneRef} data-phase={phase}>
        <div className="hk-stage-area">
          <div className="hk-stage">
            <ul className="hk-shelf hk-shelf-left" aria-label="Pjatat">
              {shelves.left.map(tile)}
            </ul>
            <ul className="hk-shelf hk-shelf-right" aria-label="Box-et dhe anash">
              {shelves.right.map(tile)}
            </ul>

            <ul className="hk-bottles" aria-label="Salcat">
              {shelves.bottles.map((id, i) => {
                const p = productById[id]!;
                return (
                  <li key={id} style={{ ["--i" as string]: i }}>
                    <button
                      type="button"
                      className="hk-pick hk-bottle"
                      data-pick={id}
                      disabled={!building}
                      onClick={(e) => pick(id, e.currentTarget)}
                      onPointerDown={(e) => pickDown(e, id)}
                      aria-label={`Shtrydh ${p.name} në box, ${euro(p.price)}`}
                    >
                      <BottleArt sauce={p.bottle!} className="hk-bottle-art" />
                      <span className="hk-tag hk-tag-sm">
                        {shortName(p)} <b>{euro(p.price)}</b>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {(phase === "intro" || phase === "opening") && (
              <IntroCopy className="hk-intro hk-intro--wide" onOpen={openBox} />
            )}

            <div className="hk-box-slot" ref={slotRef}>
              <div className="hk-box" ref={boxRef}>
                <BoxBack theta={theta} showNote={lines.length === 0} />
                <div className="hk-items">
                  {lines.map((l) => {
                    const s = spots.find((x) => x.uid === l.uid);
                    const p = productById[l.id];
                    if (!s || !p) return null;
                    return (
                      <button
                        key={l.uid}
                        type="button"
                        className="hk-item"
                        data-item={l.id}
                        data-flying={l.shown === 0 ? "" : undefined}
                        disabled={!building}
                        onClick={() => takeOut(l.id)}
                        aria-label={`Nxirr një ${p.name} nga box-i${l.qty > 1 ? ` (${l.qty} brenda)` : ""}`}
                        style={{
                          left: em(s.left),
                          top: em(s.top),
                          width: em(s.width),
                          height: em(s.height),
                          zIndex: s.z,
                          ["--r" as string]: `${s.rot}deg`,
                        }}
                      >
                        <Photo p={p} />
                      </button>
                    );
                  })}
                  {/* Counts float above everything, so a dish at the back still shows its ×2. */}
                  {lines.map((l) => {
                    const s = spots.find((x) => x.uid === l.uid);
                    if (!s || l.shown < 2) return null;
                    return (
                      <span
                        key={`${l.uid}-${l.shown}`}
                        className="hk-qty"
                        aria-hidden="true"
                        style={{ left: em(s.left + s.width / 2), top: em(s.top + s.height * 0.08) }}
                      >
                        ×{l.shown}
                      </span>
                    );
                  })}
                </div>
                <BoxFront theta={theta} />
                <div
                  className="hk-hookline"
                  ref={hookRef}
                  style={{ left: em(LID_CENTRE[0]), top: em(LID_CENTRE[1]) }}
                  aria-hidden="true"
                >
                  <span className="hk-hookline-rope" />
                  <HookGlyph className="hk-hookline-hook" color="#142b49" strokeWidth={5} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Phones: the intro under the closed box */}
        {(phase === "intro" || phase === "opening") && (
          <IntroCopy className="hk-intro hk-intro--narrow" onOpen={openBox} />
        )}

        {/* Phones: the shelves as tabs and a strip under the box */}
        <div className="hk-strip">
          <div className="hk-strip-tabs" role="tablist" aria-label="Menyja">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={state.tab === c.id}
                className="hk-strip-tab"
                onClick={() => dispatch({ type: "tab", tab: c.id })}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="hk-strip-list" role="tabpanel">
            {products
              .filter((p) => p.category === state.tab)
              .map((p) => {
                const size = fitPhoto(p, 78, 50);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="hk-strip-item"
                    data-pick={p.id}
                    disabled={!building}
                    onClick={(e) => pick(p.id, e.currentTarget)}
                    onPointerDown={(e) => pickDown(e, p.id, true)}
                    aria-label={`${p.bottle ? "Shtrydh" : "Shto"} ${p.name} në box, ${euro(p.price)}`}
                  >
                    <span className="hk-strip-photo">
                      {p.bottle ? (
                        <BottleArt sauce={p.bottle} className="hk-strip-bottle" shadow={false} />
                      ) : (
                        <Photo
                          p={p}
                          style={{ width: `${Math.round(size.width)}px`, height: `${Math.round(size.height)}px` }}
                        />
                      )}
                    </span>
                    <span className="hk-strip-name">{shortName(p)}</span>
                    <span className="hk-strip-price">
                      {p.was && <s>{euro(p.was)}</s>} <b>{euro(p.price)}</b>
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="hk-dock">
          <p className="hk-hint">{hint}</p>
          <div className="hk-toast-slot" aria-live="polite" aria-atomic="true">
            {state.toast && phase !== "intro" && (
              <span key={state.toast.key} className="hk-toast">
                {state.toast.text}
              </span>
            )}
          </div>
          <div className="hk-dock-actions">
            <button
              type="button"
              className="hk-undo"
              onClick={undo}
              disabled={!building || state.history.length === 0 || inFlight}
            >
              <span aria-hidden="true">↶</span> Kthe
            </button>
            <button
              type="button"
              className="hk-seal"
              ref={sealRef}
              onClick={closeBox}
              disabled={!building || lines.length === 0 || inFlight}
            >
              <span>Mbylle</span>
              <RollingPrice cents={total} className="hk-seal-price" />
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>

        <Receipt
          open={phase === "receipt"}
          lines={lines}
          mode={state.mode}
          onMode={(mode) => dispatch({ type: "mode", mode })}
          onSend={send}
          onBack={reopen}
        />

        {phase === "sent" && <Finale total={total} mode={state.mode} onAgain={again} />}
      </div>

      {/* Flyers live outside the scene, so its size containment can't shift them. */}
      <div className="hk-fly" ref={flyRef} aria-hidden="true" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                               */
/* ------------------------------------------------------------------ */

/** A product cut-out. */
function Photo({ p, style }: { p: Product; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- small pre-sized cut-outs that the flights copy
  return <img src={p.image} alt="" draggable={false} style={style} />;
}

/** The round price sticker on a product: red with the old price crossed out when it's on offer. */
function Price({ p }: { p: Product }) {
  return (
    <span className="hk-price" data-deal={p.was ? "" : undefined} aria-hidden="true">
      {p.was && <s>{euro(p.was)}</s>}
      <span>{euro(p.price)}</span>
    </span>
  );
}

function IntroCopy({ className, onOpen }: { className: string; onOpen: () => void }) {
  return (
    <div className={className}>
      <p className="hk-intro-title">
        Ti e mbush.
        <br />
        Ne e skuqim.
      </p>
      <p className="hk-intro-text">Kap produktet e HOOK dhe hidhi në box.</p>
      <button type="button" className="hk-btn-open" onClick={onOpen}>
        Hape box-in <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}

function Receipt({
  open,
  lines,
  mode,
  onMode,
  onSend,
  onBack,
}: {
  open: boolean;
  lines: Line[];
  mode: Mode;
  onMode: (m: Mode) => void;
  onSend: () => void;
  onBack: () => void;
}) {
  const r = receipt(lines);
  const sendRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) sendRef.current?.focus({ preventScroll: true });
  }, [open]);
  const tab = open ? 0 : -1;
  return (
    <aside className="hk-receipt" data-open={open || undefined} aria-hidden={!open} aria-label="Fatura">
      <div className="hk-receipt-paper">
        <p className="hk-receipt-brand">HOOK</p>
        <p className="hk-receipt-sub">Fish &amp; Chips · Prishtinë</p>
        <hr />
        <div className="hk-receipt-lines">
          {r.groups.map((g) => (
            <div key={g.id}>
              <p className="hk-receipt-head">{g.label}</p>
              <ul>
                {g.lines.map((l) => (
                  <li key={l.id}>
                    <span>
                      {l.qty}× {l.label}
                    </span>
                    <span>
                      {l.was && <s>{euro(l.was)}</s>} {euro(l.cents)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <hr />
        {r.saved > 0 && (
          <p className="hk-receipt-saved">
            <span>Kursen me oferta</span>
            <span>−{euro(r.saved)}</span>
          </p>
        )}
        <p className="hk-receipt-total">
          <span>Totali</span>
          <span>{euro(r.total)}</span>
        </p>
        <fieldset className="hk-receipt-mode">
          <legend className="sr-only">Si e merr</legend>
          <label>
            <input
              type="radio"
              name="hk-mode"
              checked={mode === "delivery"}
              onChange={() => onMode("delivery")}
              tabIndex={tab}
            />
            Me dërgesë
          </label>
          <label>
            <input
              type="radio"
              name="hk-mode"
              checked={mode === "pickup"}
              onChange={() => onMode("pickup")}
              tabIndex={tab}
            />
            E marr vetë
          </label>
        </fieldset>
        <button type="button" className="hk-receipt-send" onClick={onSend} ref={sendRef} tabIndex={tab}>
          Porosit <span aria-hidden="true">↗</span>
        </button>
        <button type="button" className="hk-receipt-back" onClick={onBack} tabIndex={tab}>
          ← Kthehu te box-i
        </button>
      </div>
    </aside>
  );
}

function Finale({ total, mode, onAgain }: { total: number; mode: Mode; onAgain: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="hk-finale" role="dialog" aria-modal="false" aria-labelledby="hk-finale-title" ref={ref}>
      <HookGlyph className="hk-finale-hook" color="#f4a915" strokeWidth={6} />
      <h2 id="hk-finale-title" className="hk-finale-title">
        U kap në grep!
      </h2>
      <p className="hk-finale-text">
        Box-i yt ({euro(total)}) u kopjua.{" "}
        {mode === "delivery"
          ? "Hape HOOK në Wolt dhe ngjite te shënimi për restorantin."
          : "Na thirr dhe ta kemi gati kur të vish."}
      </p>
      <div className="hk-finale-actions">
        {mode === "delivery" ? (
          <a className="hk-btn-primary" href={venue.wolt} target="_blank" rel="noopener noreferrer">
            Porosit në Wolt <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <a className="hk-btn-primary" href={venue.phoneHref}>
            Thirr {venue.phoneDisplay}
          </a>
        )}
        {mode === "delivery" ? (
          <a className="hk-btn-ghost" href={venue.phoneHref}>
            Ose thirr {venue.phoneDisplay}
          </a>
        ) : (
          <a className="hk-btn-ghost" href={venue.maps} target="_blank" rel="noopener noreferrer">
            Na gjej në hartë <span aria-hidden="true">↗</span>
          </a>
        )}
        <button type="button" className="hk-btn-link" onClick={onAgain}>
          Mbush një tjetër
        </button>
      </div>
    </div>
  );
}
