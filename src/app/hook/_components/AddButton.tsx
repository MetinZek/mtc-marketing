"use client";

import { trayStore, type AddSource } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";

/** "+ Shto në tabaka" for the menu and the offers: drops the dish on the builder tray. */
export function AddButton({
  ids,
  label = "Shto në tabaka",
  source = "menu",
  className = "hk-add",
}: {
  ids: string | string[];
  label?: string;
  source?: AddSource;
  className?: string;
}) {
  const items = useTray();
  const list = Array.isArray(ids) ? ids : [ids];
  const count = list.length === 1 ? items.filter((item) => item.id === list[0]).length : 0;
  return (
    <button type="button" className={className} onClick={() => trayStore.add(list, source)}>
      <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0">
        <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span>{label}</span>
      {count > 0 ? (
        <span className="hk-add-count">
          <span className="sr-only">, në tabaka: </span>
          {count}
        </span>
      ) : null}
    </button>
  );
}
