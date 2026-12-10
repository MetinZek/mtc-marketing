"use client";

import { useRef, useState } from "react";
import { productsIn, type CategoryId } from "../_data/menu";
import type { TablePhysics } from "../_lib/table-physics";
import { summarize, trayStore } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";
import { Picker } from "./Picker";
import { Receipt } from "./Receipt";
import { TrayTable } from "./TrayTable";

function pick(category: CategoryId) {
  const list = productsIn(category);
  return list[Math.floor(Math.random() * list.length)]?.id ?? "";
}

/**
 * "Ndërto tabakanë tënde": pick dishes on the left, watch them land on the
 * tray in the middle, read the bill on the right. Everything talks through
 * the tray store, so the menu further down can drop dishes here too.
 */
export function TrayBuilder() {
  const physicsRef = useRef<TablePhysics | null>(null);
  const items = useTray();
  const [sharing, setSharing] = useState(false);

  async function share() {
    const physics = physicsRef.current;
    if (!physics || !items.length) return;
    setSharing(true);
    try {
      const { drawTrayImage, shareTrayImage } = await import("../_lib/share-image");
      const { total, count } = summarize(items);
      const blob = await drawTrayImage(physics.snapshot(), total, count);
      await shareTrayImage(blob);
    } catch {
      // Nothing to tell the user beyond the button coming back.
    } finally {
      setSharing(false);
    }
  }

  function surprise() {
    trayStore.add([pick("pjatat"), pick("boxes"), pick("salcat")], "surprise");
  }

  const empty = items.length === 0;

  return (
    <div className="hk-builder">
      <div className="hk-builder-picker">
        <Picker />
      </div>

      <div className="hk-builder-table">
        <TrayTable physicsRef={physicsRef} />
      </div>

      <div className="hk-builder-tools">
        <button type="button" className="hk-chip" onClick={surprise}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="8.5" cy="8.5" r="1.6" fill="currentColor" />
            <circle cx="15.5" cy="15.5" r="1.6" fill="currentColor" />
            <circle cx="12" cy="12" r="1.6" fill="currentColor" />
          </svg>
          Më surprizo
        </button>
        <button type="button" className="hk-chip" onClick={() => trayStore.requestShake()} disabled={empty}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8c2-2 4 2 6 0s4 2 6 0 4 2 4 2M4 16c2-2 4 2 6 0s4 2 6 0 4 2 4 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Shkunde
        </button>
        <button type="button" className="hk-chip" onClick={() => trayStore.requestClear()} disabled={empty}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Pastro tabakanë
        </button>
        <p className="ml-auto hidden text-[13px] text-white/55 md:block">Tërhiqe · hidhe · prek dy herë për ta hequr</p>
      </div>

      <div className="hk-builder-receipt">
        <Receipt onShare={share} sharing={sharing} />
      </div>
    </div>
  );
}
