/**
 * What goes in the HOOK box, piece by piece. HOOK sells plates (a main with
 * fries, a lemon wedge and a dip); here every part of a plate is its own
 * thing, so people pack the box themselves.
 *
 * Prices are in euro cents. Fries, the loaded fries boxes, onion rings and
 * a dip are HOOK's own prices on Wolt (Dec 2026). A main costs its plate's Wolt price minus the
 * fries and the dip, so packing a plate yourself costs what the plate does;
 * the burger is split the same way (bun + fish = Fish Burger minus fries).
 * These split prices are ours, for HOOK to confirm.
 */

export type SauceId = "ketchup" | "mayo" | "tartar" | "spicy" | "chilli";
/** Fillings of a burger (the bun is the first and last layer). */
export type Filling = "lettuce" | "tomato" | "pickles" | "cheese" | "fish";
export type LayerKind = "bun" | Filling;
/** HOOK's loaded fries, each in its own paper tray. */
export type TrayId = "parmesan-box" | "spicy-box" | "ketchup-box" | "tartar-box" | "mayo-box";
/** Things that lie loose in the box (a tray of loaded fries stands in it). */
export type PieceKind = "fries" | "rings" | "lemon" | "fillet" | "fingers" | "nuggets" | "crispy" | "grilled" | TrayId;
/** Everything a tap on the counter can be. */
export type PickId = PieceKind | LayerKind | SauceId;
/** Shelves of the counter (and tabs on phones). */
export type Shelf = "peshk" | "anash" | "burger" | "salca" | "oferta";

export type Pick = {
  id: PickId;
  name: string;
  shelf: Shelf;
  price: number;
  /** "6 copë": what one tap puts in. */
  note?: string;
  /** What the toast says when it lands. */
  toast: string;
};

export const shelves: { id: Shelf; label: string }[] = [
  { id: "peshk", label: "Peshk" },
  { id: "anash", label: "Anash" },
  { id: "burger", label: "Burger" },
  { id: "salca", label: "Salca" },
  { id: "oferta", label: "Ofertat" },
];

export const picks: Pick[] = [
  { id: "fillet", name: "Fillet peshku", shelf: "peshk", price: 390, toast: "Fileto e artë, krokante." },
  { id: "fingers", name: "Fish Fingers", shelf: "peshk", price: 390, note: "5 copë", toast: "Pesë fish fingers!" },
  {
    id: "nuggets",
    name: "Hook Nuggets",
    shelf: "peshk",
    price: 390,
    note: "6 copë",
    toast: "Nuggets peshku, gjashtë copë.",
  },
  { id: "crispy", name: "Crispy Shrimp", shelf: "peshk", price: 590, note: "6 copë", toast: "Karkaleca krokantë!" },
  {
    id: "grilled",
    name: "Grilled Shrimp",
    shelf: "peshk",
    price: 490,
    note: "5 copë",
    toast: "Karkaleca në skarë, me piper.",
  },
  { id: "fries", name: "Patate", shelf: "anash", price: 150, toast: "Patate të freskëta." },
  { id: "rings", name: "Onion Rings", shelf: "anash", price: 150, note: "5 copë", toast: "Onion rings, rrumbullak." },
  { id: "lemon", name: "Limon", shelf: "anash", price: 0, toast: "Një fetë limon. Falas!" },
  {
    id: "parmesan-box",
    name: "Parmesan Box",
    shelf: "anash",
    price: 270,
    note: "me parmezan",
    toast: "Patate me parmezan, në kutinë e vet.",
  },
  {
    id: "spicy-box",
    name: "Spicy Box",
    shelf: "anash",
    price: 270,
    note: "me spicy",
    toast: "Spicy Box! Patate që djegin pak.",
  },
  {
    id: "ketchup-box",
    name: "Ketchup Box",
    shelf: "anash",
    price: 270,
    note: "me ketchup",
    toast: "Ketchup Box, patate me ketchup.",
  },
  {
    id: "tartar-box",
    name: "Tartar Box",
    shelf: "anash",
    price: 270,
    note: "me tartar",
    toast: "Tartar Box, patate me tartar.",
  },
  {
    id: "mayo-box",
    name: "Mayo Box",
    shelf: "anash",
    price: 270,
    note: "me majonezë",
    toast: "Mayo Box, me majonezë.",
  },
  { id: "bun", name: "Bukë", shelf: "burger", price: 100, toast: "Buka poshtë. Tash ndërtoje!" },
  { id: "lettuce", name: "Sallatë", shelf: "burger", price: 0, toast: "Sallatë e freskët." },
  { id: "tomato", name: "Domate", shelf: "burger", price: 0, toast: "Domate." },
  { id: "pickles", name: "Kastravec", shelf: "burger", price: 0, toast: "Kastravec turshi." },
  { id: "cheese", name: "Djathë", shelf: "burger", price: 50, toast: "Djathë që shkrin." },
  { id: "fish", name: "Peshk", shelf: "burger", price: 160, toast: "Peshku i skuqur, në mes." },
  { id: "ketchup", name: "Ketchup", shelf: "salca", price: 50, toast: "Ketchup." },
  { id: "mayo", name: "Majonezë", shelf: "salca", price: 50, toast: "Majonezë." },
  { id: "tartar", name: "Tartar", shelf: "salca", price: 50, toast: "Tartar, klasiku me peshk." },
  { id: "spicy", name: "Spicy", shelf: "salca", price: 50, toast: "Spicy. Kujdes, djeg!" },
  { id: "chilli", name: "Sweet Chilli", shelf: "salca", price: 50, toast: "Sweet chilli." },
];

export const pickById = Object.fromEntries(picks.map((p) => [p.id, p])) as Record<PickId, Pick>;

export const SAUCES: SauceId[] = ["ketchup", "mayo", "tartar", "spicy", "chilli"];
export const FILLINGS: Filling[] = ["lettuce", "tomato", "pickles", "cheese", "fish"];
export const isSauce = (id: PickId): id is SauceId => (SAUCES as string[]).includes(id);
export const isLayer = (id: PickId): id is LayerKind => id === "bun" || (FILLINGS as string[]).includes(id);
export const TRAYS: TrayId[] = ["parmesan-box", "spicy-box", "ketchup-box", "tartar-box", "mayo-box"];
export const isTray = (id: string): id is TrayId => (TRAYS as string[]).includes(id);

/**
 * HOOK's plates as they are on Wolt, as ready-made packs: one tap packs the
 * pieces in one by one, then people change what they like. A burger in a
 * pack is its layers from the bottom up (the top bun is added at the end).
 */
export type Offer = {
  id: string;
  name: string;
  /** The plate's Wolt price. */
  price: number;
  pack: (PieceKind | SauceId | { burger: (Filling | SauceId)[] })[];
};

export const offers: Offer[] = [
  {
    id: "fish-burger",
    name: "Fish Burger",
    price: 410,
    pack: [{ burger: ["lettuce", "tomato", "fish", "mayo"] }, "fries", "lemon"],
  },
  { id: "single-fillet", name: "Single Fillet", price: 590, pack: ["fries", "fillet", "lemon", "tartar"] },
  { id: "double-fillet", name: "Double Fillet", price: 890, pack: ["fries", "fillet", "fillet", "lemon", "spicy"] },
  { id: "fish-fingers", name: "Fish Fingers", price: 590, pack: ["fries", "fingers", "lemon", "spicy"] },
  { id: "single-hook", name: "Single Hook", price: 590, pack: ["fries", "nuggets", "lemon", "tartar"] },
  { id: "crispy-shrimp", name: "Crispy Shrimp", price: 790, pack: ["fries", "crispy", "lemon", "tartar"] },
  { id: "grilled-shrimp", name: "Grilled Shrimp", price: 690, pack: ["fries", "grilled", "lemon", "chilli"] },
];

/**
 * Deals the receipt finds on its own. Only the Double Fillet is cheaper
 * than its parts on Wolt; the other plates cost exactly their parts here.
 */
export const deals: { name: string; needs: Partial<Record<PieceKind | "dip", number>>; price: number }[] = [
  { name: "Double Fillet", needs: { fillet: 2, fries: 1, dip: 1 }, price: 890 },
];
