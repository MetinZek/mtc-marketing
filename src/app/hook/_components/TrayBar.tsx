"use client";

import { useEffect, useState } from "react";
import { euro } from "../_data/menu";
import { summarize } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";

/** Phones: the tray's count and total pinned to the bottom while the builder is off screen. */
export function TrayBar() {
  const items = useTray();
  const { count, total } = summarize(items);
  const [builderInView, setBuilderInView] = useState(false);

  useEffect(() => {
    const builder = document.getElementById("ndertuesi");
    if (!builder) return;
    const observer = new IntersectionObserver(([entry]) => setBuilderInView(!!entry?.isIntersecting), { threshold: 0.12 });
    observer.observe(builder);
    return () => observer.disconnect();
  }, []);

  const show = count > 0 && !builderInView;

  return (
    <div className={`hk-traybar ${show ? "is-shown" : ""}`} aria-hidden={!show}>
      <a href="#ndertuesi" tabIndex={show ? 0 : -1} className="hk-traybar-link">
        <span className="grid size-9 place-items-center rounded-full bg-amber font-fun text-[15px] text-navy">{count}</span>
        <span className="flex-1">
          <span className="block text-[12px] leading-none text-white/60">Tabakaja jote</span>
          <span className="font-fun text-[19px] leading-tight">{euro(total)}</span>
        </span>
        <span className="font-semibold">Shiko →</span>
      </a>
    </div>
  );
}
