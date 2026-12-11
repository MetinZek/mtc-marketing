import {
  SAUCE_EXTRA,
  ingredientById,
  sauceById,
  sideById,
  type LayerKind,
  type SauceId,
  type SideId,
} from "../_data/box";
import { euro } from "../_data/venue";

export type StackItem =
  | { uid: number; kind: LayerKind }
  | { uid: number; kind: "crown" }
  | { uid: number; kind: "sauce"; sauce: SauceId; seed: number };

export type SideItem = { uid: number; id: SideId };

export type Line = { key: string; label: string; cents: number; note?: string };

/**
 * The receipt: burger lines in the order they were stacked (same things
 * grouped, "Peshk ×2"), sauces after, then the sides. The first sauce is
 * on the house, the rest are extras.
 */
export function receipt(stack: StackItem[], sides: SideItem[]) {
  const burger: Line[] = [];
  const counts = new Map<string, { label: string; n: number; each: number }>();
  const order: string[] = [];
  let sauceIndex = 0;
  const sauceLines: Line[] = [];

  for (const item of stack) {
    if (item.kind === "crown") continue;
    if (item.kind === "sauce") {
      const free = sauceIndex === 0;
      sauceLines.push({
        key: `s${item.uid}`,
        label: sauceById[item.sauce].name,
        cents: free ? 0 : SAUCE_EXTRA,
        note: free ? "falas" : undefined,
      });
      sauceIndex++;
      continue;
    }
    const ing = ingredientById[item.kind];
    const entry = counts.get(item.kind);
    if (entry) entry.n++;
    else {
      counts.set(item.kind, { label: ing.name, n: 1, each: ing.price });
      order.push(item.kind);
    }
  }
  for (const kind of order) {
    const { label, n, each } = counts.get(kind)!;
    burger.push({
      key: kind,
      label: n > 1 ? `${label} ×${n}` : label,
      cents: each * n,
      note: each === 0 ? "falas" : undefined,
    });
  }
  burger.push(...sauceLines);

  const sideCounts = new Map<SideId, number>();
  for (const s of sides) sideCounts.set(s.id, (sideCounts.get(s.id) ?? 0) + 1);
  const sideLines: Line[] = [...sideCounts].map(([id, n]) => ({
    key: id,
    label: n > 1 ? `${sideById[id].name} ×${n}` : sideById[id].name,
    cents: sideById[id].price * n,
  }));

  const total = [...burger, ...sideLines].reduce((sum, l) => sum + l.cents, 0);
  return { burger, sides: sideLines, total };
}

/** Plain text of the order, for the clipboard (to paste in Wolt's note or read out on the phone). */
export function orderText(stack: StackItem[], sides: SideItem[]) {
  const r = receipt(stack, sides);
  const parts: string[] = [];
  if (r.burger.length) parts.push(`Burger: ${r.burger.map((l) => l.label).join(", ")}`);
  if (r.sides.length) parts.push(`Anash: ${r.sides.map((l) => l.label).join(", ")}`);
  return `HOOK Box (${euro(r.total)}). ${parts.join(". ")}.`;
}
