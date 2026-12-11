"use client";

import { useEffect, useRef, useState } from "react";
import { euro } from "../_data/venue";

/** A price that counts up or down to its new value instead of jumping. */
export function RollingPrice({ cents, className }: { cents: number; className?: string }) {
  const [shown, setShown] = useState(cents);
  const current = useRef(cents);

  useEffect(() => {
    const from = current.current;
    if (from === cents) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = cents;
      const raf = requestAnimationFrame(() => setShown(cents));
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 520);
      const eased = 1 - Math.pow(1 - k, 3);
      const value = Math.round(from + (cents - from) * eased);
      current.current = value;
      setShown(value);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cents]);

  return (
    <>
      <span className={className} aria-hidden="true">
        {euro(shown)}
      </span>
      <span className="sr-only" aria-live="polite">
        {euro(cents)}
      </span>
    </>
  );
}
