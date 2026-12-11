"use client";

import { useSyncExternalStore } from "react";
import { venue } from "../_data/venue";

const WEEKDAY: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

function minutes(hhmm: string) {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function hoursFor(day: number) {
  return venue.hours.find((h) => (h.days as readonly number[]).includes(day));
}

/** Open or closed right now, in Prishtina's time zone, with when that changes. */
export function openStatus(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Belgrade",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const day = WEEKDAY[get("weekday")] ?? 1;
  const now = Number(get("hour")) * 60 + Number(get("minute"));
  const today = hoursFor(day);
  if (today && now >= minutes(today.open) && now < minutes(today.close)) {
    return { open: true, text: `Hapur tani · deri në ${today.close}` };
  }
  if (today && now < minutes(today.open)) {
    return { open: false, text: `Mbyllur tani · hapet sot në ${today.open}` };
  }
  const tomorrow = hoursFor(day === 7 ? 1 : day + 1);
  return { open: false, text: `Mbyllur tani · hapet nesër në ${tomorrow?.open ?? "08:45"}` };
}

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 20_000);
  return () => window.clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

/** "Hapur tani · deri në 22:45", rendered only in the browser (it depends on the clock). */
export function OpenNow({ className = "" }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  if (minute === null) return <span className={`hk-open ${className}`}>Orari i sotëm</span>;
  const status = openStatus(new Date(minute * 60_000));
  return (
    <span className={`hk-open ${className}`} data-open={status.open || undefined}>
      <span className="hk-open-dot" aria-hidden="true" />
      {status.text}
    </span>
  );
}
