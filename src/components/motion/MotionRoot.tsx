"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, motionDisabled, ScrollTrigger } from "@/lib/gsap";

/** Where a reveal fires: the element's top crossing 88% of the viewport. */
const START = "top 88%";
const SELECTOR = "[data-reveal], [data-split]";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** Final state: the element no longer matches the hidden start state in
 * globals.css, and GSAP's inline styles can be cleared without a jump. */
function settle(el: Element, targets: gsap.TweenTarget = el) {
  el.classList.add("is-in");
  gsap.set(targets, { clearProps: "opacity,transform" });
}

/**
 * The night chapter's ground (NightGround): a card as wide as the project
 * tiles that opens out to the full page as its top edge climbs the screen,
 * and folds back into the card as its bottom edge leaves. Two scrubbed
 * numbers become transforms only, each on a layer of its own (globals.css,
 * "Night ground"): the fill widens with scaleX, and each corner moves with
 * the fill's edge and shrinks with the card. The card's inset is where the
 * CSS puts the corners; it and the width are measured on every refresh.
 * Returns the cleanup for the inline styles.
 */
function sheet(el: HTMLElement) {
  const fill = el.querySelector<HTMLElement>("[data-sheet-fill]");
  const corners = Array.from(el.querySelectorAll<HTMLElement>("[data-sheet-corner]"));
  if (!fill || corners.length === 0) return;

  const state = { open: 0, close: 0 };
  let width = 1;
  let edge = 0;
  const measure = () => {
    width = el.clientWidth || 1;
    edge = corners.find((c) => c.dataset.sheetCorner === "tl")?.offsetLeft ?? 0;
  };
  const apply = () => {
    // 1 is the card, 0 the full page with square corners.
    const card = Math.max(1 - state.open, state.close);
    const shift = (1 - card) * edge;
    fill.style.transform = `scaleX(${1 - (2 * card * edge) / width})`;
    for (const corner of corners) {
      const out = corner.dataset.sheetCorner?.endsWith("l") ? -shift : shift;
      corner.style.transform = `translateX(${out}px) scale(${card})`;
    }
  };

  // The corners round the card from here on.
  fill.style.borderRadius = "0px";
  measure();
  apply();
  const onRefresh = () => {
    measure();
    apply();
  };
  gsap.to(state, {
    open: 1,
    ease: "power1.out",
    onUpdate: apply,
    scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: 0.6, onRefresh },
  });
  gsap.to(state, {
    close: 1,
    ease: "power1.in",
    onUpdate: apply,
    scrollTrigger: { trigger: el, start: "bottom 85%", end: "bottom top", scrub: 0.6 },
  });

  return () => {
    fill.style.removeProperty("transform");
    fill.style.removeProperty("border-radius");
    corners.forEach((corner) => corner.style.removeProperty("transform"));
  };
}

/**
 * The page's scroll choreography, mounted around each page's content (it
 * remounts on navigation with PageTransition, and reverts every tween and
 * ScrollTrigger it made when it unmounts). Markup opts in with attributes,
 * so sections stay Server Components:
 *
 * - `data-split` (see SplitWords): the heading's words rise in, one after
 *   another, when it reaches the screen. `data-split="manual"` is left to
 *   its own component (the hero runs its own intro).
 * - `data-reveal="up" | "fade"`: a rise and fade, or a fade, once.
 * - `data-reveal="stagger"`: the direct children rise in turn
 *   (`data-stagger` seconds apart).
 * - `data-reveal="media"`: a scrubbed unveil: the frame grows from a
 *   touch smaller to its full size as it scrolls in, and a `[data-zoom]`
 *   child settles from a gentle zoom. Reverses on the way up. With a mouse
 *   or trackpad only; on touch screens the frames simply hold still.
 * - `data-reveal="sheet"` (NightGround): the night chapter's ground opens
 *   from a card to the full page as it rises, and folds back into the card
 *   as it leaves. Scrubbed, transforms only (see `sheet` above).
 * - `data-reveal="ink"` (see InkText): the paragraph's words light up one
 *   after another as it scrolls through, and dim again on the way back.
 *
 * `data-delay` (seconds) offsets a one-shot reveal. Content added after
 * mount (a filtered grid, a form's confirmation) is picked up too, and any
 * change in the page's height re-measures every trigger. With reduced
 * motion, or when the boot script did not mark the page as animated,
 * everything is settled at once and nothing is created.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    if (motionDisabled()) {
      root.querySelectorAll(SELECTOR).forEach((el) => el.classList.add("is-in"));
      return;
    }
    document.documentElement.classList.add("motion-ready");

    const ctx = gsap.context(() => {}, root);
    const seen = new WeakSet<Element>();
    const fine = window.matchMedia(FINE_POINTER).matches;

    const reveal = (el: HTMLElement): (() => void) | void => {
      const delay = Number(el.dataset.delay ?? 0) || 0;
      const trigger = { trigger: el, start: START, once: true };

      if (el.hasAttribute("data-split")) {
        if (el.dataset.split === "manual") return;
        const words = el.querySelectorAll<HTMLElement>(".split-word > span");
        if (words.length === 0) return settle(el);
        gsap.to(words, {
          y: 0,
          duration: 1.15,
          delay,
          stagger: Math.min(0.06, 0.5 / words.length),
          scrollTrigger: trigger,
          onComplete: () => settle(el, words),
        });
        return;
      }

      switch (el.dataset.reveal) {
        case "up":
          gsap.to(el, { opacity: 1, y: 0, duration: 1.1, delay, scrollTrigger: trigger, onComplete: () => settle(el) });
          break;
        case "fade":
          gsap.to(el, {
            opacity: 1,
            duration: 1.2,
            delay,
            ease: "power2.out",
            scrollTrigger: trigger,
            onComplete: () => settle(el),
          });
          break;
        case "stagger": {
          const kids = Array.from(el.children);
          gsap.to(kids, {
            opacity: 1,
            y: 0,
            duration: 1,
            delay,
            stagger: Number(el.dataset.stagger ?? 0.08) || 0.08,
            scrollTrigger: trigger,
            onComplete: () => settle(el, kids),
          });
          break;
        }
        case "media": {
          // Transforms only, which the compositor moves without repainting
          // (the clip-path this replaced repainted the whole frame, film and
          // all, on every frame of the scroll). Touch screens skip it: the
          // frames hold still there and scrolling stays native and light.
          if (!fine) {
            settle(el);
            break;
          }
          gsap.fromTo(
            el,
            { scale: 0.92, transformOrigin: "50% 100%" },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 98%", end: "top 42%", scrub: 0.6 },
            },
          );
          const zoom = el.querySelector<HTMLElement>("[data-zoom]");
          if (zoom) {
            gsap.fromTo(
              zoom,
              { scale: 1.12 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: 0.6 },
              },
            );
          }
          break;
        }
        case "sheet":
          return sheet(el);
        case "ink":
          gsap.fromTo(
            el.querySelectorAll(".ink-word"),
            { opacity: 0.4 },
            {
              opacity: 1,
              duration: 0.6,
              stagger: 0.12,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
            },
          );
          break;
      }
    };

    const setup = (el: HTMLElement) => {
      if (seen.has(el)) return;
      seen.add(el);
      ctx.add(() => reveal(el));
    };
    const scan = (node: Element) => {
      if (node.matches(SELECTOR)) setup(node as HTMLElement);
      node.querySelectorAll<HTMLElement>(SELECTOR).forEach(setup);
    };

    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    };

    scan(root);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node);
        });
      }
    });
    mutations.observe(root, { childList: true, subtree: true });

    const resize = new ResizeObserver(refresh);
    resize.observe(root);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      window.clearTimeout(timer);
      mutations.disconnect();
      resize.disconnect();
      ctx.revert();
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
