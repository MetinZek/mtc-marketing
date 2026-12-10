"use client";

import { useEffect, useRef } from "react";
import { productById } from "../_data/menu";
import { trayStore } from "../_lib/tray-store";

type Layer = { id: string; className: string; depth: number; bob: number };

/** The dishes in the opener, back to front. Each one is a button that drops it on the tray. */
const LAYERS: Layer[] = [
  { id: "crispy-shrimp", className: "left-[-4%] top-[6%] w-[46%] rotate-[-9deg]", depth: 0.35, bob: 0 },
  { id: "french-fries", className: "right-[6%] top-[0%] w-[19%] rotate-[7deg]", depth: 0.5, bob: 1.1 },
  { id: "double-fillet", className: "left-[6%] top-[30%] w-[90%] rotate-[-3deg]", depth: 0.8, bob: 0.5 },
  { id: "extra-spicy", className: "left-[2%] bottom-[2%] w-[17%]", depth: 1.1, bob: 1.6 },
  { id: "extra-tartar", className: "right-[3%] bottom-[6%] w-[15%]", depth: 1.25, bob: 2.3 },
];

/**
 * The opener's still life: the dishes float a little, lean with the pointer,
 * and a fishing line with the HOOK hook dangles from the top of the page,
 * swinging after the pointer (a small verlet rope). Tap a dish to drop it
 * on the tray.
 */
export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const hookRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const line = lineRef.current;
    const hook = hookRef.current;
    if (!stage || !line || !hook) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Rope: anchored above the stage, hanging over the fillet.
    const N = 16;
    const box = () => stage.getBoundingClientRect();
    let rect = box();
    const anchor = () => ({ x: rect.width * 0.4, y: -rect.top - window.scrollY - 40 });
    const ropeLength = () => Math.max(160, -anchor().y + rect.height * 0.3);
    const seg = () => ropeLength() / N;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const a = anchor();
      const y = a.y + i * seg();
      return { x: a.x, y, px: a.x, py: y };
    });
    let target: { x: number; y: number } | null = null;
    let running = false;
    let raf = 0;
    let t = 0;

    const draw = () => {
      let d = `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i += 1) {
        const p = pts[i]!;
        const q = pts[i + 1]!;
        d += ` Q${p.x.toFixed(1)} ${p.y.toFixed(1)} ${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2).toFixed(1)}`;
      }
      const end = pts[pts.length - 1]!;
      const before = pts[pts.length - 3]!;
      d += ` L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      line.setAttribute("d", d);
      const angle = (Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI - 90;
      hook.setAttribute("transform", `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
    };

    const step = () => {
      t += 1 / 60;
      const a = anchor();
      const s = seg();
      pts[0]!.x = a.x;
      pts[0]!.y = a.y;
      for (let i = 1; i < pts.length; i += 1) {
        const p = pts[i]!;
        const vx = (p.x - p.px) * 0.982;
        const vy = (p.y - p.py) * 0.982 + 0.45;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy;
      }
      const end = pts[pts.length - 1]!;
      const goal = target ?? { x: a.x + Math.sin(t * 0.9) * rect.width * 0.08, y: a.y + ropeLength() * 0.98 };
      end.x += (goal.x - end.x) * (target ? 0.06 : 0.015);
      end.y += (goal.y - end.y) * (target ? 0.06 : 0.015);
      for (let k = 0; k < 14; k += 1) {
        for (let i = 0; i < N; i += 1) {
          const p = pts[i]!;
          const q = pts[i + 1]!;
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - s) / dist;
          if (i === 0) {
            q.x -= dx * diff;
            q.y -= dy * diff;
          } else {
            p.x += dx * diff * 0.5;
            p.y += dy * diff * 0.5;
            q.x -= dx * diff * 0.5;
            q.y -= dy * diff * 0.5;
          }
        }
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      rect = box();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = y < rect.height + 40 && x > -80 && x < rect.width + 80;
      target = inside ? { x, y: Math.min(y, rect.height * 0.9) } : null;
      stage.style.setProperty("--px", ((x / rect.width - 0.5) * 2).toFixed(3));
      stage.style.setProperty("--py", ((y / rect.height - 0.5) * 2).toFixed(3));
    };
    const onLeave = () => {
      target = null;
    };
    const onScroll = () => {
      rect = box();
    };

    if (reduce) {
      draw();
      return;
    }
    // The line is only drawn on wide screens (see .hk-line), so only run it there.
    const wide = window.matchMedia("(min-width: 1024px)");
    let inView = false;
    const sync = () => {
      const want = inView && wide.matches;
      if (want && !running) {
        running = true;
        rect = box();
        raf = requestAnimationFrame(step);
      } else if (!want && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
    const visibility = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      sync();
    });
    visibility.observe(stage);
    wide.addEventListener("change", sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      visibility.disconnect();
      wide.removeEventListener("change", sync);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className="hk-stage">
      <div className="hk-stage-disc" aria-hidden="true" />
      <div className="hk-stage-ring" aria-hidden="true">
        <svg viewBox="0 0 200 200" className="hk-stage-ring-text">
          <defs>
            <path id="hk-ring" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
          </defs>
          <text>
            <textPath href="#hk-ring">FISH & CHIPS · PRISHTINË · FISH & CHIPS · PRISHTINË ·</textPath>
          </text>
        </svg>
        <span className="hk-stage-ring-price">
          <small>nga</small>€5.90
        </span>
      </div>

      {LAYERS.map((layer) => {
        const product = productById[layer.id];
        if (!product) return null;
        return (
          <div
            key={layer.id}
            className={`hk-layer ${layer.className}`}
            style={{ ["--depth" as string]: layer.depth, ["--bob-delay" as string]: `${-layer.bob}s` }}
          >
            <button
              type="button"
              className="hk-layer-btn"
              aria-label={`Shto ${product.name} në tabaka`}
              onClick={() => trayStore.add(product.id, "hero")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- art-directed cut-out, LCP image for the opener */}
              <img
                src={product.image}
                alt=""
                width={product.imageWidth}
                height={product.imageHeight}
                fetchPriority={layer.id === "double-fillet" ? "high" : "auto"}
                draggable={false}
              />
              <span className="hk-layer-plus" aria-hidden="true">
                +
              </span>
            </button>
          </div>
        );
      })}

      <svg className="hk-line" aria-hidden="true">
        <path ref={lineRef} fill="none" stroke="var(--color-navy)" strokeWidth="1.6" strokeLinecap="round" />
        <g ref={hookRef}>
          <g transform="translate(-27 -6) scale(1)">
            <HookGlyphShape />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** The hook drawn inline in the rope's SVG (same shape as HookGlyph, without its own <svg>). */
function HookGlyphShape() {
  return (
    <>
      <circle cx="27" cy="8" r="5" fill="none" stroke="var(--color-navy)" strokeWidth="4" />
      <path
        d="M27 14 L27 42 C27 60 6 60 6 42 L6 33 L14 41"
        fill="none"
        stroke="var(--color-amber)"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

