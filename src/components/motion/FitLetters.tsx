"use client";

import { Fragment, useEffect, useRef, type RefObject } from "react";
import { motionDisabled } from "@/lib/gsap";

/** Lines stay whole from here up; below it the words wrap. Matches the
 * `.fit-line` rule in globals.css. */
const WIDE_QUERY = "(min-width: 768px)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Display type as one box per letter (`.fit-char`), grouped in words that
 * never break and lines that stay whole on wide screens. Hidden from
 * assistive technology: the caller puts the real text beside it (an
 * sr-only copy, or an aria-label on the link around it).
 */
export function Letters({ lines }: { lines: string[] }) {
  return lines.map((line, li) => (
    <Fragment key={li}>
      <span className="fit-line">
        {line.split(" ").map((word, wi, all) => (
          <Fragment key={wi}>
            <span className="fit-word">
              {Array.from(word).map((char, ci) => (
                <span key={ci} className="fit-char">
                  {char}
                </span>
              ))}
            </span>
            {wi < all.length - 1 && " "}
          </Fragment>
        ))}
      </span>
      {li < lines.length - 1 && " "}
    </Fragment>
  ));
}

/**
 * Fits `Letters` (the `.fit-char` boxes inside `el`) to the width of `box`
 * and returns the fitted size in px, or 0 when there is nothing to fit.
 * `wide` (from 768px up, WIDE_QUERY): the widest line spans the box, up to
 * `max`. Below that, where words wrap, the longest word does; with
 * `narrowLines` the words instead take the largest size at which they wrap
 * into that many lines or fewer, so a short headline of short words doesn't
 * stack one word per line. Measured at rest weight and a 100px size, then
 * scaled.
 *
 * Each letter also keeps its rest width (in em, so it scales with the
 * fit): a thinner Inter letter is a narrower one, so without this every
 * change of weight (useLetterWeights) would nudge its neighbours and slide
 * the centred lines from side to side.
 *
 * Self-contained on purpose: no imports, no names from outside, no syntax a
 * build could turn into a helper call. FitNow also runs it from its source
 * text, as an inline script, before the page's first paint.
 */
export function fitLetters(box: HTMLElement, el: HTMLElement, wide: boolean, max: number, narrowLines = 0): number {
  const available = box.clientWidth;
  if (!available) return 0;
  const chars = el.querySelectorAll<HTMLElement>(".fit-char");
  for (let i = 0; i < chars.length; i++) {
    chars[i]!.style.removeProperty("font-weight");
    chars[i]!.style.removeProperty("width");
  }
  el.style.fontSize = "100px";
  const rest: number[] = [];
  for (let i = 0; i < chars.length; i++) rest.push(chars[i]!.getBoundingClientRect().width);
  for (let i = 0; i < chars.length; i++) chars[i]!.style.width = (rest[i]! / 100).toFixed(4) + "em";

  let fitted = 0;
  if (wide) {
    const lines = el.querySelectorAll<HTMLElement>(".fit-line");
    let widest = 0;
    for (let i = 0; i < lines.length; i++) widest = Math.max(widest, lines[i]!.getBoundingClientRect().width);
    if (widest > 0) fitted = Math.min((100 * available) / widest, max);
  } else {
    // All the words on one line for a moment: their widths, and the space
    // between two of them, in a single read.
    const words = el.querySelectorAll<HTMLElement>(".fit-word");
    el.style.whiteSpace = "nowrap";
    const boxes: DOMRect[] = [];
    for (let i = 0; i < words.length; i++) boxes.push(words[i]!.getBoundingClientRect());
    el.style.removeProperty("white-space");
    const widths: number[] = [];
    let widest = 0;
    for (let i = 0; i < boxes.length; i++) {
      widths.push(boxes[i]!.width);
      widest = Math.max(widest, boxes[i]!.width);
    }
    if (widest > 0) {
      fitted = Math.min((100 * available) / widest, max);
      const space = boxes.length > 1 ? Math.max(0, boxes[1]!.left - boxes[0]!.right) : 0;
      // How many lines the words wrap into at `px`, from their widths at
      // 100px, so the search below costs no layout.
      const linesAt = (px: number) => {
        const k = px / 100;
        let rows = 1;
        let x = 0;
        for (let i = 0; i < widths.length; i++) {
          const w = widths[i]!;
          if (x > 0 && x + (space + w) * k > available) {
            rows++;
            x = w * k;
          } else {
            x += (x > 0 ? space + w : w) * k;
          }
        }
        return rows;
      };
      if (narrowLines > 0 && linesAt(fitted) > narrowLines) {
        let low = 0;
        let high = fitted;
        for (let i = 0; i < 20; i++) {
          const mid = (low + high) / 2;
          if (linesAt(mid) <= narrowLines) low = mid;
          else high = mid;
        }
        fitted = low;
      }
    }
  }
  if (!(fitted > 0)) {
    el.style.removeProperty("font-size");
    return 0;
  }
  const size = fitted * 0.995;
  el.style.fontSize = size.toFixed(2) + "px";
  return size;
}

type FitOptions = { maxWide: number; maxNarrow: number; narrowLines?: number };

/**
 * Keeps `Letters` in `visual` fitted to `box` (fitLetters): re-fitted when
 * the box's width changes, the breakpoint is crossed or the fonts arrive.
 * The CSS size is the first frame without scripts; FitNow fits earlier
 * still, before the first paint. Returns the fitted size in px.
 */
export function useFitLetters(
  box: RefObject<HTMLElement | null>,
  visual: RefObject<HTMLElement | null>,
  { maxWide, maxNarrow, narrowLines = 0 }: FitOptions,
) {
  const size = useRef(0);

  useEffect(() => {
    const boxEl = box.current;
    const el = visual.current;
    if (!boxEl || !el) return;
    const wide = window.matchMedia(WIDE_QUERY);
    const fit = () => {
      const fitted = fitLetters(boxEl, el, wide.matches, wide.matches ? maxWide : maxNarrow, narrowLines);
      if (fitted) size.current = fitted;
    };

    let lastWidth = -1;
    const onResize = () => {
      if (boxEl.clientWidth === lastWidth) return;
      lastWidth = boxEl.clientWidth;
      fit();
    };
    onResize();
    const ro = new ResizeObserver(onResize);
    ro.observe(boxEl);
    wide.addEventListener("change", fit);
    document.fonts?.ready.then(fit).catch(() => {});

    return () => {
      ro.disconnect();
      wide.removeEventListener("change", fit);
      el.style.removeProperty("font-size");
      el.querySelectorAll<HTMLElement>(".fit-char").forEach((c) => c.style.removeProperty("width"));
    };
  }, [box, visual, maxWide, maxNarrow, narrowLines]);

  return size;
}

/**
 * Fits the headline `of` (an element id; its letters are the `[data-fit]`
 * element inside it) while the page is still arriving: an inline script
 * runs fitLetters as soon as it is parsed, before the first paint, and
 * again the moment the fonts are in. Put it after the headline, at the end
 * of the block whose layout the headline's size moves: the browser may
 * paint while a script runs, and a block painted half-parsed moves when
 * the rest arrives (itself a layout shift).
 *
 * Without it the first frames show the CSS size, which only matches the fit
 * in Inter. Where Inter is still on its way (a first visit) the stand-in
 * face can be much wider (phones and computers without Arial), the words
 * wrap into more lines, and when the scripts fit the headline everything
 * around it jumps: a layout shift of about 0.11 on PageSpeed's phone. Fitted
 * here, the lines are right from the first frame; useFitLetters later
 * measures the same and changes nothing, and the arrival of the real face
 * only moves things by the small difference between the two faces' fits.
 *
 * The script runs once, from the server's HTML; React renders it as an
 * inert text block in the browser, as MotionBoot does with its own.
 */
export function FitNow({ of, maxWide, maxNarrow, narrowLines = 0 }: FitOptions & { of: string }) {
  const code =
    `(function(f){var b=document.getElementById(${JSON.stringify(of)}),v=b&&b.querySelector("[data-fit]");` +
    `if(!v)return;var go=function(){var w=matchMedia(${JSON.stringify(WIDE_QUERY)}).matches;` +
    `f(b,v,w,w?${maxWide}:${maxNarrow},${narrowLines})};go();` +
    `if(document.fonts)document.fonts.ready.then(go)})(${fitLetters.toString()})`;
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}

type WeightOptions = {
  /** Letter weight at rest and right under the point. */
  rest?: number;
  near?: number;
  /** How far the point's pull reaches, in multiples of the font size. */
  reach?: number;
};

/**
 * The weights a letter passes through, in steps of this much. Every new
 * weight is a new instance of the font for the browser to build and shape,
 * and an unrounded weight is new on almost every frame: that cost more
 * main-thread time than the rest of the effect together.
 * Steps of 25 (29 weights from 200 to 900) are cached after the first pass
 * and still read as a smooth change at display size.
 */
const STEP = 25;

type Point = { x: number; y: number };
/** Where the letters' centres lie, within the text box. */
type Span = { left: number; right: number; top: number; bottom: number };
/** The point the letters thin toward, in the text box's own coordinates,
 * or null for none. Gets the text box (in the viewport), the letters' span
 * and how far the pull reaches, in px. */
type Locate = (box: DOMRect, span: Span, pull: number) => Point | null;

/**
 * What the pointer effect (useLetterWeights) and the wave (useLetterWave)
 * share: the letters (`.fit-char` inside `text`), where each one sits in
 * the text, and their weights on Inter's weight axis, which drop toward
 * `near` close to a point and stay at `rest` out of its reach.
 *
 * The letters keep their widths (useFitLetters), so where each one sits is
 * measured once and again only when the fit changes or the real font
 * arrives; a frame reads the text's box alone and writes only the weights
 * that changed, in steps of STEP.
 */
function letterWeights(text: HTMLElement, size: RefObject<number>, rest: number, near: number, reach: number) {
  const chars = Array.from(text.querySelectorAll<HTMLElement>(".fit-char"));
  const weights = chars.map(() => rest);

  // Each letter's centre within the text box, without the intro's lift
  // (its own translate), where they lie together, and the fit they were
  // measured at.
  let centres: Point[] = [];
  const span: Span = { left: 0, right: 0, top: 0, bottom: 0 };
  let measuredAt = { size: -1, width: -1 };
  const measure = (box: DOMRect) => {
    centres = chars.map((c) => {
      const r = c.getBoundingClientRect();
      const lift = getComputedStyle(c).transform;
      const m = lift && lift !== "none" ? new DOMMatrixReadOnly(lift) : null;
      return { x: r.left + r.width / 2 - (m?.e ?? 0) - box.left, y: r.top + r.height / 2 - (m?.f ?? 0) - box.top };
    });
    span.left = Math.min(...centres.map((c) => c.x));
    span.right = Math.max(...centres.map((c) => c.x));
    span.top = Math.min(...centres.map((c) => c.y));
    span.bottom = Math.max(...centres.map((c) => c.y));
    measuredAt = { size: size.current, width: box.width };
  };
  // The real font changes every letter's width, even where the fit doesn't change size.
  document.fonts?.ready
    .then(() => {
      measuredAt = { size: -1, width: -1 };
    })
    .catch(() => {});

  return {
    count: chars.length,
    /**
     * One frame: every weight moves `ease` of the way (1: all of it) to
     * where the point from `locate` pulls it. True while any letter is
     * still on its way.
     */
    frame(locate: Locate, ease: number) {
      const box = text.getBoundingClientRect();
      if (measuredAt.size !== size.current || Math.abs(measuredAt.width - box.width) > 0.5) measure(box);
      const pull = (size.current || 100) * reach;
      const point = locate(box, span, pull);
      let busy = false;
      chars.forEach((char, i) => {
        const c = centres[i]!;
        const t = point ? Math.max(0, 1 - Math.hypot(point.x - c.x, point.y - c.y) / pull) : 0;
        const target = rest - (rest - near) * t * t * (3 - 2 * t);
        let weight = weights[i]! + (target - weights[i]!) * ease;
        if (Math.abs(target - weight) < 0.6) weight = target;
        else busy = true;
        weights[i] = weight;
        const stepped = Math.round(weight / STEP) * STEP;
        const value = stepped === rest ? "" : String(stepped);
        if (char.style.fontWeight !== value) char.style.fontWeight = value;
      });
      return busy;
    },
    /** Every letter back to the weight its CSS gives it. */
    release() {
      chars.forEach((c) => c.style.removeProperty("font-weight"));
    },
  };
}

/**
 * Letters (`.fit-char` inside `text`) thin out near the pointer while it
 * is over `area` and fill back in as it moves on; they settle back when it
 * leaves. The footer's sign-off.
 *
 * With a mouse or trackpad only: on touch screens, and with reduced
 * motion, the letters keep their weight. The loop stops whenever nothing
 * is moving.
 */
export function useLetterWeights(
  area: RefObject<HTMLElement | null>,
  text: RefObject<HTMLElement | null>,
  size: RefObject<number>,
  { rest = 900, near = 200, reach = 4.2 }: WeightOptions = {},
) {
  useEffect(() => {
    const areaEl = area.current;
    const textEl = text.current;
    if (!areaEl || !textEl || motionDisabled() || !window.matchMedia(FINE_POINTER).matches) return;
    const letters = letterWeights(textEl, size, rest, near, reach);
    if (letters.count === 0) return;

    const pointer = { x: 0, y: 0, active: false };
    const locate: Locate = (box) => (pointer.active ? { x: pointer.x - box.left, y: pointer.y - box.top } : null);
    let frame = 0;
    let running = false;

    const step = () => {
      if (letters.frame(locate, 0.16)) frame = requestAnimationFrame(step);
      else running = false;
    };
    const kick = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      kick();
    };
    const onLeave = () => {
      pointer.active = false;
      kick();
    };
    // The page can scroll under a resting pointer.
    const onScroll = () => pointer.active && kick();
    const onVisibility = () => document.hidden && onLeave();
    areaEl.addEventListener("pointermove", onMove, { passive: true });
    areaEl.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      areaEl.removeEventListener("pointermove", onMove);
      areaEl.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      letters.release();
    };
  }, [area, text, size, rest, near, reach]);
}

type WaveOptions = WeightOptions & {
  /** Seconds the wave takes to cross the text. */
  pass?: number;
  /** Seconds at rest between passes. */
  pause?: number;
  /** Seconds before the first pass, so the headline's intro plays first. */
  delay?: number;
};

/**
 * Letters (`.fit-char` inside `text`) thin out in a wave that plays by
 * itself: a point crosses the text at an even pace, from the start of its
 * first line to the end of its last, and the letters near it thin out and
 * fill back in behind it; after a short rest at full weight it comes back
 * the same way, and so on. The hero's headline. Nothing follows the
 * pointer.
 *
 * Kept light:
 * - frames run only during a pass, and only while the text is on screen
 *   (a hidden tab gets none); between passes a timer waits;
 * - frames at least 12 ms apart, so screens faster than 60 Hz (120 Hz and
 *   up) only draw it on about every other frame;
 * - each weight follows the point directly, so every letter is back at
 *   rest the moment a pass ends.
 *
 * With a mouse or trackpad (computers) only: on touch screens, and with
 * reduced motion, the letters keep their weight. (A drift that played the
 * effect by itself on phones, before the letters kept their widths and
 * their weights went in steps, restyled the headline on every frame: it
 * cost more than anything else on the page there and fought the scroll.)
 */
export function useLetterWave(
  text: RefObject<HTMLElement | null>,
  size: RefObject<number>,
  { rest = 900, near = 200, reach = 2.4, pass = 3.2, pause = 0.8, delay = 2 }: WaveOptions = {},
) {
  useEffect(() => {
    const textEl = text.current;
    if (!textEl || motionDisabled() || !window.matchMedia(FINE_POINTER).matches) return;
    const letters = letterWeights(textEl, size, rest, near, reach);
    if (letters.count === 0) return;

    let passes = 0;
    /** Seconds into the pass; -1 between passes. */
    let into = -1;
    /** The last frame's time; 0 before the first frame of a run. */
    let last = 0;
    let frame = 0;
    let timer = 0;

    // A pass starts and ends a whole reach away from the nearest letter,
    // so every letter is at rest at both ends; the way back retraces it.
    const locate: Locate = (_box, span, pull) => {
      if (into < 0) return null;
      const along = Math.min(into / pass, 1);
      const k = passes % 2 === 0 ? along : 1 - along;
      return {
        x: span.left - pull + (span.right - span.left + 2 * pull) * k,
        y: span.top + (span.bottom - span.top) * k,
      };
    };

    const tick = (now: number) => {
      if (last && now - last < 12) {
        frame = requestAnimationFrame(tick);
        return;
      }
      // After a stall (a busy moment, a hidden tab) carry on rather than jump.
      if (last) into += Math.min(now - last, 100) / 1000;
      last = now;
      letters.frame(locate, 1);
      if (into < pass) {
        frame = requestAnimationFrame(tick);
        return;
      }
      passes++;
      into = -1;
      frame = 0;
      wait();
    };
    const begin = () => {
      timer = 0;
      into = 0;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const wait = () => {
      timer = window.setTimeout(begin, (passes === 0 ? delay : pause) * 1000);
    };
    const start = () => {
      if (frame || timer) return;
      if (into < 0) return wait();
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = 0;
      timer = 0;
    };

    const seen = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1]?.isIntersecting) start();
      else stop();
    });
    seen.observe(textEl);

    return () => {
      seen.disconnect();
      stop();
      letters.release();
    };
  }, [text, size, rest, near, reach, pass, pause, delay]);
}
