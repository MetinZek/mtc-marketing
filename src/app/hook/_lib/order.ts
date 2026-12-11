import { categories, productById, type Category } from "../_data/products";
import { euro } from "../_data/venue";
import type { Line } from "./box-layout";

export type ReceiptLine = {
  id: string;
  label: string;
  qty: number;
  cents: number;
  /** What the same would have cost before the offer. */
  was?: number;
};
export type ReceiptGroup = { id: Category; label: string; lines: ReceiptLine[] };

/** The receipt: what's in the box by menu section, the total and what the offers saved. */
export function receipt(lines: Line[]) {
  const groups: ReceiptGroup[] = categories.map((c) => ({ id: c.id, label: c.label, lines: [] }));
  let total = 0;
  let saved = 0;
  let count = 0;
  for (const l of lines) {
    const p = productById[l.id];
    if (!p || l.qty <= 0) continue;
    const cents = p.price * l.qty;
    total += cents;
    count += l.qty;
    if (p.was) saved += (p.was - p.price) * l.qty;
    groups
      .find((g) => g.id === p.category)
      ?.lines.push({ id: p.id, label: p.name, qty: l.qty, cents, was: p.was ? p.was * l.qty : undefined });
  }
  return { groups: groups.filter((g) => g.lines.length > 0), total, saved, count };
}

/** The order as plain text, for pasting into the note on Wolt or reading out on the phone. */
export function orderText(lines: Line[], mode: "pickup" | "delivery") {
  const r = receipt(lines);
  const rows = r.groups.flatMap((g) => g.lines.map((l) => `${l.qty}× ${l.label}: ${euro(l.cents)}`));
  return [
    "HOOK Fish & Chips: porosia ime",
    ...rows,
    `Totali: ${euro(r.total)}`,
    mode === "delivery" ? "Me dërgesë" : "E marr vetë",
  ].join("\n");
}
