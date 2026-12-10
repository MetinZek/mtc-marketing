"use client";

import { useEffect, useState } from "react";
import { productById } from "../_data/menu";
import { summarize, trayStore } from "../_lib/tray-store";

type Toast = { id: number; text: string; link?: { label: string; href: string } };

/** Little notes: what went on the tray from the menu, a full tray, and a few prizes. */
export function TrayToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const prizes = new Set<string>();
    const timers = new Set<number>();
    let next = 0;
    const push = (text: string, link?: Toast["link"]) => {
      next += 1;
      const toast = { id: next, text, link };
      setToasts((list) => [...list.slice(-2), toast]);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        setToasts((list) => list.filter((t) => t.id !== toast.id));
      }, 3600);
      timers.add(timer);
    };
    const prize = (key: string, text: string) => {
      if (prizes.has(key)) return;
      prizes.add(key);
      push(text);
    };
    const off = trayStore.on((event) => {
      if (event.type === "full") {
        push("Tabakaja u mbush! Porosite këtë, pastaj nis një tjetër.");
        return;
      }
      if (event.type !== "added") return;
      // The builder shows its own drops; everything added from elsewhere on the page gets a note.
      if (event.source === "menu" || event.source === "offer" || event.source === "hero") {
        const names = event.items.map((item) => productById[item.id]?.name).filter(Boolean);
        push(`U shtua në tabaka: ${names.join(", ")}`, { label: "Shiko tabakanë", href: "#ndertuesi" });
      }
      const all = trayStore.getSnapshot();
      const sauces = all.filter((item) => productById[item.id]?.category === "salcat").length;
      const boxes = new Set(all.filter((item) => productById[item.id]?.category === "boxes").map((item) => item.id));
      if (sauces >= 3) prize("sauces", "Mbret i salcave! 👑");
      if (boxes.size >= 5) prize("boxes", "Të pesë box-et në një tabaka. Respekt! 📦");
      if (summarize(all).total >= 3000) prize("party", "Kjo po bëhet festë! 🎉");
    });
    return () => {
      off();
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="hk-toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className="hk-toast">
          <span>{toast.text}</span>
          {toast.link ? (
            <a href={toast.link.href} className="font-semibold text-amber underline-offset-2 hover:underline">
              {toast.link.label}
            </a>
          ) : null}
        </div>
      ))}
    </div>
  );
}
