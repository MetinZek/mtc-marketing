import { productById, type Product } from "../_data/menu";

/**
 * The tray (the order being built), shared by the builder table, the
 * receipt, the menu's add buttons and the phone bar. Every physical thing
 * on the table is one entry, so two Double Fillets are two entries with
 * their own `uid`. Kept for the tab in sessionStorage so a reload doesn't
 * empty it. Read it with `useTray()`.
 */

/** `k` is the item's place in the batch it arrived with, used to stagger drops. */
export type TrayItem = { uid: string; id: string; k: number };
export type AddSource = "picker" | "menu" | "offer" | "surprise" | "hero";
export type TrayEvent =
  | { type: "added"; items: TrayItem[]; source: AddSource }
  | { type: "full" }
  | { type: "clear-requested" }
  | { type: "shake-requested" };

/** More than this and the tray gets too crowded to play with. */
export const MAX_ITEMS = 16;
const STORAGE_KEY = "hook-tray-v1";
const EMPTY: TrayItem[] = [];

let items: TrayItem[] = EMPTY;
let loaded = false;
let counter = 0;
const listeners = new Set<() => void>();
const eventListeners = new Set<(event: TrayEvent) => void>();

function nextUid() {
  counter += 1;
  return `t${Date.now().toString(36)}${counter}`;
}

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items.map((item) => item.id)));
  } catch {
    // Private mode or storage full: the tray simply won't survive a reload.
  }
}

function commit(next: TrayItem[]) {
  items = next;
  persist();
  for (const listener of listeners) listener();
}

function emit(event: TrayEvent) {
  for (const listener of eventListeners) listener(event);
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(ids) && ids.length) {
      items = ids
        .filter((id): id is string => typeof id === "string" && id in productById)
        .slice(0, MAX_ITEMS)
        .map((id, k) => ({ uid: nextUid(), id, k }));
      queueMicrotask(() => {
        for (const listener of listeners) listener();
      });
    }
  } catch {
    // Unreadable storage: start empty.
  }
}

export const trayStore = {
  subscribe(listener: () => void) {
    load();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => items,
  getServerSnapshot: () => EMPTY,

  /** Adds as many of `ids` as fit; returns how many went in. */
  add(ids: string | string[], source: AddSource = "picker") {
    const wanted = (Array.isArray(ids) ? ids : [ids]).filter((id) => id in productById);
    const room = Math.max(0, MAX_ITEMS - items.length);
    const added = wanted.slice(0, room).map((id, k) => ({ uid: nextUid(), id, k }));
    if (added.length) {
      commit([...items, ...added]);
      emit({ type: "added", items: added, source });
    }
    if (added.length < wanted.length) emit({ type: "full" });
    return added.length;
  },
  remove(uid: string) {
    if (!items.some((item) => item.uid === uid)) return;
    commit(items.filter((item) => item.uid !== uid));
  },
  /** Takes off the most recently added one of this dish. */
  removeOne(id: string) {
    for (let i = items.length - 1; i >= 0; i -= 1) {
      if (items[i]?.id === id) {
        commit([...items.slice(0, i), ...items.slice(i + 1)]);
        return;
      }
    }
  },
  clear() {
    if (items.length) commit(EMPTY);
  },
  /** Asks the table to tip everything off (it calls `clear()` when done). */
  requestClear() {
    if (items.length) emit({ type: "clear-requested" });
  },
  requestShake() {
    emit({ type: "shake-requested" });
  },
  on(listener: (event: TrayEvent) => void) {
    eventListeners.add(listener);
    return () => {
      eventListeners.delete(listener);
    };
  },
};

export type TrayLine = { product: Product; qty: number; total: number; saved: number };

/** The tray grouped into receipt lines, in the order dishes first went in. */
export function summarize(list: TrayItem[]) {
  const lines = new Map<string, TrayLine>();
  for (const item of list) {
    const product = productById[item.id];
    if (!product) continue;
    const line = lines.get(product.id) ?? { product, qty: 0, total: 0, saved: 0 };
    line.qty += 1;
    line.total += product.price;
    line.saved += product.was ? product.was - product.price : 0;
    lines.set(product.id, line);
  }
  const all = [...lines.values()];
  return {
    lines: all,
    count: list.length,
    total: all.reduce((sum, line) => sum + line.total, 0),
    saved: all.reduce((sum, line) => sum + line.saved, 0),
  };
}

/** Plain-text order, for the clipboard (to paste in Wolt's note or a message). */
export function orderText(list: TrayItem[]) {
  const { lines, total } = summarize(list);
  const rows = lines.map((line) => `${line.qty}× ${line.product.name} — €${(line.total / 100).toFixed(2)}`);
  return ["Porosia ime te HOOK Fish & Chips:", ...rows, `Totali: €${(total / 100).toFixed(2)}`].join("\n");
}
