"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  isLayer,
  isSauce,
  isTray,
  offers,
  pickById,
  picks,
  shelves,
  SAUCES,
  type Filling,
  type Offer,
  type Pick,
  type PickId,
  type PieceKind,
  type SauceId,
  type Shelf,
} from "../_data/menu";
import { euro, venue } from "../_data/venue";
import { BED, DROP_ZONE, BACK_CATCH, LID_OPEN, VIEW, inside, project, scaleAt, unproject } from "../_lib/box-geometry";
import { createFx, type Fx, type HotSpot } from "../_lib/fx3d";
import { arc, hopOut, jolt, land, makeFlyer, popIn, pour, reducedMotion, slideHome } from "../_lib/fly";
import { burgerLine, orderText, receipt } from "../_lib/order";
import {
  CAPACITY,
  layoutItems,
  placeSide,
  openBurger,
  placeNew,
  roomOf,
  roomUsed,
  sprite,
  type Item,
  type ItemKind,
  type Layer,
} from "../_lib/packing";
import { BOX_PHOTO_URLS, BoxBack, BoxFront, applyLid } from "./art/BoxArt";
import { BunArt, FriesCupArt, LayerArt, PHOTO_URLS, PIECE_COUNT, PieceArt, SauceArt } from "./art/food";
import { Logo } from "./Logo";
import { RollingPrice } from "./RollingPrice";

/**
 * The game. A fish hook hangs on HOOK's navy over "Hidhe grepin" and the
 * logo; tap it and the words fade, the hook glides down, comes back up with
 * a white card hanging on it and lets go: on the card, HOOK's open
 * kraft box with the menu beside it (under it on phones). The menu shows
 * one tab at a time:
 * HOOK's plates, fish and shrimp, sides, sauces and a Fish Burger to make
 * your way. Tap a card (or drag it onto the box) and it flies in and lands
 * loose on the newspaper the way HOOK packs it: fries at the back, the fish
 * in front, a lemon wedge and a dip cup in the corner; shrimp, nuggets and
 * rings fly in one piece at a time. A loaded fries tray stands beside the
 * box, not in it. The cart in the header opens the order: every line with
 * − and +. "Mbylle box-in" shuts the lid and slides the receipt in;
 * "Porosit" copies the order and the hook comes down and takes the box away.
 */

/* ------------------------------------------------------------------ */
/* State                                                                */
/* ------------------------------------------------------------------ */

type Phase = "intro" | "opening" | "build" | "closing" | "receipt" | "reopening" | "sending" | "sent";
type Mode = "pickup" | "delivery";

type State = {
  phase: Phase;
  /** What's in the box, in the order it went in. */
  items: Item[];
  /** Boxes already packed and shut for this order (the one being filled isn't here). */
  boxes: Item[][];
  /** What the box held before each change, newest last, for "Kthe". */
  history: Item[][];
  /** Things still in the air: drawn in place, hidden until they land. */
  flying: string[];
  toast: { key: number; text: string } | null;
  mode: Mode;
  /** The menu tab that's showing. */
  tab: Shelf;
  /** How this box gets packed (mirrored or not, nudged): a new one each box. */
  plan: number;
};

const initial: State = {
  phase: "intro",
  items: [],
  boxes: [],
  history: [],
  flying: [],
  toast: null,
  mode: "delivery",
  tab: "oferta",
  plan: 0,
};

/** Where the hook's bend sits on hook-rope.svg, in hook widths down from the top of the rope. */
const BEND = 17.632;

/** A fresh random number for a box's layout or a portion's look (only ever called from handlers). */
const fresh = () => Math.floor(Math.random() * 1e6);

/** A new seed for a portion, and where that portion (laid out by it) goes. */
function withSeed(items: Item[], kind: ItemKind, target: { x: number; z: number } | undefined, plan: number) {
  const seed = fresh();
  return { seed, ...placeNew(items, kind, seed, target, plan) };
}

/** How much a box takes: CAPACITY overall (one plate's worth, give or take), and these. */
const MAX_BURGERS = 2;
/** A line of the order list that stands for one burger: no "+" for it. */
const isBurgerLine = (key: string) => /^b\d+$/.test(key);

/** What's in a packed box, in a few words: "2× Fillet peshku, 1× Patate". */
const boxSummary = (items: Item[]) =>
  receipt(items)
    .groups.flatMap((g) => g.lines.map((l) => `${l.qty}× ${l.label}`))
    .join(", ");

/** What one of HOOK's plates holds, in words. */
const packText = (o: Offer) =>
  o.pack.map((part) => (typeof part === "object" ? "Fish Burger" : pickById[part].name)).join(" · ");
const MAX_FILLINGS = 6;
const MAX_SAUCE_ON_BURGER = 2;
const MAX_DIPS = 4;

/** Does `kind` still fit in the box? */
const fits = (items: Item[], kind: ItemKind) => roomUsed(items) + roomOf(kind) <= CAPACITY;

let toastKey = 0;
const withToast = (text: string) => ({ key: ++toastKey, text });

/** Ids of the drawings that make up the box's content (a burger is its layers). */
const keyOf = (it: Item) => `i${it.uid}`;
const layerKey = (l: Layer) => `l${l.uid}`;

/** Where steam comes off a thing, in world units: the top of its picture, about as wide. */
function spotOf(it: Item): HotSpot {
  const r = sprite(it).rect;
  const id = keyOf(it);
  const cx = r.left + r.width / 2;
  const top = r.top + r.height * 0.3;
  if (it.side !== undefined) {
    const y = 60;
    const p = unproject(cx, top, y);
    return { id, x: p.x, y, z: p.z, r: (r.width / scaleAt(p.z, y)) * 0.28 };
  }
  const y0 = BED + it.lift;
  const base = project(it.x, y0, it.z)[1];
  const perUnit = base - project(it.x, y0 + 1, it.z)[1];
  const y = y0 + Math.max(0, (base - top) / perUnit);
  return { id, x: it.x, y, z: it.z, r: (r.width / scaleAt(it.z, y0)) * 0.28 };
}

/** How many of a thing from the menu are in the box (dip cups by their sauce). */
function countOf(items: Item[], id: PickId) {
  return items.filter((it) => (it.kind === "dip" ? it.sauce === id : it.kind === id)).length;
}
const keysOf = (items: Item[]) =>
  items.flatMap((it) => (it.kind === "burger" ? (it.layers ?? []).map(layerKey) : [keyOf(it)]));

const addLayer = (items: Item[], uid: number, layer: Layer) =>
  items.map((it) => (it.uid === uid ? { ...it, layers: [...(it.layers ?? []), layer] } : it));

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

/** Box art units (design pixels) to ems, rounded so the browser keeps the value exactly as written. */
const em = (px: number) => `${Math.round((px / 16) * 1000) / 1000}em`;

const easeOutBack = (t: number) => 1 + 2.5 * Math.pow(t - 1, 3) + 1.5 * Math.pow(t - 1, 2);
const easeIn = (t: number) => t * t * t;

/** A flight into the box, asked for by a tap or a drop and started once the box shows its target. */
type Flight = {
  key: string;
  /** Where it takes off, on screen. */
  from: DOMRect;
  /** Sauce on a burger: the cup that flies over and tips it out. */
  pour?: Element;
  /** Let go over the box: a shorter hop. */
  dropped?: boolean;
  /** Wait this long before taking off (the bun goes in before what's on it). */
  delay?: number;
};

type PutOptions = {
  from?: DOMRect;
  /** The cup on the counter, for a sauce going onto a burger. */
  pour?: Element;
  /** Where it was dropped, in box art coordinates. */
  drop?: { x: number; y: number };
  /** Sauce into a dip cup even if a burger is open (the plates' dips). */
  asDip?: boolean;
};

type Drag = {
  id: PickId;
  source: HTMLElement;
  art: HTMLElement | SVGSVGElement;
  pointerId: number;
  x0: number;
  y0: number;
  ghost: HTMLElement | null;
  over: boolean;
};

/** The visible copy of a thing's drawing in the menu, if its tab is showing. */
function visibleArt(root: ParentNode | null, id: PickId) {
  if (!root) return null;
  for (const el of root.querySelectorAll<SVGSVGElement>(`[data-pick="${id}"] [data-art]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && el.style.visibility !== "hidden") return el;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The game                                                             */
/* ------------------------------------------------------------------ */

export function BoxBuilder() {
  // the food photos, fetched once the page is up so nothing pops in mid-flight
  useEffect(() => {
    for (const href of [...BOX_PHOTO_URLS, ...PHOTO_URLS]) new Image().src = href;
  }, []);
  const [state, setState] = useState(initial);
  /** The latest state, for handlers that run between renders (a plate packing itself). */
  const live = useRef(initial);
  const { phase, items } = state;
  const sceneRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLButtonElement>(null);
  const pullRef = useRef<HTMLImageElement>(null);
  /** The order, over the menu, is open. */
  const [cartOpen, setCartOpen] = useState(false);
  /** The card is up: the logo comes down into the header. */
  const [revealed, setRevealed] = useState(false);
  const sealRef = useRef<HTMLButtonElement>(null);
  const uid = useRef(0);
  const queue = useRef<Flight[]>([]);
  /** Things "Kthe" or the lid put back, to pop in once they are drawn. */
  const pops = useRef<string[]>([]);
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);
  const lidBusy = useRef(false);
  const packing = useRef(false);
  const fxCanvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<Fx | null>(null);

  const commit = (next: State) => {
    live.current = next;
    setState(next);
  };
  const say = (text: string) => commit({ ...live.current, toast: withToast(text) });

  const all = layoutItems(items);
  const sprites = all.filter((sp) => sp.item.side === undefined);
  const sides = all.filter((sp) => sp.item.side !== undefined);
  const { total } = receipt(items);
  const inFlight = state.flying.length > 0;
  const building = phase === "build";

  /** A portion (or a dip cup, or a fries tray beside the box): tap it to take it out. */
  function pieceButton(it: Item, style: CSSProperties) {
    const key = keyOf(it);
    const kind = it.kind as PieceKind | "dip";
    const name = kind === "dip" ? `gotën me ${pickById[it.sauce!].name}` : pickById[kind].name;
    const side = it.side !== undefined;
    return (
      <button
        key={it.uid}
        type="button"
        className={side ? "hk-item hk-item--side" : "hk-item"}
        disabled={!building}
        onClick={() => takeOut(it.uid)}
        aria-label={side ? `Hiq ${name}` : `Hiq ${name} nga box-i`}
        style={style}
      >
        <PieceArt
          kind={kind}
          seed={it.seed}
          sauce={it.sauce}
          data-key={key}
          data-flying={state.flying.includes(key) ? "" : undefined}
        />
      </button>
    );
  }

  /* ---- Screen and box coordinates ----------------------------------- */
  function toArt(x: number, y: number) {
    const r = slotRef.current!.getBoundingClientRect();
    const k = r.width / VIEW.w;
    return { x: (x - r.left) / k, y: (y - r.top) / k };
  }

  function overBox(x: number, y: number) {
    if (!slotRef.current) return false;
    const p = toArt(x, y);
    return inside(DROP_ZONE, p.x, p.y);
  }

  /* ---- Flights ------------------------------------------------------- */
  /** It's in: shown at once, not on the next render, so nothing blinks between the flyer and the real thing. */
  function arrived(key: string, target?: Element | null) {
    target?.removeAttribute("data-flying");
    const s = live.current;
    if (s.flying.includes(key)) commit({ ...s, flying: s.flying.filter((k) => k !== key) });
  }

  function launch(f: Flight) {
    const run = () => {
      const layer = flyRef.current;
      const target = sceneRef.current?.querySelector<SVGSVGElement>(`[data-key="${f.key}"]`);
      if (!layer || !target) {
        arrived(f.key, target);
        return;
      }

      if (f.pour) {
        // The cup does the travelling; the sauce runs out over the burger.
        const to = target.getBoundingClientRect();
        const flyer = makeFlyer(layer, f.pour, f.from);
        const at = { x: to.left + to.width / 2, y: to.top + to.height * 0.6 };
        void pour(flyer, f.from, at, () => {
          arrived(f.key, target);
          target
            .querySelector(".hk-sauce-mask")
            ?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 650, easing: "ease-out" });
        }).then(() => flyer.remove());
        return;
      }

      flyIn(f, target, f.from);
    };
    if (f.delay) window.setTimeout(run, f.delay);
    else run();
  }

  /**
   * From `from` into its place in the box. A portion goes in piece by piece:
   * each flyer carries one, and they stay put until the last is in.
   */
  function flyIn(f: Flight, target: SVGSVGElement, from: DOMRect) {
    const layer = flyRef.current;
    if (!layer || !target.isConnected) {
      arrived(f.key, target);
      return;
    }
    const to = target.getBoundingClientRect();
    const pieces = target.querySelectorAll("[data-piece]");
    if (pieces.length > 1) {
      const gap = f.dropped ? 80 : 120;
      const flyers = Array.from(pieces, (_, i) => {
        const fl = makeFlyer(layer, target, to);
        fl.querySelectorAll("[data-piece]").forEach((el, j) => j !== i && el.remove());
        fl.querySelectorAll("[data-shadow]").forEach((el) => el.remove());
        fl.style.visibility = "hidden";
        return fl;
      });
      const one = (fl: HTMLElement, i: number) =>
        new Promise<void>((done) => {
          window.setTimeout(() => {
            fl.style.visibility = "";
            void arc(fl, from, to, f.dropped ? { duration: 520, spin: 2 } : undefined).then(() => {
              fxLand(f.key);
              done();
            });
          }, i * gap);
        });
      void Promise.all(flyers.map(one)).then(() => {
        arrived(f.key, target);
        flyers.forEach((fl) => fl.remove());
        if (boxRef.current) jolt(boxRef.current, 0.3);
      });
      return;
    }

    const flyer = makeFlyer(layer, target, to);
    void arc(flyer, from, to, f.dropped ? { duration: 520, spin: 2 } : undefined).then(() => {
      flyer.remove();
      arrived(f.key, target);
      land(target);
      fxLand(f.key);
      if (boxRef.current) jolt(boxRef.current, 0.3);
    });
  }

  /** Crumbs and a puff where a thing just landed, and steam if it's hot. */
  function fxLand(key: string) {
    const it = live.current.items.find((x) => keyOf(x) === key || x.layers?.some((l) => layerKey(l) === key));
    if (it && fx.current) fx.current.land(spotOf(it), it.kind !== "dip" && it.kind !== "lemon");
  }

  useLayoutEffect(() => {
    if (queue.current.length > 0) queue.current.splice(0).forEach(launch);
    for (const key of pops.current.splice(0)) {
      const el = sceneRef.current?.querySelector(`[data-key="${key}"]`);
      if (el) popIn(el);
    }
  });

  /** A thing leaving the box (taken out, or undone) hops out and vanishes. */
  function hop(key: string) {
    const el = sceneRef.current?.querySelector<SVGSVGElement>(`[data-key="${key}"]`);
    if (!el || !flyRef.current || reducedMotion() || live.current.flying.includes(key)) return;
    void hopOut(makeFlyer(flyRef.current, el, el.getBoundingClientRect()));
  }

  /* ---- Putting things in ------------------------------------------- */
  function put(id: PickId, o: PutOptions = {}) {
    const s = live.current;
    if (s.phase !== "build") return false;
    const p = pickById[id];
    const animate = !!o.from && !reducedMotion();
    const target = o.drop ? unproject(o.drop.x, o.drop.y, BED) : undefined;
    const flights: Flight[] = [];
    const fly = (key: string, extra?: Partial<Flight>) => {
      if (animate) flights.push({ key, from: o.from!, dropped: !!o.drop, ...extra });
    };
    const next = () => ++uid.current;
    let list = s.items;
    const full = () => {
      say(`S'ka më vend për ${p.name} në box. Hiq diçka ose mbylle.`);
      return false;
    };

    if (isSauce(id)) {
      const burger = o.asDip ? undefined : openBurger(list);
      const onBurger =
        burger &&
        (!o.drop ||
          (() => {
            const r = sprite(burger).rect;
            const m = 40;
            return (
              o.drop.x > r.left - m &&
              o.drop.x < r.left + r.width + m &&
              o.drop.y > r.top - m &&
              o.drop.y < r.top + r.height + m
            );
          })());
      if (burger && onBurger) {
        if ((burger.layers ?? []).filter((l) => l.kind === "sauce").length >= MAX_SAUCE_ON_BURGER) {
          say("Mjaft salcë për këtë burger! Vendos bukën sipër.");
          return false;
        }
        const layer: Layer = { uid: next(), kind: "sauce", sauce: id };
        list = addLayer(list, burger.uid, layer);
        fly(layerKey(layer), { pour: o.pour });
      } else {
        if (list.filter((it) => it.kind === "dip").length >= MAX_DIPS) {
          say("Katër salca mjaftojnë për një box!");
          return false;
        }
        if (!fits(list, "dip")) return full();
        const it: Item = {
          uid: next(),
          kind: "dip",
          sauce: id,
          ...withSeed(list, "dip", target, s.plan),
        };
        list = [...list, it];
        fly(keyOf(it));
      }
    } else if (isLayer(id)) {
      let burger = openBurger(list);
      if (id === "bun" && burger) {
        if ((burger.layers ?? []).length < 2) {
          say("Shto diçka mbi bukë fillimisht: sallatë, peshk…");
          return false;
        }
        const layer: Layer = { uid: next(), kind: "crown" };
        list = addLayer(list, burger.uid, layer);
        fly(layerKey(layer));
      } else {
        if (!burger) {
          if (list.filter((it) => it.kind === "burger").length >= MAX_BURGERS) {
            say("Dy burgerë mjaftojnë për një box!");
            return false;
          }
          if (!fits(list, "burger")) return full();
          const bun: Layer = { uid: next(), kind: "bun" };
          burger = {
            uid: next(),
            kind: "burger",
            seed: uid.current,
            layers: [bun],
            ...placeNew(list, "burger", uid.current, target, s.plan),
          };
          list = [...list, burger];
          fly(layerKey(bun));
        }
        if (id !== "bun") {
          const fillings = (burger.layers ?? []).filter((l) => l.kind !== "bun" && l.kind !== "sauce").length;
          if (fillings >= MAX_FILLINGS) {
            say("Ky burger s'ka më vend! Mbylle me bukë sipër.");
            return false;
          }
          const layer: Layer = { uid: next(), kind: id };
          list = addLayer(list, burger.uid, layer);
          fly(layerKey(layer), { delay: flights.length ? 300 : 0 });
        }
      }
    } else if (isTray(id)) {
      // HOOK's loaded fries come in their own tray: it stands beside the box, not in it.
      const at = placeSide(list, target);
      if (!at) {
        say(`Dy kuti me patate anash box-it mjaftojnë! Hiq njërën për ${p.name}.`);
        return false;
      }
      const it: Item = { uid: next(), kind: id, seed: fresh(), ...at };
      list = [...list, it];
      fly(keyOf(it));
    } else {
      if (!fits(list, id)) return full();
      const it: Item = { uid: next(), kind: id, ...withSeed(list, id, target, s.plan) };
      list = [...list, it];
      fly(keyOf(it));
    }

    queue.current.push(...flights);
    commit({
      ...s,
      items: list,
      history: [...s.history, s.items],
      flying: [...s.flying, ...flights.map((f) => f.key)],
      // a warning from before is done with
      toast: null,
    });
    return true;
  }

  /** A tap on something on the counter. */
  function pick(id: PickId, source: HTMLElement) {
    if (justDragged.current || packing.current) return;
    const art = source.querySelector<SVGSVGElement>("[data-art]");
    put(id, { from: art?.getBoundingClientRect(), pour: isSauce(id) ? (art ?? undefined) : undefined });
  }

  /** One of HOOK's plates packs itself, piece by piece. */
  function packOffer(o: Offer, source: HTMLElement) {
    const s = live.current;
    if (s.phase !== "build" || packing.current || s.flying.length > 0) return;
    const steps: { id: PickId; asDip?: boolean }[] = [];
    for (const part of o.pack) {
      if (typeof part === "object") {
        part.burger.forEach((id) => steps.push({ id }));
        steps.push({ id: "bun" });
      } else steps.push({ id: part, asDip: isSauce(part) });
    }
    if (o.pack.some((part) => typeof part === "object") && openBurger(s.items)) {
      say("Mbylle burgerin që ke nisur, pastaj merr ofertën.");
      return;
    }
    const room = o.pack.reduce(
      (n, part) => n + roomOf(typeof part === "object" ? "burger" : isSauce(part) ? "dip" : part),
      0,
    );
    if (roomUsed(s.items) + room > CAPACITY) {
      say(`S'ka vend për ${o.name}: box-i do mbushej tepër. Hiq diçka ose mbylle!`);
      return;
    }
    packing.current = true;
    // One after the other; a portion that flies in piece by piece gets a little longer.
    const quick = reducedMotion();
    let at = 0;
    steps.forEach((step, i) => {
      const when = at;
      at += quick ? 0 : 320 + ((PIECE_COUNT[step.id as keyof typeof PIECE_COUNT] ?? 1) - 1) * 70;
      window.setTimeout(() => {
        const art = visibleArt(sceneRef.current, step.id);
        const from = (art ?? source).getBoundingClientRect();
        put(step.id, { from, pour: art ?? undefined, asDip: step.asDip });
        if (i === steps.length - 1) packing.current = false;
      }, when);
    });
  }

  /* ---- Taking things out --------------------------------------------- */
  function takeOut(itemUid: number) {
    const s = live.current;
    if (s.phase !== "build" || s.flying.length > 0 || packing.current) return;
    const it = s.items.find((x) => x.uid === itemUid);
    if (!it) return;
    keysOf([it]).forEach(hop);
    const list = s.items.filter((x) => x.uid !== itemUid);
    commit({ ...s, items: list, history: [...s.history, s.items], toast: null });
  }

  /** "−" on a line of the order: the last one of it comes out. */
  function removeLine(key: string) {
    const match = (it: Item) =>
      isBurgerLine(key)
        ? `b${it.uid}` === key
        : key.startsWith("dip:")
          ? it.kind === "dip" && `dip:${it.sauce}` === key
          : it.kind === key;
    const it = [...live.current.items].reverse().find(match);
    if (it) takeOut(it.uid);
  }

  /** "+" on a line of the order: one more of it. */
  function addLine(key: string, el: HTMLElement) {
    if (isBurgerLine(key) || packing.current) return;
    const from = el.getBoundingClientRect();
    if (key.startsWith("dip:")) put(key.slice(4) as SauceId, { from, asDip: true });
    else put(key as PieceKind, { from });
  }

  /** The Fish Burger, made as asked: it builds itself in the box, layer by layer. */
  function packBurger(layers: (Filling | SauceId)[], name: string, cents: number, el: HTMLElement) {
    if (live.current.items.filter((it) => it.kind === "burger").length >= MAX_BURGERS) {
      say("Dy burgerë mjaftojnë për një box!");
      return;
    }
    packOffer({ id: "burger", name, price: cents, pack: [{ burger: layers }] }, el);
  }

  function undo() {
    const s = live.current;
    if (s.history.length === 0 || s.phase !== "build" || s.flying.length > 0 || packing.current) return;
    // A burger goes back out whole, not a layer at a time: step back to before it was started.
    let at = s.history.length - 1;
    const before = s.history[at]!;
    const burger = s.items.find((it) => {
      if (it.kind !== "burger") return false;
      const was = before.find((x) => x.uid === it.uid);
      return !was || was.layers?.length !== it.layers?.length;
    });
    if (burger) while (at > 0 && s.history[at]!.some((x) => x.uid === burger.uid)) at--;
    const prev = s.history[at]!;
    const now = new Set(keysOf(s.items));
    const then = new Set(keysOf(prev));
    now.forEach((k) => !then.has(k) && hop(k));
    if (!reducedMotion()) pops.current.push(...[...then].filter((k) => !now.has(k)));
    commit({ ...s, items: prev, history: s.history.slice(0, at), toast: null });
  }

  /* ---- Dragging things over the box --------------------------------- */
  function pickDown(e: React.PointerEvent<HTMLElement>, id: PickId) {
    // On a touch screen a finger on the menu scrolls it; things go in with a tap.
    if (phase !== "build" || packing.current || !e.isPrimary || e.pointerType === "touch") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const art = e.currentTarget.querySelector<SVGSVGElement>("[data-art]");
    if (!art || art.style.visibility === "hidden") return;
    drag.current = {
      id,
      source: e.currentTarget,
      art,
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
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
      if (live.current.phase !== "build" || !flyRef.current) {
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
    if (!cancelled && d.over && live.current.phase === "build") {
      const from = ghost.getBoundingClientRect();
      ghost.remove();
      d.art.style.opacity = "";
      // Things land where their bottom was; a sauce over a burger goes on it.
      const point = toArt(from.left + from.width / 2, from.top + from.height * 0.72);
      put(d.id, { from, drop: point, pour: isSauce(d.id) ? d.art : undefined });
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
        const theta = from + (to - from) * ease(t);
        applyLid(box, theta);
        fx.current?.setLid(theta);
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  /**
   * The words and the logo fade away, the hook glides down out of sight and
   * comes back up with the white card hanging on it, lets go and goes back
   * up; the logo comes down into the header, and the lid opens.
   */
  function openBox() {
    if (live.current.phase !== "intro" || lidBusy.current) return;
    lidBusy.current = true;
    commit({ ...live.current, phase: "opening", plan: fresh() });
    const open = () =>
      void swingLid(0, LID_OPEN, 900, easeOutBack).then(() => {
        lidBusy.current = false;
        commit({ ...live.current, phase: "build" });
      });
    const sheet = sheetRef.current;
    const hello = helloRef.current;
    const hook = hello?.querySelector<HTMLElement>(".hk-hello-hook");
    const pull = pullRef.current;
    if (!sheet || !hello || !hook || !pull || reducedMotion()) {
      setRevealed(true);
      open();
      return;
    }
    const soft = "cubic-bezier(.37,0,.63,1)";
    hello
      .querySelectorAll(".hk-hello-text, .hk-hello-logo")
      .forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: soft, fill: "forwards" }));
    const drop = hook.animate([{ translate: "0 0" }, { translate: `0 ${window.innerHeight}px` }], {
      duration: 1050,
      delay: 50,
      easing: soft,
      fill: "forwards",
    });
    void drop.finished
      .then(() => {
        // Out of sight: gone, so its rope doesn't hang beside the one holding the card.
        hook.style.visibility = "hidden";
        pull.style.visibility = "visible";
        return sheet.animate([{ translate: "0 calc(100% + 8rem)" }, { translate: "0 0" }], {
          duration: 1650,
          delay: 100,
          easing: "cubic-bezier(.65,0,.35,1)",
          fill: "forwards",
        }).finished;
      })
      .then(() => {
        setRevealed(true);
        window.setTimeout(open, 250);
        // Out from behind the card's edge first, whole again, then up and away.
        const hidden = pull.offsetHeight - (pull.offsetWidth * BEND - 6);
        return pull.animate(
          [
            { translate: "0 0", clipPath: `inset(0 0 ${hidden}px 0)` },
            { translate: `0 ${-hidden}px`, clipPath: "inset(0 0 0px 0)", offset: 0.25 },
            { translate: "0 -120svh", clipPath: "inset(0 0 0px 0)" },
          ],
          { duration: 950, easing: "cubic-bezier(.33,0,.67,1)", fill: "forwards" },
        ).finished;
      })
      .then(() => (pull.style.visibility = ""));
  }

  function shut() {
    lidBusy.current = true;
    setCartOpen(false);
    commit({ ...live.current, phase: "closing" });
    void swingLid(LID_OPEN, 0, 620, easeIn).then(() => {
      lidBusy.current = false;
      commit({ ...live.current, phase: "receipt" });
    });
  }

  function closeBox() {
    const s = live.current;
    if (s.phase !== "build" || s.items.length === 0 || s.flying.length > 0 || lidBusy.current || packing.current)
      return;
    // A burger left open gets its top bun first.
    const open = s.items.filter((it) => it.kind === "burger" && !it.layers?.some((l) => l.kind === "crown"));
    if (open.length === 0) {
      shut();
      return;
    }
    let list = s.items;
    for (const b of open) {
      const crown: Layer = { uid: ++uid.current, kind: "crown" };
      list = addLayer(list, b.uid, crown);
      if (!reducedMotion()) pops.current.push(layerKey(crown));
    }
    lidBusy.current = true;
    commit({
      ...s,
      items: list,
      history: [...s.history, s.items],
    });
    window.setTimeout(shut, reducedMotion() ? 0 : 650);
  }

  function reopen() {
    if (live.current.phase !== "receipt" || lidBusy.current) return;
    lidBusy.current = true;
    commit({ ...live.current, phase: "reopening" });
    void swingLid(0, LID_OPEN, 800, easeOutBack).then(() => {
      lidBusy.current = false;
      commit({ ...live.current, phase: "build" });
      // The receipt's buttons are gone; carry on from the dock.
      requestAnimationFrame(() => sealRef.current?.focus({ preventScroll: true }));
    });
  }

  /* ---- Sending ------------------------------------------------------ */
  /** The hook comes down behind the shut box and lifts it away. */
  function liftAway() {
    const box = boxRef.current;
    const hook = hookRef.current;
    if (!box || !hook || reducedMotion()) return Promise.resolve();
    const down = hook.animate(
      [
        { transform: "translateY(-120vh)" },
        { transform: "translateY(10px)", offset: 0.8 },
        { transform: "translateY(0)" },
      ],
      { duration: 700, delay: 250, easing: "cubic-bezier(.3,.8,.4,1)", fill: "forwards" },
    );
    return down.finished.then(
      () =>
        box.animate(
          [
            { transform: "translateY(0) rotate(0deg)" },
            { transform: "translateY(10px) rotate(0deg)", offset: 0.12 },
            { transform: "translateY(-40px) rotate(-1.5deg)", offset: 0.35 },
            { transform: "translateY(-140vh) rotate(2deg)" },
          ],
          { duration: 1200, easing: "cubic-bezier(.55,0,.75,.4)", fill: "forwards" },
        ).finished,
    );
  }

  /** "Porosit": the whole order (every box) is copied, and the hook takes the box away. */
  function send() {
    const s = live.current;
    if (s.phase !== "receipt") return;
    navigator.clipboard?.writeText(orderText([...s.boxes, s.items], s.mode)).catch(() => undefined);
    commit({ ...s, phase: "sending", toast: null });
    void liftAway().then(() => commit({ ...live.current, phase: "sent" }));
  }

  /** "Shto një box tjetër": this box goes into the order and the hook brings an empty one. */
  function another() {
    const s = live.current;
    if (s.phase !== "receipt") return;
    commit({ ...s, phase: "sending", boxes: [...s.boxes, s.items], toast: null });
    void liftAway().then(() => emptyBox(live.current.boxes));
  }

  /** Take a packed box back out of the order. */
  function dropBox(i: number) {
    const s = live.current;
    commit({ ...s, boxes: s.boxes.filter((_, j) => j !== i) });
  }

  /** A new, empty box drops in; `boxes` are the ones already in the order. */
  function emptyBox(boxes: Item[][]) {
    const box = boxRef.current;
    box?.getAnimations().forEach((a) => a.cancel());
    hookRef.current?.getAnimations().forEach((a) => a.cancel());
    commit({
      ...initial,
      phase: "build",
      boxes,
      mode: live.current.mode,
      tab: live.current.tab,
      plan: fresh(),
    });
    if (box && !reducedMotion()) {
      box.animate(
        [
          { transform: "translateY(-110vh)" },
          { transform: "translateY(6px)", offset: 0.8 },
          { transform: "translateY(0)" },
        ],
        { duration: 950, easing: "cubic-bezier(.45,0,.3,1)" },
      );
    }
  }

  /** After the order went out: start over. */
  const again = () => emptyBox([]);

  /* ---- The 3D layer -------------------------------------------------- */
  const theta = phase === "build" || phase === "closing" ? LID_OPEN : 0;
  /** Tell it where the lid is. */
  const syncFx = useEffectEvent(() => fx.current?.setLid(theta));
  useEffect(() => syncFx(), [phase]);
  useEffect(() => {
    if (phase === "sent") fx.current?.confetti();
  }, [phase]);
  // three.js comes in once the page is up; without WebGL (or with less motion asked for) there's simply no 3D layer.
  useEffect(() => {
    const canvas = fxCanvas.current;
    if (!canvas || reducedMotion()) return;
    let gone = false;
    const frame = () => {
      const box = boxRef.current;
      return box ? { box: box.getBoundingClientRect(), view: canvas.getBoundingClientRect() } : null;
    };
    const t = window.setTimeout(() => {
      void createFx(canvas, frame)
        .then((made) => {
          if (gone) made?.dispose();
          else {
            fx.current = made;
            syncFx();
          }
        })
        .catch(() => undefined);
    }, 250);
    return () => {
      gone = true;
      window.clearTimeout(t);
      fx.current?.dispose();
      fx.current = null;
    };
  }, []);

  /* ---- Render ------------------------------------------------------- */
  const intro = phase === "intro" || phase === "opening";
  const order = receipt(items);
  const lines = order.groups.flatMap((g) => g.lines);
  // While a packed box is being carried off, it's already in the order and still on screen: count it once.
  const saved = phase === "sending" && state.boxes.at(-1) === items ? state.boxes.slice(0, -1) : state.boxes;
  /** Boxes in the order: the packed ones, and this one once there's something in it. */
  const boxCount = saved.length + (items.length > 0 ? 1 : 0);
  const grand = saved.reduce((sum, b) => sum + receipt(b).total, total);

  /** A thing on the menu: tap it (or drag it onto the box); once it's in, − and + beside its price. */
  const card = (p: Pick) => {
    const n = countOf(items, p.id);
    const line = isSauce(p.id) ? `dip:${p.id}` : p.id;
    return (
      <li key={p.id} className="hk-card" data-pick={p.id} data-in={n > 0 ? "" : undefined}>
        <button
          type="button"
          className="hk-card-hit"
          disabled={!building}
          onClick={(e) => pick(p.id, e.currentTarget)}
          onPointerDown={(e) => pickDown(e, p.id)}
          aria-label={`Shto ${p.name}${p.note ? ` (${p.note})` : ""}, ${p.price ? euro(p.price) : "falas"}${n > 0 ? `; ${n} në box` : ""}`}
        >
          <span className="hk-card-photo">
            <PickArt id={p.id} className="hk-card-art" />
            {n > 0 && (
              <span key={n} className="hk-card-count" aria-hidden="true">
                ×{n}
              </span>
            )}
          </span>
          <span className="hk-card-name">{p.name}</span>
          <span className="hk-card-note">{p.note}</span>
          <span className="hk-card-foot">
            <b>{p.price ? euro(p.price) : "Falas"}</b>
            {n === 0 && <span className="hk-card-add" aria-hidden="true" />}
          </span>
        </button>
        {n > 0 && (
          <span className="hk-qty">
            <button
              type="button"
              onClick={() => removeLine(line)}
              disabled={!building || inFlight}
              aria-label={`Hiq një ${p.name}`}
            >
              −
            </button>
            <b aria-hidden="true">{n}</b>
            <button
              type="button"
              className="hk-qty-add"
              onClick={(e) => pick(p.id, e.currentTarget.closest("li") ?? e.currentTarget)}
              disabled={!building}
              aria-label={`Shto edhe një ${p.name}`}
            >
              +
            </button>
          </span>
        )}
      </li>
    );
  };
  /** How many things from a tab are in the box. */
  const tabCount = (id: Shelf) =>
    id === "oferta"
      ? 0
      : id === "burger"
        ? items.filter((it) => it.kind === "burger").length
        : picks.filter((p) => p.shelf === id).reduce((sum, p) => sum + countOf(items, p.id), 0);
  const fill = Math.min(1, roomUsed(items) / CAPACITY);

  return (
    <>
      <header className="hk-header" data-show={revealed || !intro || undefined}>
        <button
          type="button"
          className="hk-icon"
          onClick={undo}
          disabled={!building || state.history.length === 0 || inFlight}
          aria-label="Kthe hapin"
          title="Kthe hapin"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>
        <Logo className="hk-header-logo" top="#fff" bottom="var(--color-amber)" />
        <button
          type="button"
          className="hk-icon hk-cart"
          onClick={() => setCartOpen((o) => !o)}
          disabled={!building}
          aria-expanded={cartOpen}
          aria-controls="hk-order"
          aria-label={`Porosia, ${boxCount} ${boxCount === 1 ? "box" : "box-e"}`}
          title="Box-i yt"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 4h2.2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.3" />
            <circle cx="9.5" cy="19.5" r="1.2" />
            <circle cx="17" cy="19.5" r="1.2" />
          </svg>
          <b key={boxCount}>{boxCount}</b>
        </button>
      </header>

      <main className="hk-main" data-phase={phase}>
        {/* The start: the hook on its rope. Tap it. */}
        {intro && (
          <button type="button" className="hk-hello" ref={helloRef} onClick={openBox} aria-label="Hidhe grepin dhe nis">
            <span className="hk-hello-hook">
              {/* eslint-disable-next-line @next/next/no-img-element -- HOOK's own hook, drawn as a vector */}
              <img src="/hook/brand/hook-rope.svg" alt="" draggable={false} />
            </span>
            <span className="hk-hello-text">
              <span className="hk-hello-title">
                Hidhe <em>grepin</em>
              </span>
              {/* one line of water, rolling */}
              <span className="hk-hello-wave" aria-hidden="true">
                <svg viewBox="0 0 300 16" width="300" height="16">
                  <path
                    pathLength="500"
                    d="M0 8c10-8 20-8 30 0s20 8 30 0 20-8 30 0 20 8 30 0 20-8 30 0 20 8 30 0 20-8 30 0 20 8 30 0 20-8 30 0 20 8 30 0"
                  />
                </svg>
              </span>
              <span className="hk-hello-hint">Shtyp</span>
            </span>
            <Logo className="hk-hello-logo" top="#fff" bottom="var(--color-amber)" />
          </button>
        )}

        {/* The white card the hook pulls up */}
        <div className="hk-sheet" ref={sheetRef}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the same hook, holding the card on the way up */}
          <img className="hk-pull" ref={pullRef} src="/hook/brand/hook-rope.svg" alt="" aria-hidden="true" />
          <div className="hk-scene" ref={sceneRef} data-phase={phase}>
            {/* The box */}
            <div className="hk-stage-area">
              <div className="hk-stage">
                <div className="hk-box-slot" ref={slotRef}>
                  <div className="hk-box" ref={boxRef}>
                    {/* The hook that takes the shut box away: behind the box, caught on its back wall */}
                    <div
                      className="hk-hookline"
                      ref={hookRef}
                      style={{ left: em(BACK_CATCH[0]), top: em(BACK_CATCH[1]) }}
                      aria-hidden="true"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- the hook that takes the box away, behind it */}
                      <img src="/hook/brand/hook-rope.svg" alt="" />
                    </div>
                    <BoxBack theta={theta} showNote={items.length === 0} />
                    <div className="hk-items">
                      {sprites.map((sp, i) => {
                        const it = sp.item;
                        const r = sp.rect;
                        const style = {
                          left: em(r.left),
                          top: em(r.top),
                          width: em(r.width),
                          height: em(r.height),
                          zIndex: i + 1,
                        };
                        if (it.kind === "burger") {
                          const layers = sp.layers ?? [];
                          return (
                            <button
                              key={it.uid}
                              type="button"
                              className="hk-item hk-item--burger"
                              disabled={!building}
                              onClick={() => takeOut(it.uid)}
                              aria-label={`Hiq ${burgerLine(it).label} nga box-i`}
                              style={style}
                            >
                              {layers.map((l) => {
                                const key = `l${l.uid}`;
                                const props = {
                                  "data-key": key,
                                  "data-flying": state.flying.includes(key) ? "" : undefined,
                                  style: {
                                    left: em(l.rect.left),
                                    top: em(l.rect.top),
                                    width: em(l.rect.width),
                                    height: em(l.rect.height),
                                  },
                                };
                                return l.kind === "sauce" ? (
                                  <SauceArt key={key} sauce={l.sauce!} seed={l.uid} {...props} />
                                ) : (
                                  <LayerArt key={key} kind={l.kind} {...props} />
                                );
                              })}
                            </button>
                          );
                        }
                        return pieceButton(it, style);
                      })}
                    </div>
                    <BoxFront theta={theta} />
                    {/* HOOK's loaded fries, each in its own tray, beside the box */}
                    <div className="hk-sides">
                      {sides.map((sp) =>
                        pieceButton(sp.item, {
                          left: em(sp.rect.left),
                          top: em(sp.rect.top),
                          width: em(sp.rect.width),
                          height: em(sp.rect.height),
                        }),
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <canvas className="hk-fx" ref={fxCanvas} aria-hidden="true" />
              <div className="hk-toast-slot" aria-live="polite" aria-atomic="true">
                {state.toast && !intro && (
                  <span key={state.toast.key} className="hk-toast">
                    {state.toast.text}
                  </span>
                )}
              </div>
            </div>

            {/* The menu and the order */}
            <aside className="hk-panel" aria-label="Menyja dhe porosia">
              <div className="hk-tabs" role="tablist" aria-label="Menyja">
                {shelves.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={state.tab === c.id}
                    className="hk-tab"
                    onClick={() => commit({ ...live.current, tab: c.id })}
                  >
                    {c.label}
                    {tabCount(c.id) > 0 && <i>{tabCount(c.id)}</i>}
                  </button>
                ))}
              </div>
              <div className="hk-list" role="tabpanel" aria-label={shelves.find((c) => c.id === state.tab)?.label}>
                {state.tab === "oferta" ? (
                  <ul className="hk-cards">
                    {offers.map((o) => (
                      <li key={o.id} className="hk-card hk-card--offer">
                        <button
                          type="button"
                          className="hk-card-hit"
                          disabled={!building}
                          onClick={(e) => packOffer(o, e.currentTarget)}
                          aria-label={`Shto ofertën ${o.name}, ${euro(o.price)}: ${packText(o)}`}
                        >
                          <span className="hk-card-photo">
                            {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized cut-outs of HOOK's own plates */}
                            <img src={`/hook/products/${o.id}.webp`} alt="" draggable={false} />
                          </span>
                          <span className="hk-card-name">{o.name}</span>
                          <span className="hk-card-note">{packText(o)}</span>
                          <span className="hk-card-foot">
                            <b>{euro(o.price)}</b>
                            <span className="hk-card-add" aria-hidden="true" />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : state.tab === "burger" ? (
                  <BurgerCard disabled={!building} onAdd={packBurger} />
                ) : (
                  <ul className="hk-cards">{picks.filter((p) => p.shelf === state.tab).map(card)}</ul>
                )}
              </div>

              {/* The order: opened from the cart in the header */}
              <div
                className="hk-order"
                id="hk-order"
                data-open={(cartOpen && building) || undefined}
                aria-hidden={!(cartOpen && building)}
                inert={!(cartOpen && building)}
              >
                {saved.length > 0 && (
                  <div className="hk-order-boxes">
                    <p className="hk-order-label">Në porosi</p>
                    <ul>
                      {saved.map((b, i) => (
                        <li key={i}>
                          <span className="hk-order-name">
                            <b>Box {i + 1}</b>
                            <small>{boxSummary(b)}</small>
                          </span>
                          <span className="hk-order-price">{euro(receipt(b).total)}</span>
                          <button
                            type="button"
                            className="hk-order-drop"
                            onClick={() => dropBox(i)}
                            disabled={!building}
                            aria-label={`Hiq box ${i + 1} nga porosia`}
                          >
                            Hiq
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="hk-order-head">
                  <p className="hk-order-title">
                    {saved.length > 0 ? `Box ${saved.length + 1}` : "Box-i yt"}
                    {order.count > 0 && <span> · {order.count}</span>}
                  </p>
                  <span
                    className="hk-fill"
                    role="meter"
                    aria-label="Sa është mbushur box-i"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(fill * 100)}
                    aria-valuetext={fill >= 1 ? "Plot" : `${Math.round(fill * 100)}% plot`}
                    data-level={fill >= 1 ? "full" : fill >= 0.75 ? "high" : undefined}
                    title={fill >= 1 ? "Box-i është plot" : `${Math.round(fill * 100)}% plot`}
                  >
                    <i style={{ width: `${fill * 100}%` }} />
                  </span>
                  <button type="button" className="hk-order-close" onClick={() => setCartOpen(false)}>
                    Mbyll
                  </button>
                </div>
                {lines.length === 0 ? (
                  <p className="hk-order-empty">Ende bosh. Zgjidh një ofertë ose shto diçka nga menyja.</p>
                ) : (
                  <ul className="hk-order-lines">
                    {lines.map((l) => (
                      <li key={l.key}>
                        <span className="hk-order-name">
                          <b>{l.qty}×</b> {l.label}
                          {l.detail && <small>{l.detail}</small>}
                        </span>
                        <span className="hk-order-price">{l.cents ? euro(l.cents) : "falas"}</span>
                        <span className="hk-step">
                          <button
                            type="button"
                            onClick={() => removeLine(l.key)}
                            disabled={!building || inFlight}
                            aria-label={`Hiq një ${l.label}`}
                          >
                            −
                          </button>
                          {!isBurgerLine(l.key) && (
                            <button
                              type="button"
                              onClick={(e) => addLine(l.key, e.currentTarget)}
                              disabled={!building || inFlight}
                              aria-label={`Shto edhe një ${l.label}`}
                            >
                              +
                            </button>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {order.deals.map((d) => (
                  <p key={d.name} className="hk-order-deal">
                    <span>
                      Oferta {d.name}
                      {d.times > 1 ? ` ×${d.times}` : ""}
                    </span>
                    <span>−{euro(d.saved)}</span>
                  </p>
                ))}
                {saved.length > 0 && (
                  <p className="hk-order-total">
                    <span>Totali i porosisë</span>
                    <span>{euro(grand)}</span>
                  </p>
                )}
              </div>

              <div className="hk-dock">
                <button
                  type="button"
                  className="hk-seal"
                  ref={sealRef}
                  onClick={closeBox}
                  disabled={!building || items.length === 0 || inFlight}
                >
                  <span className="hk-seal-sum">
                    <RollingPrice cents={total} className="hk-seal-price" />
                    <small>
                      {saved.length > 0 && `Box ${saved.length + 1} · `}
                      {order.count === 0
                        ? "Box-i është bosh"
                        : `${order.count} ${order.count === 1 ? "artikull" : "artikuj"} në box`}
                    </small>
                  </span>
                  <span className="hk-seal-go">
                    Mbylle box-in
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </aside>

            <Receipt
              open={phase === "receipt"}
              boxes={[...saved, items]}
              mode={state.mode}
              onMode={(mode) => commit({ ...live.current, mode })}
              onSend={send}
              onAnother={another}
              onBack={reopen}
            />

            {phase === "sent" && <Finale total={grand} boxes={boxCount} mode={state.mode} onAgain={again} />}
          </div>
        </div>
      </main>

      {/* Flyers live outside the scene, so its size containment can't shift them. */}
      <div className="hk-fly" ref={flyRef} aria-hidden="true" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                               */
/* ------------------------------------------------------------------ */

/** The drawing of a thing on the counter; `data-art` marks what flies and what's dragged. */
function PickArt({ id, className }: { id: PickId; className?: string }) {
  if (isSauce(id)) return <PieceArt kind="dip" seed={1} sauce={id} className={className} data-art="" />;
  if (id === "fries") return <FriesCupArt className={className} data-art="" />;
  if (id === "bun") return <BunArt className={className} data-art="" />;
  if (isLayer(id)) return <LayerArt kind={id} tight className={className} data-art="" />;
  return <PieceArt kind={id} seed={5} heap className={className} data-art="" />;
}

/** The Fish Burger as you like it: what goes in, one fish or two, and a sauce. */
function BurgerCard({
  disabled,
  onAdd,
}: {
  disabled: boolean;
  onAdd: (layers: (Filling | SauceId)[], name: string, cents: number, el: HTMLElement) => void;
}) {
  const [toppings, setToppings] = useState<Filling[]>(["lettuce", "tomato"]);
  const [double, setDouble] = useState(false);
  const [sauce, setSauce] = useState<SauceId | null>("mayo");
  const has = (f: Filling) => toppings.includes(f);
  const toggle = (f: Filling) => setToppings((t) => (t.includes(f) ? t.filter((x) => x !== f) : [...t, f]));
  const cents =
    pickById.bun.price + pickById.fish.price * (double ? 2 : 1) + (has("cheese") ? pickById.cheese.price : 0);
  const name = double ? "Double Fish Burger" : "Fish Burger";
  const layers: (Filling | SauceId)[] = [
    ...(["lettuce", "tomato"] as Filling[]).filter(has),
    "fish",
    ...(double ? (["fish"] as Filling[]) : []),
    ...(["cheese", "pickles"] as Filling[]).filter(has),
    ...(sauce ? [sauce] : []),
  ];
  const chip = (label: string, on: boolean, click: () => void, extra?: string) => (
    <button key={label} type="button" className="hk-chip" aria-pressed={on} onClick={click} disabled={disabled}>
      {label}
      {extra && <small>{extra}</small>}
    </button>
  );
  return (
    <div className="hk-burger">
      <div className="hk-burger-top">
        <span className="hk-card-photo">
          <BunArt className="hk-card-art" />
        </span>
        <div>
          <p className="hk-card-name">{name}</p>
          <p className="hk-card-meta">Buka e HOOK-ut, peshk i skuqur dhe çka do ti.</p>
        </div>
      </div>
      <p className="hk-burger-label">Brenda</p>
      <div className="hk-chips">
        {(["lettuce", "tomato", "pickles", "cheese"] as Filling[]).map((f) =>
          chip(
            pickById[f].name,
            has(f),
            () => toggle(f),
            pickById[f].price ? `+${euro(pickById[f].price)}` : undefined,
          ),
        )}
      </div>
      <p className="hk-burger-label">Peshku</p>
      <div className="hk-chips">
        {chip("Një", !double, () => setDouble(false))}
        {chip("Dyfish", double, () => setDouble(true), `+${euro(pickById.fish.price)}`)}
      </div>
      <p className="hk-burger-label">Salca</p>
      <div className="hk-chips">
        {chip("Pa salcë", sauce === null, () => setSauce(null))}
        {SAUCES.map((s) => chip(pickById[s].name, sauce === s, () => setSauce(s)))}
      </div>
      <button
        type="button"
        className="hk-burger-add"
        disabled={disabled}
        onClick={(e) => onAdd(layers, name, cents, e.currentTarget)}
      >
        Shto në box · {euro(cents)}
      </button>
    </div>
  );
}

function Receipt({
  open,
  boxes,
  mode,
  onMode,
  onSend,
  onAnother,
  onBack,
}: {
  open: boolean;
  /** Every box in the order, the one just shut last. */
  boxes: Item[][];
  mode: Mode;
  onMode: (m: Mode) => void;
  onSend: () => void;
  onAnother: () => void;
  onBack: () => void;
}) {
  const all = boxes.map(receipt);
  const total = all.reduce((sum, r) => sum + r.total, 0);
  const many = all.length > 1;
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
          {all.map((r, i) => (
            <div key={i} className="hk-receipt-box">
              {many && (
                <p className="hk-receipt-boxhead">
                  <span>Box {i + 1}</span>
                  <span>{euro(r.total)}</span>
                </p>
              )}
              {r.groups.map((g) => (
                <div key={g.id}>
                  <p className="hk-receipt-head">{g.label}</p>
                  <ul>
                    {g.lines.map((l) => (
                      <li key={l.key}>
                        <span>
                          {l.qty}× {l.label}
                          {l.detail && <small>{l.detail}</small>}
                        </span>
                        <span>{l.cents ? euro(l.cents) : "falas"}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {r.deals.map((d) => (
                <p key={d.name} className="hk-receipt-saved">
                  <span>
                    Oferta {d.name}
                    {d.times > 1 ? ` ×${d.times}` : ""}
                  </span>
                  <span>−{euro(d.saved)}</span>
                </p>
              ))}
            </div>
          ))}
        </div>
        <hr />
        <p className="hk-receipt-total">
          <span>{many ? `Totali · ${all.length} box-e` : "Totali"}</span>
          <span>{euro(total)}</span>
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
        <button type="button" className="hk-receipt-more" onClick={onAnother} tabIndex={tab}>
          + Shto një box tjetër
        </button>
        <button type="button" className="hk-receipt-back" onClick={onBack} tabIndex={tab}>
          ← Kthehu te box-i
        </button>
      </div>
    </aside>
  );
}

function Finale({ total, boxes, mode, onAgain }: { total: number; boxes: number; mode: Mode; onAgain: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="hk-finale" role="dialog" aria-modal="false" aria-labelledby="hk-finale-title" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element -- HOOK's hook, from the logo */}
      <img className="hk-finale-hook" src="/hook/brand/hook-amp.svg" alt="" />
      <h2 id="hk-finale-title" className="hk-finale-title">
        U kap në grep!
      </h2>
      <p className="hk-finale-text">
        {boxes > 1 ? `Porosia jote (${boxes} box-e, ${euro(total)})` : `Box-i yt (${euro(total)})`} u kopjua.{" "}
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
          Paketo një tjetër
        </button>
      </div>
    </div>
  );
}
