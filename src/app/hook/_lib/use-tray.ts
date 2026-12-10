"use client";

import { useSyncExternalStore } from "react";
import { trayStore } from "./tray-store";

/** The current tray, re-rendering whenever something goes on or comes off. */
export function useTray() {
  return useSyncExternalStore(trayStore.subscribe, trayStore.getSnapshot, trayStore.getServerSnapshot);
}
