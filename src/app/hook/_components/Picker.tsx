"use client";

import { useState } from "react";
import { categories, euro, productsIn, type CategoryId } from "../_data/menu";
import { trayStore } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";

/** The builder's menu: four tabs, one button per dish; each press drops one on the tray. */
export function Picker() {
  const [category, setCategory] = useState<CategoryId>("pjatat");
  const items = useTray();
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.id, (counts.get(item.id) ?? 0) + 1);

  return (
    <div className="hk-picker">
      <div role="tablist" aria-label="Kategoritë e menusë" className="hk-tabs">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={`hk-tab-${c.id}`}
            aria-selected={c.id === category}
            aria-controls="hk-picker-panel"
            className="hk-tab"
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div id="hk-picker-panel" role="tabpanel" aria-labelledby={`hk-tab-${category}`} className="hk-picks">
        {productsIn(category).map((p) => {
          const count = counts.get(p.id) ?? 0;
          return (
            <button key={p.id} type="button" className="hk-pick" onClick={() => trayStore.add(p.id, "picker")}>
              <span className="hk-pick-img">
                {/* eslint-disable-next-line @next/next/no-img-element -- small cut-out, already sized */}
                <img src={p.image} alt="" loading="lazy" />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="sr-only">Shto </span>
                <span className="block truncate text-[15px] leading-tight font-semibold">{p.name}</span>
                <span className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-fun text-[15px] text-amber">{euro(p.price)}</span>
                  {p.was ? <s className="text-[12px] text-white/45">{euro(p.was)}</s> : null}
                </span>
              </span>
              <span className="hk-pick-plus" aria-hidden="true">
                <svg viewBox="0 0 20 20">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                </svg>
              </span>
              {count > 0 ? (
                <span className="hk-pick-count">
                  <span className="sr-only">, në tabaka: </span>
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
