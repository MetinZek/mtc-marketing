"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { productById } from "../_data/menu";
import type { TablePhysics } from "../_lib/table-physics";
import { trayStore, type TrayItem } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";
import { Newsprint } from "./Newsprint";

/** Gap between drops when several dishes arrive at once. */
const STAGGER = 130;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const DROP: Keyframe[] = [
  { transform: "translateY(-30%) scale(1.75)", opacity: 0, filter: "blur(3px)" },
  { transform: "translateY(0) scale(0.9)", opacity: 1, filter: "blur(0px)", offset: 0.6 },
  { transform: "translateY(0) scale(1.05)", offset: 0.8 },
  { transform: "translateY(0) scale(1)", opacity: 1, filter: "blur(0px)" },
];

/**
 * The big blue HOOK tray, lined with the newspaper, where the order piles
 * up. Each dish is an <img> that the physics (TablePhysics) moves around:
 * dishes drop in, can be dragged and thrown, a tap shows the remove button
 * and a double tap takes the dish off.
 */
export function TrayTable({ physicsRef }: { physicsRef: RefObject<TablePhysics | null> }) {
  const items = useTray();
  const [prevItems, setPrevItems] = useState(items);
  const [leaving, setLeaving] = useState<TrayItem[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [shaking, setShaking] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  const elements = useRef(new Map<string, HTMLDivElement>());

  // Keep dishes that just came off the tray around long enough to animate out.
  if (items !== prevItems) {
    const live = new Set(items.map((item) => item.uid));
    const gone = prevItems.filter((item) => !live.has(item.uid));
    setPrevItems(items);
    if (gone.length) setLeaving((list) => [...list, ...gone.filter((g) => !list.some((l) => l.uid === g.uid))]);
  }

  // Load the physics engine once the table is on screen.
  useEffect(() => {
    let cancelled = false;
    let physics: TablePhysics | null = null;
    let resize: ResizeObserver | null = null;
    let visible: IntersectionObserver | null = null;
    (async () => {
      const [matter, { TablePhysics }] = await Promise.all([import("matter-js"), import("../_lib/table-physics")]);
      const paper = paperRef.current;
      if (cancelled || !paper) return;
      const rect = paper.getBoundingClientRect();
      physics = new TablePhysics(matter.default, rect.width, rect.height);
      physics.onTap = (uid) => setSelected((current) => (current === uid ? null : uid));
      physics.onDoubleTap = (uid) => trayStore.remove(uid);
      physicsRef.current = physics;
      resize = new ResizeObserver(([entry]) => {
        if (entry) physics?.setSize(entry.contentRect.width, entry.contentRect.height);
      });
      resize.observe(paper);
      visible = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) physics?.start();
        else physics?.stop();
      });
      visible.observe(paper);
      setReady(true);
    })();
    return () => {
      cancelled = true;
      resize?.disconnect();
      visible?.disconnect();
      physics?.destroy();
      physicsRef.current = null;
    };
  }, [physicsRef]);

  // New dishes drop in; dishes no longer in the order leave the physics world.
  useEffect(() => {
    const physics = physicsRef.current;
    if (!ready || !physics) return;
    const reduce = reducedMotion();
    for (const item of items) {
      if (physics.has(item.uid)) continue;
      const el = elements.current.get(item.uid);
      const product = productById[item.id];
      if (!el || !product) continue;
      const delay = item.k * STAGGER;
      physics.add(item.uid, product, el, delay);
      el.style.visibility = "visible";
      const inner = el.firstElementChild as HTMLElement | null;
      inner?.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }] : DROP, {
        duration: reduce ? 180 : 560,
        delay,
        easing: "cubic-bezier(.33,.8,.4,1)",
        fill: "both",
      });
    }
    const live = new Set(items.map((item) => item.uid));
    for (const uid of physics.uids()) if (!live.has(uid)) physics.remove(uid);
  }, [ready, items, physicsRef]);

  // Dishes taken off shrink away, then are dropped from the DOM.
  useEffect(() => {
    for (const item of leaving) {
      const el = elements.current.get(item.uid);
      if (!el) {
        queueMicrotask(() => setLeaving((list) => list.filter((l) => l.uid !== item.uid)));
        continue;
      }
      if (el.dataset.leaving) continue;
      el.dataset.leaving = "true";
      physicsRef.current?.remove(item.uid);
      const animation = el.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "0.25" }], {
        duration: 260,
        easing: "cubic-bezier(.5,0,.75,0)",
        fill: "forwards",
      });
      animation.onfinish = () => setLeaving((list) => list.filter((l) => l.uid !== item.uid));
    }
  }, [leaving, physicsRef]);

  // Shake and clear come from the buttons around the table.
  useEffect(
    () =>
      trayStore.on((event) => {
        const physics = physicsRef.current;
        if (event.type === "shake-requested") {
          physics?.shake();
          setShaking(true);
          window.setTimeout(() => setShaking(false), 620);
        } else if (event.type === "clear-requested") {
          setSelected(null);
          if (physics) physics.tipOff(() => trayStore.clear());
          else trayStore.clear();
        }
      }),
    [physicsRef],
  );

  function local(event: ReactPointerEvent) {
    const rect = paperRef.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
  }

  const shown = [...items, ...leaving.filter((l) => !items.some((item) => item.uid === l.uid))];

  return (
    <div className={`hk-tray ${shaking ? "hk-tray--shake" : ""}`}>
      <div
        ref={paperRef}
        className="hk-paper"
        role="group"
        aria-label="Tabakaja jote. Tërhiqi produktet me maus ose me gisht."
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
      >
        <Newsprint className="opacity-[0.22]" />

        {shown.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
            <div className="hk-empty">
              <p className="font-news text-[clamp(1.6rem,3.4vw,2.6rem)] leading-none text-navy uppercase">Tabakaja është bosh</p>
              <p className="mt-2 text-[15px] text-ink-soft">Shtyp një produkt dhe shiko si bie këtu.</p>
            </div>
          </div>
        ) : null}

        {shown.map((item) => {
          const product = productById[item.id];
          if (!product) return null;
          const isSelected = selected === item.uid;
          return (
            <div
              key={item.uid}
              ref={(el) => {
                if (el) elements.current.set(item.uid, el);
                return () => {
                  elements.current.delete(item.uid);
                };
              }}
              className="hk-item group"
              style={{ visibility: "hidden" }}
              data-selected={isSelected || undefined}
              title={product.name}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                const p = local(event);
                physicsRef.current?.pointerDown(item.uid, p.x, p.y, event.pointerId);
              }}
              onPointerMove={(event) => {
                const p = local(event);
                physicsRef.current?.pointerMove(p.x, p.y, event.pointerId);
              }}
              onPointerUp={(event) => physicsRef.current?.pointerUp(event.pointerId)}
              onPointerCancel={(event) => physicsRef.current?.pointerUp(event.pointerId)}
            >
              <div className="hk-item-inner">
                {/* eslint-disable-next-line @next/next/no-img-element -- moved every frame by the physics; next/image adds nothing here */}
                <img src={product.image} alt="" draggable={false} className="hk-item-img" />
              </div>
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Hiqe ${product.name}`}
                className="hk-item-x"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => trayStore.remove(item.uid)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                </svg>
              </button>
              {isSelected ? <span className="hk-item-tag">{product.name}</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
