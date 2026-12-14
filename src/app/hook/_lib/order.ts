import { deals, pickById, TRAYS, type PieceKind, type SauceId } from "../_data/menu";
import { euro } from "../_data/venue";
import type { Item } from "./packing";

export type ReceiptLine = { key: string; label: string; detail?: string; qty: number; cents: number };
export type ReceiptGroup = { id: string; label: string; lines: ReceiptLine[] };

const MAINS: PieceKind[] = ["fillet", "fingers", "nuggets", "crispy", "grilled"];
const SIDES: PieceKind[] = ["fries", ...TRAYS, "rings", "lemon"];
const DIPS: SauceId[] = ["tartar", "spicy", "chilli", "ketchup", "mayo"];

/** A burger's name, what's in it and its price. */
export function burgerLine(item: Item) {
  const layers = item.layers ?? [];
  const fish = layers.filter((l) => l.kind === "fish").length;
  const parts = layers
    .filter((l) => l.kind !== "bun" && l.kind !== "crown" && l.kind !== "fish")
    .map((l) => (l.kind === "sauce" ? pickById[l.sauce!].name : pickById[l.kind as "cheese"].name).toLowerCase());
  const cents = layers.reduce((s, l) => s + (l.kind === "sauce" || l.kind === "crown" ? 0 : pickById[l.kind].price), 0);
  const label =
    fish === 0
      ? "Burger pa peshk"
      : fish === 1
        ? "Fish Burger"
        : fish === 2
          ? "Double Fish Burger"
          : `Fish Burger me ${fish} peshq`;
  return { label, detail: parts.length ? parts.join(" · ") : undefined, cents };
}

/** The receipt: what's in the box by kind, the total and what HOOK's deals took off. */
export function receipt(items: Item[]) {
  const count = new Map<string, number>();
  for (const it of items) {
    const k = it.kind === "dip" ? `dip:${it.sauce}` : it.kind;
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  const portion = (k: PieceKind): ReceiptLine[] => {
    const qty = count.get(k) ?? 0;
    if (!qty) return [];
    const p = pickById[k];
    return [{ key: k, label: p.name, detail: p.note, qty, cents: p.price * qty }];
  };
  const groups: ReceiptGroup[] = [
    { id: "peshk", label: "Peshk & karkaleca", lines: MAINS.flatMap(portion) },
    {
      id: "burger",
      label: "Burger",
      lines: items.filter((it) => it.kind === "burger").map((it) => ({ key: `b${it.uid}`, qty: 1, ...burgerLine(it) })),
    },
    { id: "anash", label: "Anash", lines: SIDES.flatMap(portion) },
    {
      id: "salca",
      label: "Salca",
      lines: DIPS.flatMap((s) => {
        const qty = count.get(`dip:${s}`) ?? 0;
        return qty ? [{ key: `dip:${s}`, label: pickById[s].name, qty, cents: pickById[s].price * qty }] : [];
      }),
    },
  ].filter((g) => g.lines.length > 0);

  const subtotal = groups.reduce((s, g) => s + g.lines.reduce((t, l) => t + l.cents, 0), 0);

  // HOOK's deals, as many times as the box holds them.
  const have: Record<string, number> = {
    ...Object.fromEntries(count),
    dip: items.filter((it) => it.kind === "dip").length,
  };
  const applied: { name: string; times: number; saved: number }[] = [];
  for (const d of deals) {
    const parts = Object.entries(d.needs) as [PieceKind | "dip", number][];
    const times = Math.min(...parts.map(([k, n]) => Math.floor((have[k] ?? 0) / n)));
    if (times <= 0) continue;
    const full = parts.reduce((s, [k, n]) => s + (k === "dip" ? pickById.tartar.price : pickById[k].price) * n, 0);
    const saved = (full - d.price) * times;
    if (saved <= 0) continue;
    for (const [k, n] of parts) have[k] = (have[k] ?? 0) - n * times;
    applied.push({ name: d.name, times, saved });
  }
  const saved = applied.reduce((s, a) => s + a.saved, 0);
  return { groups, deals: applied, subtotal, saved, total: subtotal - saved, count: items.length };
}

/** The order as plain text (every box), for pasting into the note on Wolt or reading out on the phone. */
export function orderText(boxes: Item[][], mode: "pickup" | "delivery") {
  const many = boxes.length > 1;
  const all = boxes.map(receipt);
  const rows = all.flatMap((r, i) => [
    ...(many ? [`Box ${i + 1}:`] : []),
    ...r.groups.flatMap((g) =>
      g.lines.map((l) => `${l.qty}× ${l.label}${l.detail ? ` (${l.detail})` : ""}: ${euro(l.cents)}`),
    ),
    ...r.deals.map((d) => `Oferta ${d.name}${d.times > 1 ? ` ×${d.times}` : ""}: −${euro(d.saved)}`),
  ]);
  return [
    many ? `HOOK Fish & Chips: ${boxes.length} box-e (çdo gjë ndaras)` : "HOOK Fish & Chips: box-i im (çdo gjë ndaras)",
    ...rows,
    `Totali: ${euro(all.reduce((sum, r) => sum + r.total, 0))}`,
    mode === "delivery" ? "Me dërgesë" : "E marr vetë",
  ].join("\n");
}
