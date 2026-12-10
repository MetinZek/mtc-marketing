"use client";

import { useState } from "react";
import { euro, venue } from "../_data/menu";
import { orderText, summarize, trayStore } from "../_lib/tray-store";
import { useTray } from "../_lib/use-tray";
import { Logo } from "./Logo";
import { RollingPrice } from "./RollingPrice";

/** The till slip next to the tray: lines with +/−, savings, the total and how to order. */
export function Receipt({ onShare, sharing }: { onShare: () => void; sharing: boolean }) {
  const items = useTray();
  const { lines, total, saved, count } = summarize(items);
  const [copied, setCopied] = useState(false);

  async function copyOrder() {
    if (!count) return;
    try {
      await navigator.clipboard.writeText(orderText(items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 5000);
    } catch {
      // Clipboard blocked: the receipt is still on screen.
    }
  }

  return (
    <div className="hk-receipt">
      <div className="flex flex-col items-center text-center">
        <Logo className="h-11 w-auto" />
        <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-ink-soft uppercase">
          {venue.street} · {venue.city}
        </p>
        <p className="font-mono text-[11px] tracking-[0.12em] text-ink-soft uppercase">Faturë për qejf · jo fiskale</p>
      </div>

      <div className="hk-rule" />

      {lines.length === 0 ? (
        <p className="py-6 text-center font-mono text-[13px] text-ink-soft">Asgjë ende. Tabakaja po pret.</p>
      ) : (
        <ul className="space-y-2.5 font-mono text-[13.5px]">
          {lines.map((line) => (
            <li key={line.product.id} className="flex items-center gap-2">
              <span className="w-7 shrink-0 tabular-nums">{line.qty}×</span>
              <span className="min-w-0 flex-1 truncate">{line.product.name}</span>
              <span className="tabular-nums">{euro(line.total)}</span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  className="hk-step"
                  aria-label={`Hiq një ${line.product.name}`}
                  onClick={() => trayStore.removeOne(line.product.id)}
                >
                  −
                </button>
                <button
                  type="button"
                  className="hk-step"
                  aria-label={`Shto edhe një ${line.product.name}`}
                  onClick={() => trayStore.add(line.product.id, "picker")}
                >
                  +
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="hk-rule" />

      {saved > 0 ? (
        <p className="flex justify-between font-mono text-[13px] text-ketchup">
          <span>Kursen me ofertat</span>
          <span className="tabular-nums">−{euro(saved)}</span>
        </p>
      ) : null}
      <div className="mt-1 flex items-end justify-between gap-3">
        <span className="font-news text-[22px] leading-none text-navy uppercase">Totali</span>
        <RollingPrice cents={total} className="font-fun text-[clamp(2.1rem,3vw,2.6rem)] leading-none text-navy tabular-nums" />
      </div>
      <p className="mt-1 text-right font-mono text-[11px] text-ink-soft">
        {count} {count === 1 ? "artikull" : "artikuj"} · çmimet si në Wolt
      </p>

      <div className="mt-5 grid gap-2.5">
        <a
          href={venue.wolt}
          target="_blank"
          rel="noopener noreferrer"
          className="hk-btn hk-btn--amber w-full justify-center"
          onClick={copyOrder}
        >
          Porosit në Wolt
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
            <path d="M6 14 14 6M7 6h7v7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
        <div className="grid grid-cols-2 gap-2.5">
          <a href={venue.phoneHref} className="hk-btn hk-btn--ghost-ink justify-center">
            Thirr
          </a>
          <button type="button" className="hk-btn hk-btn--ghost-ink justify-center" onClick={onShare} disabled={!count || sharing}>
            {sharing ? "Po bëhet…" : "Ruaje foto"}
          </button>
        </div>
      </div>
      <p className="mt-3 text-center text-[12px] leading-snug text-ink-soft" aria-live="polite">
        {copied
          ? "Lista u kopjua. Ngjite te shënimi i porosisë në Wolt."
          : "Porosia bëhet në Wolt ose në telefon. Kur shtyp Wolt, ta kopjojmë listën."}
      </p>
    </div>
  );
}
