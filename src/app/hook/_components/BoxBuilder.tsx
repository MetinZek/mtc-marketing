"use client";

import { useEffect, useLayoutEffect, useReducer, useRef } from "react";
import {
  MAX_SIDES,
  ingredientById,
  ingredients,
  sauceById,
  sauces,
  sideById,
  sides as sideList,
  type LayerKind,
  type SauceId,
  type SideId,
} from "../_data/box";
import { euro, venue } from "../_data/venue";
import { HOOK_POINT, LID_OPEN, SIDE_SLOTS, STACK_ANCHOR } from "../_lib/box-geometry";
import { arc, jolt, land, makeFlyer, reducedMotion, squeeze } from "../_lib/fly";
import { orderText, receipt, type SideItem, type StackItem } from "../_lib/order";
import { BoxBack, BoxFront, applyLid } from "./art/BoxArt";
import { BottleArt } from "./art/BottleArt";
import { HEIGHT, LAYER_BOX, LAYER_SCALE, LayerArt, SauceArt, zigzagPoints } from "./art/food";
import { SideArt } from "./art/SideArt";
import { TubArt } from "./art/TubArt";
import { HookGlyph } from "./Logo";
import { RollingPrice } from "./RollingPrice";

/* ------------------------------------------------------------------ */
/* State                                                                */
/* ------------------------------------------------------------------ */

type Phase = "intro" | "build" | "receipt" | "sending" | "sent";
type Tab = "burger" | "salcat" | "anash";

type State = {
  phase: Phase;
  stack: StackItem[];
  sides: SideItem[];
  /** Which list each addition went to, newest last (for undo). */
  history: ("stack" | "side")[];
  /** Things on their way into the box: drawn in place but hidden until they land. */
  flying: number[];
  toast: { key: number; text: string } | null;
  mode: "pickup" | "delivery";
  tab: Tab;
  /** Set while "Më surprizo" is building, so taps don't interleave with it. */
  auto: boolean;
};

type Action =
  | { type: "open" }
  | { type: "add"; item: StackItem; toast: string; fly: boolean }
  | { type: "addSide"; item: SideItem; toast: string; fly: boolean }
  | { type: "landed"; uid: number }
  | { type: "toast"; text: string }
  | { type: "undo" }
  | { type: "showReceipt" }
  | { type: "back" }
  | { type: "send" }
  | { type: "sent" }
  | { type: "reset" }
  | { type: "mode"; mode: State["mode"] }
  | { type: "tab"; tab: Tab }
  | { type: "auto"; on: boolean };

const initial: State = {
  phase: "intro",
  stack: [],
  sides: [],
  history: [],
  flying: [],
  toast: null,
  mode: "delivery",
  tab: "burger",
  auto: false,
};

let toastKey = 0;
const withToast = (text: string) => ({ key: ++toastKey, text });

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open":
      return {
        ...state,
        phase: "build",
        toast: withToast("Box-i është hapur. Fillo me bukën, ose si të duash."),
      };
    case "add":
      return {
        ...state,
        stack: [...state.stack, action.item],
        history: [...state.history, "stack"],
        flying: action.fly ? [...state.flying, action.item.uid] : state.flying,
        toast: withToast(action.toast),
      };
    case "addSide":
      return {
        ...state,
        sides: [...state.sides, action.item],
        history: [...state.history, "side"],
        flying: action.fly ? [...state.flying, action.item.uid] : state.flying,
        toast: withToast(action.toast),
      };
    case "landed": {
      const flying = state.flying.filter((u) => u !== action.uid);
      const top = state.stack[state.stack.length - 1];
      const sealedNow = top?.kind === "crown" && top.uid === action.uid && state.phase === "build";
      return { ...state, flying, phase: sealedNow ? "receipt" : state.phase };
    }
    case "toast":
      return { ...state, toast: withToast(action.text) };
    case "undo": {
      const last = state.history[state.history.length - 1];
      if (!last) return state;
      const history = state.history.slice(0, -1);
      if (last === "side") {
        const gone = state.sides[state.sides.length - 1];
        return {
          ...state,
          history,
          sides: state.sides.slice(0, -1),
          flying: state.flying.filter((u) => u !== gone?.uid),
          toast: withToast(gone ? `${sideById[gone.id].name}, hequr.` : "Hequr."),
        };
      }
      const gone = state.stack[state.stack.length - 1];
      return {
        ...state,
        history,
        stack: state.stack.slice(0, -1),
        flying: state.flying.filter((u) => u !== gone?.uid),
        phase: state.phase === "receipt" ? "build" : state.phase,
        toast: withToast(gone ? `${itemName(gone)}, hequr.` : "Hequr."),
      };
    }
    case "showReceipt":
      return { ...state, phase: "receipt" };
    case "back": {
      const top = state.stack[state.stack.length - 1];
      if (top?.kind === "crown") {
        return {
          ...state,
          phase: "build",
          stack: state.stack.slice(0, -1),
          history: state.history.slice(0, -1),
          toast: withToast("Kapaku poshtë. Vazhdo ndërtimin."),
        };
      }
      return { ...state, phase: "build" };
    }
    case "send":
      return { ...state, phase: "sending", toast: null };
    case "sent":
      return { ...state, phase: "sent" };
    case "reset":
      return {
        ...initial,
        phase: "build",
        mode: state.mode,
        tab: state.tab,
        toast: withToast("Box i ri. Çfarë po ndërtojmë tani?"),
      };
    case "mode":
      return { ...state, mode: action.mode };
    case "tab":
      return { ...state, tab: action.tab };
    case "auto":
      return { ...state, auto: action.on };
  }
}

function itemName(item: StackItem) {
  if (item.kind === "crown") return "Kapaku";
  if (item.kind === "sauce") return sauceById[item.sauce].name;
  return ingredientById[item.kind].name;
}

/** Stack height (drawing units, see food.tsx) under item i. */
function baseOf(stack: StackItem[], i: number) {
  let h = 0;
  for (let j = 0; j < i; j++) h += HEIGHT[stack[j]!.kind];
  return h;
}

/** Everything under the bun lid stays below this (drawing units), so the burger never towers into the bottles. */
const MAX_STACK = 300;

/** Where each layer sprite sits in the stack, in stage ems; the squash on landing pivots on the layer's base. */
const LAYER_RECT = {
  left: LAYER_BOX.x * LAYER_SCALE,
  top: LAYER_BOX.y * LAYER_SCALE,
  width: LAYER_BOX.w * LAYER_SCALE,
  height: LAYER_BOX.h * LAYER_SCALE,
  origin: `50% ${Math.round((-LAYER_BOX.y / LAYER_BOX.h) * 1000) / 10}%`,
};

/** Design pixels to stage ems, rounded so the browser keeps the value exactly as written (no hydration drift). */
const em = (px: number) => `${Math.round((px / 16) * 1000) / 1000}em`;

const SIDE_SIZE: Record<SideId, { w: number; h: number; baseX: number; baseY: number }> = {
  fries: { w: 118, h: 157, baseX: 78 / 150, baseY: 192 / 200 },
  rings: { w: 118, h: 157, baseX: 78 / 150, baseY: 192 / 200 },
  parmesan: { w: 150, h: 136, baseX: 86 / 172, baseY: 146 / 156 },
};

const TUBS: (LayerKind | "surprise")[] = ["bun", "fish", "cheese", "lettuce", "tomato", "pickles", "onion", "surprise"];

function priceTag(cents: number) {
  return cents === 0 ? "falas" : `+${euro(cents)}`;
}

/* ------------------------------------------------------------------ */
/* The builder                                                          */
/* ------------------------------------------------------------------ */

export function BoxBuilder() {
  const [state, dispatch] = useReducer(reducer, initial);
  const sceneRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const uid = useRef(0);
  /** Where each flying thing took off from. */
  const sources = useRef(new Map<number, Element>());
  const started = useRef(new Set<number>());
  const timers = useRef<number[]>([]);

  const { phase, stack, sides, flying } = state;
  const sealed = stack[stack.length - 1]?.kind === "crown";
  const height = baseOf(stack, stack.length);
  const { total } = receipt(stack, sides);
  const sauceCount = stack.filter((s) => s.kind === "sauce").length;

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  /* ---- Flights: start one for every newly added thing ---------------- */
  useLayoutEffect(() => {
    const layer = flyRef.current;
    const scene = sceneRef.current;
    if (!layer || !scene) return;
    for (const id of flying) {
      if (started.current.has(id)) continue;
      started.current.add(id);
      const target = scene.querySelector<HTMLElement>(`[data-uid="${id}"]`);
      const source = sources.current.get(id);
      sources.current.delete(id);
      const done = () => {
        target?.removeAttribute("data-flying");
        queueMicrotask(() => dispatch({ type: "landed", uid: id }));
      };
      if (!target || !source || !source.isConnected) {
        done();
        continue;
      }
      const art = target.querySelector("svg");
      const sourceArt = source.querySelector("svg") ?? source;
      const to = target.getBoundingClientRect();
      let from = sourceArt.getBoundingClientRect();
      // Source not on screen (e.g. the desktop tubs on a phone): drop it in from above.
      if (from.width === 0) from = new DOMRect(to.left + to.width * 0.2, to.top - 320, to.width * 0.6, to.height * 0.6);

      if (target.dataset.kind === "sauce") {
        // The bottle does the travelling; the sauce draws itself under the nozzle.
        const bottleArt = source.querySelector("svg");
        if (!bottleArt) {
          done();
          continue;
        }
        const flyer = makeFlyer(layer, bottleArt, from);
        (bottleArt as SVGElement).style.visibility = "hidden";
        const seed = Number(target.dataset.seed ?? 0);
        const pts = zigzagPoints(seed);
        const scale = to.width / LAYER_BOX.w;
        const path = pts.map(([x, y]) => ({
          x: to.left + (x - LAYER_BOX.x) * scale,
          y: to.top + (y - LAYER_BOX.y) * scale,
        }));
        void squeeze(flyer, from, path, () => {
          target.removeAttribute("data-flying");
          target.setAttribute("data-drawing", "");
        }).then(() => {
          flyer.remove();
          (bottleArt as SVGElement).style.visibility = "";
          target.removeAttribute("data-drawing");
          dispatch({ type: "landed", uid: id });
        });
        continue;
      }

      if (!art) {
        done();
        continue;
      }
      const flyer = makeFlyer(layer, art, to);
      void arc(flyer, from, to, {
        duration: target.dataset.kind === "side" ? 560 : 620,
      }).then(() => {
        flyer.remove();
        target.removeAttribute("data-flying");
        land(target, target.dataset.kind === "crown" ? 1.2 : 1);
        if (boxRef.current) jolt(boxRef.current);
        dispatch({ type: "landed", uid: id });
      });
    }
  }, [flying]);

  /* ---- Adding things ------------------------------------------------ */
  const nextUid = () => ++uid.current;
  const animated = () => !reducedMotion();

  function addLayer(kind: LayerKind, source: Element | null) {
    if (phase !== "build") return;
    if (sealed) {
      dispatch({
        type: "toast",
        text: "Burgeri është mbyllur. Shtyp “Kthehu te box-i” te fatura.",
      });
      return;
    }
    if (kind === "bun" && stack.length > 0) {
      seal(source);
      return;
    }
    if (height + HEIGHT[kind] > MAX_STACK) {
      dispatch({
        type: "toast",
        text: "Mjaft! Ky burger s'ka më vend. Mbylle me bukë.",
      });
      return;
    }
    const id = nextUid();
    const count = stack.filter((s) => s.kind === kind).length;
    const lines = ingredientById[kind].toasts;
    const fly = animated() && !!source;
    if (fly && source) sources.current.set(id, source);
    dispatch({
      type: "add",
      item: { uid: id, kind },
      toast: lines[Math.min(count, lines.length - 1)]!,
      fly,
    });
  }

  function addSauce(sauce: SauceId, source: Element | null) {
    if (phase !== "build") return;
    if (sealed) {
      dispatch({
        type: "toast",
        text: "Salca shkon brenda burgerit. Kthehu te ndërtimi.",
      });
      return;
    }
    if (stack.length === 0) {
      dispatch({
        type: "toast",
        text: "Salca do diçka poshtë. Fillo me bukën ose peshkun.",
      });
      return;
    }
    if (height + HEIGHT.sauce > MAX_STACK) {
      dispatch({ type: "toast", text: "S'ka më vend as për salcë." });
      return;
    }
    const id = nextUid();
    const fly = animated() && !!source;
    if (fly && source) sources.current.set(id, source);
    const extra = sauceCount > 0 ? " (+€0.50)" : "";
    dispatch({
      type: "add",
      item: { uid: id, kind: "sauce", sauce, seed: id * 7 },
      toast: sauceById[sauce].toast + extra,
      fly,
    });
  }

  function addSide(side: SideId, source: Element | null) {
    if (phase !== "build") return;
    if (sides.length >= MAX_SIDES) {
      dispatch({ type: "toast", text: "Anash s'ka më vend. Tre mjaftojnë!" });
      return;
    }
    const id = nextUid();
    const fly = animated() && !!source;
    if (fly && source) sources.current.set(id, source);
    dispatch({
      type: "addSide",
      item: { uid: id, id: side },
      toast: sideById[side].toast,
      fly,
    });
  }

  function seal(source: Element | null) {
    if (phase !== "build" || sealed) return;
    if (stack.length === 0 && sides.length === 0) {
      dispatch({
        type: "toast",
        text: "Box-i është bosh. Shto diçka së pari.",
      });
      return;
    }
    if (stack.length === 0) {
      dispatch({ type: "showReceipt" });
      return;
    }
    const id = nextUid();
    const fly = animated();
    const from = source ?? sceneRef.current?.querySelector('[data-pick="bun"]') ?? null;
    if (fly && from) sources.current.set(id, from);
    dispatch({
      type: "add",
      item: { uid: id, kind: "crown" },
      toast: "Kapaku sipër. Duket mirë!",
      fly: fly && !!from,
    });
    if (!fly || !from) dispatch({ type: "showReceipt" });
  }

  /* ---- Opening the box ---------------------------------------------- */
  function openBox() {
    if (phase !== "intro") return;
    const box = boxRef.current;
    if (!box || reducedMotion()) {
      dispatch({ type: "open" });
      return;
    }
    const start = performance.now();
    const dur = 900;
    const ease = (t: number) => {
      const c1 = 1.5;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      applyLid(box, LID_OPEN * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else dispatch({ type: "open" });
    };
    requestAnimationFrame(step);
    box.animate([{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], {
      duration: 500,
      easing: "ease-out",
    });
  }

  /* ---- Surprise ----------------------------------------------------- */
  // The plan runs over a few seconds, so each step calls the latest adders.
  const adders = useRef({ addLayer, addSauce, addSide });
  useEffect(() => {
    adders.current = { addLayer, addSauce, addSide };
  });

  function surprise() {
    if (phase !== "build" || state.auto || sealed) return;
    const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
    const toppings = (["cheese", "lettuce", "tomato", "pickles", "onion"] as LayerKind[])
      .map((k) => ({ k, r: Math.random() }))
      .sort((a, b) => a.r - b.r)
      .map((x) => x.k)
      .slice(0, 2 + Math.floor(Math.random() * 3));
    const find = (sel: string) => sceneRef.current?.querySelector(`[data-pick="${sel}"]`) ?? null;
    const steps: (() => void)[] = [];
    const layer = (k: LayerKind) => steps.push(() => adders.current.addLayer(k, find(k)));
    const sauce = (s: SauceId) => steps.push(() => adders.current.addSauce(s, find(`sauce-${s}`)));
    if (stack.length === 0) layer("bun");
    layer("fish");
    if (Math.random() < 0.3) layer("fish");
    layer(toppings[0]!);
    sauce(pick(sauces).id);
    toppings.slice(1).forEach(layer);
    if (Math.random() < 0.6) sauce(pick(sauces).id);
    if (sides.length < MAX_SIDES) {
      const side = pick(sideList).id;
      steps.push(() => adders.current.addSide(side, find(`side-${side}`)));
    }
    dispatch({ type: "auto", on: true });
    dispatch({ type: "toast", text: "Le ta ndërtojmë ne. Ti shiko." });
    let t = 350;
    for (const step of steps) {
      timers.current.push(window.setTimeout(step, t));
      t += 780;
    }
    timers.current.push(window.setTimeout(() => dispatch({ type: "auto", on: false }), t));
  }

  /* ---- Sending ------------------------------------------------------ */
  function send() {
    if (phase !== "receipt") return;
    const text = orderText(stack, sides);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    dispatch({ type: "send" });
    const box = boxRef.current;
    const hook = hookRef.current;
    if (!box || !hook || reducedMotion()) {
      dispatch({ type: "sent" });
      return;
    }
    const down = hook.animate(
      [
        { transform: "translateY(-120vh)" },
        { transform: "translateY(10px)", offset: 0.8 },
        { transform: "translateY(0)" },
      ],
      {
        duration: 700,
        delay: 250,
        easing: "cubic-bezier(.3,.8,.4,1)",
        fill: "forwards",
      },
    );
    void down.finished.then(() => {
      const up = box.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(14px) rotate(0deg)", offset: 0.12 },
          { transform: "translateY(-40px) rotate(-2deg)", offset: 0.35 },
          { transform: "translateY(-140vh) rotate(3deg)" },
        ],
        {
          duration: 1200,
          easing: "cubic-bezier(.55,0,.75,.4)",
          fill: "forwards",
        },
      );
      void up.finished.then(() => dispatch({ type: "sent" }));
    });
  }

  function again() {
    const box = boxRef.current;
    const hook = hookRef.current;
    box?.getAnimations().forEach((a) => a.cancel());
    hook?.getAnimations().forEach((a) => a.cancel());
    started.current.clear();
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
  const hint =
    phase === "intro"
      ? ""
      : phase === "sending" || phase === "sent"
        ? "Porosia u kopjua. Ngjite te shënimi në Wolt."
        : sealed || phase === "receipt"
          ? "Gati! Shiko faturën."
          : stack.length === 0
            ? "Kliko një përbërës. Fillo me bukën."
            : sauceCount === 0
              ? "Shtrydh një salcë nga shishet."
              : "Vazhdo shtresat, ose shto diçka anash.";

  const sideSlots = SIDE_SLOTS[Math.max(0, Math.min(sides.length, MAX_SIDES) - 1)] ?? [];
  const sideOrder = sides.map((s, i) => ({ s, slot: sideSlots[i]! })).sort((a, b) => a.slot[1] - b.slot[1]);
  const lidTheta = phase === "intro" ? 0 : LID_OPEN;
  const busy = state.auto;

  return (
    <div className="hk-scene" ref={sceneRef} data-phase={phase} data-tab={state.tab}>
      <div className="hk-stage-area">
        <div className="hk-stage">
          {/* Ingredient tubs */}
          <div className="hk-col hk-col-left">
            <p className="hk-sticker hk-sticker-left">Bëje si të do.</p>
            <ul className="hk-tubs">
              {TUBS.map((k, i) => {
                const ing = k === "surprise" ? null : ingredientById[k];
                return (
                  <li key={k} style={{ ["--i" as string]: i }}>
                    <button
                      type="button"
                      className="hk-pick hk-tub"
                      data-pick={k}
                      disabled={busy}
                      onClick={(e) => (k === "surprise" ? surprise() : addLayer(k, e.currentTarget))}
                      aria-label={
                        ing
                          ? `Shto ${ing.name}, ${priceTag(ing.price)}`
                          : "Më surprizo: ndërto një burger të rastësishëm"
                      }
                    >
                      <TubArt kind={k} className="hk-tub-art" />
                      <span className="hk-tag">
                        {ing ? (
                          <>
                            {ing.name} <b>{priceTag(ing.price)}</b>
                          </>
                        ) : (
                          <>Më surprizo</>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Bottles */}
          <ul className="hk-bottles">
            {sauces.map((s, i) => (
              <li key={s.id} style={{ ["--i" as string]: i }}>
                <button
                  type="button"
                  className="hk-pick hk-bottle"
                  data-pick={`sauce-${s.id}`}
                  disabled={busy}
                  onClick={(e) => addSauce(s.id, e.currentTarget)}
                  aria-label={`Shtrydh ${s.name}${sauceCount > 0 ? ", +€0.50" : ", e para falas"}`}
                >
                  <BottleArt sauce={s.id} className="hk-bottle-art" />
                  <span className="hk-tag hk-tag-sm">{s.name}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* Sides */}
          <div className="hk-col hk-col-right">
            <p className="hk-sticker hk-sticker-right">Më mirë bashkë.</p>
            <ul className="hk-cups">
              {sideList.map((s, i) => (
                <li key={s.id} style={{ ["--i" as string]: i }}>
                  <button
                    type="button"
                    className={`hk-pick hk-cup hk-cup-${s.id}`}
                    data-pick={`side-${s.id}`}
                    disabled={busy}
                    onClick={(e) => addSide(s.id, e.currentTarget)}
                    aria-label={`Shto anash ${s.name}, ${euro(s.price)}`}
                  >
                    <SideArt side={s.id} className="hk-cup-art" />
                    <span className="hk-tag">
                      {s.name} <b>+{euro(s.price)}</b>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Intro copy (wide screens: beside the closed box) */}
          {phase === "intro" && <IntroCopy className="hk-intro hk-intro--wide" onOpen={openBox} />}

          {/* The box */}
          <div className="hk-box-slot">
            <div className="hk-box" ref={boxRef}>
              <BoxBack theta={lidTheta} showNote={sides.length === 0} />
              <div className="hk-stack" style={{ left: em(STACK_ANCHOR[0]), top: em(STACK_ANCHOR[1]) }}>
                {stack.length > 0 && <span className="hk-stack-shadow" aria-hidden="true" />}
                {stack.map((item, i) => {
                  const base = baseOf(stack, i) * LAYER_SCALE;
                  const style = {
                    left: em(LAYER_RECT.left),
                    top: em(LAYER_RECT.top - base),
                    width: em(LAYER_RECT.width),
                    height: em(LAYER_RECT.height),
                    transformOrigin: LAYER_RECT.origin,
                    zIndex: i + 1,
                  };
                  const isFlying = flying.includes(item.uid) || undefined;
                  if (item.kind === "sauce") {
                    return (
                      <div
                        key={item.uid}
                        className="hk-layer"
                        style={style}
                        data-uid={item.uid}
                        data-kind="sauce"
                        data-seed={item.seed}
                        data-flying={isFlying && ""}
                      >
                        <SauceArt sauce={item.sauce} seed={item.seed} />
                      </div>
                    );
                  }
                  return (
                    <div
                      key={item.uid}
                      className="hk-layer"
                      style={style}
                      data-uid={item.uid}
                      data-kind={item.kind}
                      data-flying={isFlying && ""}
                    >
                      <LayerArt kind={item.kind} />
                    </div>
                  );
                })}
              </div>
              {sideOrder.map(({ s, slot }) => {
                const size = SIDE_SIZE[s.id];
                return (
                  <div
                    key={s.uid}
                    className="hk-side"
                    data-uid={s.uid}
                    data-kind="side"
                    data-flying={flying.includes(s.uid) ? "" : undefined}
                    style={{
                      left: em(slot[0] - size.w * size.baseX),
                      top: em(slot[1] - size.h * size.baseY),
                      width: em(size.w),
                      height: em(size.h),
                    }}
                  >
                    <SideArt side={s.id} />
                  </div>
                );
              })}
              <BoxFront theta={lidTheta} />
              <div
                className="hk-hookline"
                ref={hookRef}
                style={{ left: em(HOOK_POINT[0]), top: em(HOOK_POINT[1]) }}
                aria-hidden="true"
              >
                <span className="hk-hookline-rope" />
                <HookGlyph className="hk-hookline-hook" color="#142b49" strokeWidth={5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones: intro copy under the closed box */}
      {phase === "intro" && <IntroCopy className="hk-intro hk-intro--narrow" onOpen={openBox} />}

      {/* Phones: tabs and a strip instead of the side columns */}
      <div className="hk-strip">
        <div className="hk-strip-tabs" role="tablist" aria-label="Çfarë po shton">
          {(
            [
              ["burger", "Burgeri"],
              ["salcat", "Salcat"],
              ["anash", "Anash"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={state.tab === id}
              className="hk-strip-tab"
              onClick={() => dispatch({ type: "tab", tab: id })}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="hk-strip-list" role="tabpanel">
          {state.tab === "burger" &&
            ingredients.map((ing) => (
              <button
                key={ing.id}
                type="button"
                className="hk-strip-item"
                disabled={busy || phase !== "build"}
                onClick={(e) => addLayer(ing.id, e.currentTarget)}
                aria-label={`Shto ${ing.name}, ${priceTag(ing.price)}`}
              >
                <TubArt kind={ing.id} className="hk-strip-art" />
                <span>{ing.name}</span>
                <b>{priceTag(ing.price)}</b>
              </button>
            ))}
          {state.tab === "salcat" &&
            sauces.map((s) => (
              <button
                key={s.id}
                type="button"
                className="hk-strip-item hk-strip-bottle"
                disabled={busy || phase !== "build"}
                onClick={(e) => addSauce(s.id, e.currentTarget)}
                aria-label={`Shtrydh ${s.name}`}
              >
                <BottleArt sauce={s.id} className="hk-strip-art" shadow={false} />
                <span>{s.name}</span>
                <b>{sauceCount > 0 ? "+€0.50" : "falas"}</b>
              </button>
            ))}
          {state.tab === "anash" &&
            sideList.map((s) => (
              <button
                key={s.id}
                type="button"
                className="hk-strip-item"
                disabled={busy || phase !== "build"}
                onClick={(e) => addSide(s.id, e.currentTarget)}
                aria-label={`Shto anash ${s.name}, ${euro(s.price)}`}
              >
                <SideArt side={s.id} className="hk-strip-art" />
                <span>{s.name}</span>
                <b>+{euro(s.price)}</b>
              </button>
            ))}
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
            onClick={() => dispatch({ type: "undo" })}
            disabled={
              state.history.length === 0 || busy || phase === "intro" || phase === "sending" || phase === "sent"
            }
          >
            <span aria-hidden="true">↶</span> Kthe
          </button>
          <button
            type="button"
            className="hk-dice"
            onClick={surprise}
            disabled={busy || phase !== "build"}
            aria-label="Më surprizo"
          >
            <span aria-hidden="true">⚄</span>
            <span className="hk-dice-label">Më surprizo</span>
          </button>
          <button
            type="button"
            className="hk-seal"
            onClick={() => seal(null)}
            disabled={phase !== "build" || busy || (stack.length === 0 && sides.length === 0)}
          >
            <span>Mbylle</span>
            <RollingPrice cents={total} className="hk-seal-price" />
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      {/* Receipt */}
      <Receipt
        open={phase === "receipt"}
        stack={stack}
        sides={sides}
        mode={state.mode}
        onMode={(mode) => dispatch({ type: "mode", mode })}
        onSend={send}
        onBack={() => dispatch({ type: "back" })}
      />

      {/* Sent */}
      {phase === "sent" && <Finale total={total} mode={state.mode} onAgain={again} />}

      <div className="hk-fly" ref={flyRef} aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Intro, receipt and the end                                           */
/* ------------------------------------------------------------------ */

function IntroCopy({ className, onOpen }: { className: string; onOpen: () => void }) {
  return (
    <div className={className}>
      <p className="hk-intro-kicker">HOOK Box · ndërtoje vetë</p>
      <p className="hk-intro-title">
        Ti e mbush.
        <br />
        Ne e skuqim.
      </p>
      <p className="hk-intro-text">Burger me peshk, salcat që do dhe diçka anash. Gjithçka në një box.</p>
      <button type="button" className="hk-btn-open" onClick={onOpen}>
        Hape box-in <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}

function Receipt({
  open,
  stack,
  sides,
  mode,
  onMode,
  onSend,
  onBack,
}: {
  open: boolean;
  stack: StackItem[];
  sides: SideItem[];
  mode: "pickup" | "delivery";
  onMode: (m: "pickup" | "delivery") => void;
  onSend: () => void;
  onBack: () => void;
}) {
  const r = receipt(stack, sides);
  const sendRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) sendRef.current?.focus({ preventScroll: true });
  }, [open]);
  return (
    <aside className="hk-receipt" data-open={open || undefined} aria-hidden={!open} aria-label="Fatura">
      <div className="hk-receipt-paper">
        <p className="hk-receipt-brand">HOOK</p>
        <p className="hk-receipt-sub">Fish &amp; Chips · Prishtinë</p>
        <p className="hk-receipt-sub">Një box shumë i mirë</p>
        <hr />
        {r.burger.length > 0 && (
          <>
            <p className="hk-receipt-head">Burgeri</p>
            <ul>
              {r.burger.map((l) => (
                <li key={l.key}>
                  <span>{l.label}</span>
                  <span>{l.note ?? euro(l.cents)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {r.sides.length > 0 && (
          <>
            <p className="hk-receipt-head">Anash</p>
            <ul>
              {r.sides.map((l) => (
                <li key={l.key}>
                  <span>{l.label}</span>
                  <span>{euro(l.cents)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <hr />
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
              tabIndex={open ? 0 : -1}
            />
            Me dërgesë
          </label>
          <label>
            <input
              type="radio"
              name="hk-mode"
              checked={mode === "pickup"}
              onChange={() => onMode("pickup")}
              tabIndex={open ? 0 : -1}
            />
            E marr vetë
          </label>
        </fieldset>
        <button type="button" className="hk-receipt-send" onClick={onSend} ref={sendRef} tabIndex={open ? 0 : -1}>
          Porosit <span aria-hidden="true">↗</span>
        </button>
        <button type="button" className="hk-receipt-back" onClick={onBack} tabIndex={open ? 0 : -1}>
          ← Kthehu te box-i
        </button>
      </div>
    </aside>
  );
}

function Finale({ total, mode, onAgain }: { total: number; mode: "pickup" | "delivery"; onAgain: () => void }) {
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
          Ndërto një tjetër
        </button>
      </div>
    </div>
  );
}
