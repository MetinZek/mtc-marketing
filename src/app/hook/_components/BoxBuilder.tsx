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
import { BED, DROP_ZONE, LID_CENTRE, LID_OPEN, VIEW, inside, unproject } from "../_lib/box-geometry";
import {
  arc,
  hopOut,
  jolt,
  land,
  liftNet,
  lowerNet,
  contentRect,
  makeFlyer,
  makeNet,
  popIn,
  pour,
  reducedMotion,
  slideHome,
} from "../_lib/fly";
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
import { BasketBack, BasketFront, FRYER, FryerBack, FryerFront } from "./art/Fryer";
import { HookGlyph } from "./Logo";
import { RollingPrice } from "./RollingPrice";

/**
 * The game: HOOK's open kraft box on the left, one menu on the right (a
 * sheet under the box on phones). The menu shows one tab at a time:
 * HOOK's plates, fish and shrimp, sides, sauces and a Fish Burger to make
 * your way. Tap a card (or drag it onto the box) and it flies in and lands
 * loose on the newspaper the way HOOK packs it (what HOOK fries goes in
 * cold, into the fryer's basket first, and comes out golden): fries at the back, the fish
 * in front, a lemon wedge and a dip cup in the corner; shrimp, nuggets and
 * rings fly in one piece at a time. A loaded fries tray stands beside the
 * box, not in it. Under the menu, the order: every line with − and +, the
 * total, and "Mbylle box-in", which shuts the lid and slides the receipt
 * in; "Porosit" copies the order and a fishing line hooks the box away.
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
  /** Fry what HOOK fries on the way in (the customer can turn it off). */
  fry: boolean;
};

const initial: State = {
  phase: "intro",
  items: [],
  history: [],
  flying: [],
  toast: null,
  mode: "delivery",
  tab: "oferta",
  plan: 0,
  fry: true,
};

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

/** What each menu tab is, in a line. */
const TAB_INFO: Record<Shelf, string> = {
  oferta: "Pjatat e HOOK-ut, gati me një prekje. Pastaj ndryshoji si të duash.",
  peshk: "Peshk e karkaleca: skuqen në fritezë para syve, pastaj në box.",
  anash: "Patate, onion rings dhe limon. Patatet me salcë rrinë anash box-it.",
  salca: "Gota me salcë për ngjyerje.",
  burger: "Fish Burger, ashtu si e do.",
};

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
  /** Fried first: it goes into the fryer's basket cold and comes out golden. */
  fry?: boolean;
  /** Food: it comes down into the box in a fishing net. */
  net?: boolean;
};

/** What HOOK fries: these go through the fryer on the way to the box. */
const FRIED = new Set<PickId>(["fries", "fillet", "fingers", "nuggets", "crispy", "rings"]);

/** Where the next thing goes in the basket, left or right of the middle (a share of its width). */
const BASKET_SHIFT = [0, -0.22, 0.22, -0.11, 0.11];

/** A thing in the fryer's basket: its flight, where it goes, and its copy in the basket once it's in. */
type FryEntry = { f: Flight; target: SVGSVGElement; copy: HTMLElement | null };

type PutOptions = {
  from?: DOMRect;
  /** The cup on the counter, for a sauce going onto a burger. */
  pour?: Element;
  /** Where it was dropped, in box art coordinates. */
  drop?: { x: number; y: number };
  /** Sauce into a dip cup even if a burger is open (the plates' dips). */
  asDip?: boolean;
  /** No toast (a plate packing itself says its own). */
  quiet?: boolean;
};

type Drag = {
  id: PickId;
  source: HTMLElement;
  art: HTMLElement | SVGSVGElement;
  pointerId: number;
  x0: number;
  y0: number;
  /** The menu scrolls sideways on phones, so there only a pull upwards picks a thing up. */
  strip: boolean;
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
  /** The nets' own layer, cut off at the top of the box's area so a rope never crosses the header. */
  const netsRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const uid = useRef(0);
  const queue = useRef<Flight[]>([]);
  /** Things "Kthe" or the lid put back, to pop in once they are drawn. */
  const pops = useRef<string[]>([]);
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);
  const lidBusy = useRef(false);
  const packing = useRef(false);
  const fryerRef = useRef<HTMLDivElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);
  const loadRef = useRef<HTMLDivElement>(null);
  const foodRef = useRef<HTMLDivElement>(null);
  /** The fryer: what's in the basket, what waits for it, and its timers. */
  const fryer = useRef({ busy: false, load: [] as FryEntry[], wait: [] as Flight[], timer: 0, hide: 0 });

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

      if (f.fry && fryerRef.current) fryIn(f, target);
      else if (f.net) netIn(f, target, f.from);
      else flyIn(f, target, f.from);
    };
    if (f.delay) window.setTimeout(run, f.delay);
    else run();
  }

  /**
   * From `from` into its place in the box. A portion goes in piece by piece:
   * each flyer carries one, and they stay put until the last is in. `source`
   * is the copy in the fryer's basket, which the pieces leave one by one.
   */
  function flyIn(f: Flight, target: SVGSVGElement, from: DOMRect, source?: HTMLElement) {
    const layer = flyRef.current;
    if (!layer || !target.isConnected) {
      source?.remove();
      arrived(f.key, target);
      return;
    }
    const to = target.getBoundingClientRect();
    const pieces = target.querySelectorAll("[data-piece]");
    if (pieces.length > 1) {
      const left = source?.querySelectorAll<SVGElement>("[data-piece]");
      const gap = f.dropped ? 70 : 105;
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
            const piece = left?.[i];
            if (piece) piece.style.visibility = "hidden";
            const how = source
              ? { duration: 480, spin: 6, lift: 20 }
              : f.dropped
                ? { duration: 420, spin: 4 }
                : { duration: 560, spin: 12 };
            void arc(fl, from, to, how).then(() => {
              if (boxRef.current) jolt(boxRef.current, 0.35);
              done();
            });
          }, i * gap);
        });
      void Promise.all(flyers.map(one)).then(() => {
        arrived(f.key, target);
        flyers.forEach((fl) => fl.remove());
        source?.remove();
        if (boxRef.current) jolt(boxRef.current);
      });
      return;
    }

    source?.remove();
    const flyer = makeFlyer(layer, target, to);
    const how = source ? { duration: 520, spin: 5, lift: 20 } : f.dropped ? { duration: 440, spin: 4 } : undefined;
    void arc(flyer, from, to, how).then(() => {
      flyer.remove();
      arrived(f.key, target);
      land(target);
      if (boxRef.current) jolt(boxRef.current);
    });
  }

  /**
   * Food goes in by net: a fishing net comes down on its rope over the box,
   * the food flies into it (from the menu, or out of the fryer's basket),
   * the net lowers it onto its spot and goes back up empty.
   */
  function netIn(f: Flight, target: SVGSVGElement, from: DOMRect, source?: HTMLElement) {
    const layer = flyRef.current;
    const nets = netsRef.current;
    const slot = slotRef.current;
    if (!layer || !nets || !slot || !target.isConnected) return flyIn(f, target, from, source);
    const area = slot.closest(".hk-stage-area")?.getBoundingClientRect();
    if (area) nets.style.clipPath = `inset(${area.top}px ${window.innerWidth - area.right}px 0 ${area.left}px)`;
    const to = target.getBoundingClientRect();
    const box = slot.getBoundingClientRect();
    // the net waits high over the box, above where the food goes
    const rise = Math.max(f.dropped ? 50 : 80, to.top - (box.top + box.height * 0.06));
    const net = makeNet(nets, target, to, contentRect(target));
    const hold = new DOMRect(to.left, to.top - rise, to.width, to.height);
    const fall = to.top + to.height + 60;
    const enter = net.el.animate(
      [{ transform: `translateY(${-rise - fall}px)` }, { transform: `translateY(${-rise}px)` }],
      { duration: 460, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" },
    );
    source?.remove();
    const flyer = makeFlyer(layer, target, hold);
    const caught = arc(flyer, from, hold, { duration: f.dropped ? 380 : 480, spin: 6, lift: 50 }).then(() => {
      flyer.remove();
      net.food.style.visibility = "";
      net.el.animate(
        [
          { transform: `translateY(${-rise}px)` },
          { transform: `translateY(${-rise + 9}px)` },
          { transform: `translateY(${-rise}px)` },
        ],
        { duration: 220, easing: "ease-out" },
      );
    });
    void Promise.all([enter.finished, caught])
      .then(() => new Promise((r) => window.setTimeout(r, 160)))
      .then(() => lowerNet(net.el, rise, f.dropped ? 380 : 520))
      .then(() => {
        net.food.remove();
        arrived(f.key, target);
        land(target, 0.7);
        if (boxRef.current) jolt(boxRef.current);
        return liftNet(net.el);
      });
  }

  /* ---- The fryer ------------------------------------------------------ */
  /**
   * Into the basket, cold: it flies there pale, and whatever comes in close
   * behind it joins it. Then the basket goes down into the oil (fryNow).
   */
  function fryIn(f: Flight, target: SVGSVGElement) {
    const F = fryer.current;
    const box = fryerRef.current;
    const food = foodRef.current;
    const load = loadRef.current;
    const layer = flyRef.current;
    if (!box || !food || !load || !layer) return netIn(f, target, f.from);
    if (F.busy) {
      // the basket is in the oil: this one goes in with the next lot
      F.wait.push(f);
      return;
    }
    window.clearTimeout(F.hide);
    box.setAttribute("data-on", "");
    const slot = food.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const k = Math.min(slot.width / to.width, slot.height / to.height, 1.2);
    const w = to.width * k;
    const h = to.height * k;
    const shift = (BASKET_SHIFT[F.load.length % BASKET_SHIFT.length] ?? 0) * slot.width;
    const at = new DOMRect(slot.left + (slot.width - w) / 2 + shift, slot.bottom - h, w, h);
    const entry: FryEntry = { f, target, copy: null };
    F.load.push(entry);
    const flyer = makeFlyer(layer, target, at);
    flyer.classList.add("hk-chill");
    void arc(flyer, f.from, at, { duration: 500, spin: 6, lift: 70 }).then(() => {
      const r = load.getBoundingClientRect();
      entry.copy = makeFlyer(load, target, new DOMRect(at.left - r.left, at.top - r.top, w, h));
      entry.copy.classList.add("hk-raw");
      flyer.remove();
      basketRef.current?.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(1.6%)" }, { transform: "translateY(0)" }],
        { duration: 240, easing: "ease-out" },
      );
      fryWhenReady();
    });
  }

  /** Fry once everything heading for the basket is in it and nothing more comes for a moment. */
  function fryWhenReady() {
    const F = fryer.current;
    window.clearTimeout(F.timer);
    F.timer = window.setTimeout(() => (F.load.every((e) => e.copy) ? fryNow() : fryWhenReady()), 200);
  }

  /** Down into the oil, a sizzle, up golden and steaming; then each thing flies on into the box. */
  function fryNow() {
    const F = fryer.current;
    const box = fryerRef.current;
    const basket = basketRef.current;
    if (!box || !basket) return;
    F.busy = true;
    const down = `translateY(${(FRYER.dip / FRYER.h) * 100}%)`;
    basket.animate([{ transform: "translateY(0)" }, { transform: down }], {
      duration: 280,
      easing: "cubic-bezier(.5,0,.8,.6)",
      fill: "forwards",
    });
    window.setTimeout(() => {
      box.setAttribute("data-frying", "");
      F.load.forEach((e) => e.copy?.classList.replace("hk-raw", "hk-cook"));
    }, 220);
    window.setTimeout(() => {
      box.removeAttribute("data-frying");
      box.setAttribute("data-steam", "");
      window.setTimeout(() => box.removeAttribute("data-steam"), 1500);
      const up = basket.animate(
        [{ transform: down }, { transform: "translateY(-3%)", offset: 0.7 }, { transform: "translateY(0)" }],
        { duration: 380, easing: "ease-out", fill: "forwards" },
      );
      void up.finished.then(() => {
        const lot = F.load.splice(0);
        lot.forEach((e, i) =>
          window.setTimeout(() => netIn(e.f, e.target, e.copy!.getBoundingClientRect(), e.copy!), i * 140),
        );
        window.setTimeout(
          () => {
            F.busy = false;
            const wait = F.wait.splice(0);
            if (wait.length > 0) wait.forEach(launch);
            else
              F.hide = window.setTimeout(() => !F.busy && F.load.length === 0 && box.removeAttribute("data-on"), 1200);
          },
          lot.length * 140 + 120,
        );
      });
    }, 900);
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
    let toast = p.toast;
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
        toast = `${p.name} mbi burger. Mmm!`;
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
        fly(keyOf(it), { net: true });
        toast = `${p.name} në gotë, për ta ngjyer.`;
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
        toast = `${burgerLine(burger).label} gati! Buka sipër.`;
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
          if (id !== "bun") toast = `Së pari buka poshtë, pastaj ${p.name.toLowerCase()}.`;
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
      toast = `${p.name} anash box-it, në kutinë e vet.`;
      list = [...list, it];
      fly(keyOf(it));
    } else {
      if (!fits(list, id)) return full();
      const it: Item = { uid: next(), kind: id, ...withSeed(list, id, target, s.plan) };
      if (list.some((x) => x.kind === id)) toast = `${p.name}, edhe një porcion!`;
      list = [...list, it];
      const fried = s.fry && FRIED.has(id);
      fly(keyOf(it), { fry: fried, net: true });
      if (animate && fried) toast = `${p.name} në fritezë… ${toast}`;
    }

    queue.current.push(...flights);
    commit({
      ...s,
      items: list,
      history: [...s.history, s.items],
      flying: [...s.flying, ...flights.map((f) => f.key)],
      toast: o.quiet ? s.toast : withToast(toast),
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
    say(`Po paketoj ${o.name}…`);
    // One after the other; a portion that flies in piece by piece gets a little longer.
    const quick = reducedMotion();
    let at = 0;
    steps.forEach((step, i) => {
      const when = at;
      at += quick ? 0 : 320 + ((PIECE_COUNT[step.id as keyof typeof PIECE_COUNT] ?? 1) - 1) * 70;
      window.setTimeout(() => {
        const art = visibleArt(sceneRef.current, step.id);
        const from = (art ?? source).getBoundingClientRect();
        put(step.id, { from, pour: art ?? undefined, asDip: step.asDip, quiet: true });
        if (i === steps.length - 1) {
          packing.current = false;
          say(`${o.name} në box (${euro(o.price)}). Tash ndrysho si të duash!`);
        }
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
    const text = `${it.kind === "burger" ? burgerLine(it).label : it.kind === "dip" ? pickById[it.sauce!].name : pickById[it.kind].name}, jashtë.`;
    commit({ ...s, items: list, history: [...s.history, s.items], toast: withToast(text) });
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

  /** The fryer on or off: off, everything goes straight into the box. */
  function toggleFry() {
    const s = live.current;
    const fry = !s.fry;
    commit({
      ...s,
      fry,
      toast: withToast(
        fry ? "Friteza e ndezur: peshku e patatet skuqen para syve." : "Pa fritezë: gjithçka shkon drejt në box.",
      ),
    });
  }

  function undo() {
    const s = live.current;
    const prev = s.history[s.history.length - 1];
    if (!prev || s.phase !== "build" || s.flying.length > 0 || packing.current) return;
    const now = new Set(keysOf(s.items));
    const then = new Set(keysOf(prev));
    now.forEach((k) => !then.has(k) && hop(k));
    if (!reducedMotion()) pops.current.push(...[...then].filter((k) => !now.has(k)));
    commit({ ...s, items: prev, history: s.history.slice(0, -1), toast: withToast("U kthye një hap prapa.") });
  }

  /* ---- Dragging things over the box --------------------------------- */
  function pickDown(e: React.PointerEvent<HTMLElement>, id: PickId) {
    if (phase !== "build" || packing.current || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    const art = e.currentTarget.querySelector<SVGSVGElement>("[data-art]");
    const menu = e.currentTarget.closest(".hk-list");
    const strip = !!menu && getComputedStyle(menu).overflowX === "auto";
    if (!art || art.style.visibility === "hidden") return;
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
      if ((d.strip && (Math.abs(dx) > Math.abs(dy) || dy > 0)) || live.current.phase !== "build" || !flyRef.current) {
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
        applyLid(box, from + (to - from) * ease(t));
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function openBox() {
    if (live.current.phase !== "intro" || lidBusy.current) return;
    lidBusy.current = true;
    commit({ ...live.current, phase: "opening", plan: fresh() });
    if (!reducedMotion()) {
      boxRef.current?.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
        { duration: 500, easing: "ease-out" },
      );
    }
    void swingLid(0, LID_OPEN, 900, easeOutBack).then(() => {
      lidBusy.current = false;
      commit({ ...live.current, phase: "build", toast: withToast("Box-i është hapur. Paketoje vetë!") });
    });
  }

  function shut() {
    lidBusy.current = true;
    commit({ ...live.current, phase: "closing" });
    void swingLid(LID_OPEN, 0, 620, easeIn).then(() => {
      lidBusy.current = false;
      if (boxRef.current && !reducedMotion()) jolt(boxRef.current);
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
      toast: withToast("Burgerit i vura bukën sipër. Po e mbyll!"),
    });
    window.setTimeout(shut, reducedMotion() ? 0 : 650);
  }

  function reopen() {
    if (live.current.phase !== "receipt" || lidBusy.current) return;
    lidBusy.current = true;
    commit({ ...live.current, phase: "reopening" });
    void swingLid(0, LID_OPEN, 800, easeOutBack).then(() => {
      lidBusy.current = false;
      commit({ ...live.current, phase: "build", toast: withToast("Box-i u hap sërish. Vazhdo!") });
      // The receipt's buttons are gone; carry on from the dock.
      requestAnimationFrame(() => sealRef.current?.focus({ preventScroll: true }));
    });
  }

  /* ---- Sending ------------------------------------------------------ */
  function send() {
    const s = live.current;
    if (s.phase !== "receipt") return;
    navigator.clipboard?.writeText(orderText(s.items, s.mode)).catch(() => undefined);
    commit({ ...s, phase: "sending", toast: null });
    const box = boxRef.current;
    const hook = hookRef.current;
    if (!box || !hook || reducedMotion()) {
      commit({ ...live.current, phase: "sent" });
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
      void up.finished.then(() => commit({ ...live.current, phase: "sent" }));
    });
  }

  function again() {
    const box = boxRef.current;
    box?.getAnimations().forEach((a) => a.cancel());
    hookRef.current?.getAnimations().forEach((a) => a.cancel());
    commit({
      ...initial,
      phase: "build",
      mode: live.current.mode,
      tab: live.current.tab,
      plan: fresh(),
      toast: withToast("Box i ri, bosh e gati. Paketoje!"),
    });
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
  const intro = phase === "intro" || phase === "opening";
  const order = receipt(items);
  const lines = order.groups.flatMap((g) => g.lines);
  const tabInfo = TAB_INFO[state.tab];

  const card = (p: Pick) => (
    <li key={p.id}>
      <button
        type="button"
        className="hk-card"
        data-pick={p.id}
        disabled={!building}
        onClick={(e) => pick(p.id, e.currentTarget)}
        onPointerDown={(e) => pickDown(e, p.id)}
        aria-label={`Shto ${p.name}${p.note ? ` (${p.note})` : ""}, ${p.price ? euro(p.price) : "falas"}`}
      >
        <span className="hk-card-photo">
          <PickArt id={p.id} className="hk-card-art" />
        </span>
        <span className="hk-card-name">{p.name}</span>
        <span className="hk-card-meta">{p.note ?? (isTray(p.id) ? "Anash box-it" : isSauce(p.id) ? "Gotë" : "")}</span>
        <span className="hk-card-foot">
          <b>{p.price ? euro(p.price) : "Falas"}</b>
          <span className="hk-card-add" aria-hidden="true">
            +
          </span>
        </span>
      </button>
    </li>
  );

  return (
    <>
      <div className="hk-scene" ref={sceneRef} data-phase={phase}>
        {/* The box */}
        <div className="hk-stage-area">
          <div className="hk-stage">
            <div className="hk-box-slot" ref={slotRef}>
              <div className="hk-box" ref={boxRef}>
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
            {/* HOOK's fryer: shows up while something fries */}
            <div className="hk-fryer" ref={fryerRef} aria-hidden="true">
              <FryerBack />
              <div className="hk-fryer-dip">
                <div className="hk-basket" ref={basketRef}>
                  <BasketBack />
                  <div className="hk-basket-food" ref={foodRef} />
                  <div className="hk-basket-load" ref={loadRef} />
                  <BasketFront />
                </div>
              </div>
              <FryerFront />
            </div>
            {phase === "intro" && (
              <button type="button" className="hk-box-open" onClick={openBox} aria-label="Hape box-in" />
            )}
          </div>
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
          {intro ? (
            <div className="hk-intro">
              <p className="hk-intro-kicker">HOOK Fish &amp; Chips · Prishtinë</p>
              <p className="hk-intro-title">Paketoje box-in tënd.</p>
              <p className="hk-intro-text">
                Zgjidh një pjatë të HOOK-ut ose shto vetë peshk, patate e salcë. Peshku e patatet skuqen para syve,
                pastaj hyjnë në box ndaras, si te HOOK. Prek box-in për ta hapur.
              </p>
              <button type="button" className="hk-btn-open" onClick={openBox}>
                Hape box-in
              </button>
            </div>
          ) : (
            <>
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
                  </button>
                ))}
              </div>
              <p className="hk-tab-info">{tabInfo}</p>
              <div className="hk-list" role="tabpanel" aria-label={tabInfo}>
                {state.tab === "oferta" ? (
                  <ul className="hk-cards hk-cards--offers">
                    {offers.map((o) => (
                      <li key={o.id}>
                        <button
                          type="button"
                          className="hk-card hk-card--offer"
                          disabled={!building}
                          onClick={(e) => packOffer(o, e.currentTarget)}
                          aria-label={`Shto ofertën ${o.name}, ${euro(o.price)}: ${packText(o)}`}
                        >
                          <span className="hk-card-photo">
                            {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized cut-outs of HOOK's own plates */}
                            <img src={`/hook/products/${o.id}.webp`} alt="" draggable={false} />
                          </span>
                          <span className="hk-card-name">{o.name}</span>
                          <span className="hk-card-meta">{packText(o)}</span>
                          <span className="hk-card-foot">
                            <b>{euro(o.price)}</b>
                            <span className="hk-card-add" aria-hidden="true">
                              +
                            </span>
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

              <div className="hk-order">
                <div className="hk-order-head">
                  <p className="hk-order-title">Box-i yt{order.count > 0 && <span> · {order.count}</span>}</p>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={state.fry}
                    className="hk-fry-switch"
                    onClick={toggleFry}
                    title={state.fry ? "Pa fritezë: drejt në box" : "Skuqe para syve"}
                  >
                    Friteza
                  </button>
                  <button
                    type="button"
                    className="hk-undo"
                    onClick={undo}
                    disabled={!building || state.history.length === 0 || inFlight}
                  >
                    Kthe hapin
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
                <button
                  type="button"
                  className="hk-seal"
                  ref={sealRef}
                  onClick={closeBox}
                  disabled={!building || items.length === 0 || inFlight}
                >
                  <span>Mbylle box-in</span>
                  <RollingPrice cents={total} className="hk-seal-price" />
                </button>
              </div>
            </>
          )}
        </aside>

        <Receipt
          open={phase === "receipt"}
          items={items}
          mode={state.mode}
          onMode={(mode) => commit({ ...live.current, mode })}
          onSend={send}
          onBack={reopen}
        />

        {phase === "sent" && <Finale total={total} mode={state.mode} onAgain={again} />}
      </div>

      {/* Flyers live outside the scene, so its size containment can't shift them. */}
      <div className="hk-fly" ref={netsRef} aria-hidden="true" />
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
  items,
  mode,
  onMode,
  onSend,
  onBack,
}: {
  open: boolean;
  items: Item[];
  mode: Mode;
  onMode: (m: Mode) => void;
  onSend: () => void;
  onBack: () => void;
}) {
  const r = receipt(items);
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
        </div>
        <hr />
        {r.deals.map((d) => (
          <p key={d.name} className="hk-receipt-saved">
            <span>
              Oferta {d.name}
              {d.times > 1 ? ` ×${d.times}` : ""}
            </span>
            <span>−{euro(d.saved)}</span>
          </p>
        ))}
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
          Paketo një tjetër
        </button>
      </div>
    </div>
  );
}
