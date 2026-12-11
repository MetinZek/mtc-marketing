/**
 * What goes into a HOOK box: the burger's layers, the squeeze bottles and
 * the sides. Prices are in euro cents.
 *
 * Real prices from HOOK's Wolt menu (Dec 2026): the Fish Burger is €4.10,
 * French Fries and Onion Rings €1.50, the Parmesan Box €2.70 and an extra
 * sauce €0.50. The burger's split below adds back up to €4.10 for the
 * house build (brioche, fish, lettuce, tomato and one sauce). The add-ons
 * (a second fish, cheese, pickles, onion) are placeholders until HOOK
 * gives its own prices.
 */

export type LayerKind = "bun" | "fish" | "cheese" | "lettuce" | "tomato" | "pickles" | "onion";
export type SauceId = "ketchup" | "mayo" | "tartar" | "spicy" | "chilli";
export type SideId = "fries" | "rings" | "parmesan";

export type Ingredient = {
  id: LayerKind;
  name: string;
  /** Euro cents for each one added. */
  price: number;
  /** What the toast says the first, second, third... time. The last line repeats. */
  toasts: string[];
};

export const ingredients: Ingredient[] = [
  { id: "bun", name: "Brioche", price: 210, toasts: ["Brioche poshtë. Fillim i mbarë."] },
  {
    id: "fish",
    name: "Peshk",
    price: 200,
    toasts: ["Fileto peshku, krokante.", "Dyfish peshk. Respekt.", "Edhe një? Ky po bëhet akuarium."],
  },
  { id: "cheese", name: "Djathë", price: 50, toasts: ["Djathi po shkrihet.", "Edhe pak djathë. S'prish punë."] },
  { id: "lettuce", name: "Sallatë", price: 0, toasts: ["Pak jeshile, për ndërgjegje.", "Shumë jeshile. Bravo."] },
  { id: "tomato", name: "Domate", price: 0, toasts: ["Domate e freskët.", "Edhe domate. Pse jo."] },
  { id: "pickles", name: "Pickles", price: 30, toasts: ["Pickles! Zgjedhje me karakter.", "Dyfish pickles. Guxim."] },
  { id: "onion", name: "Qepë", price: 30, toasts: ["Qepë e kuqe. Puthjet, nesër.", "Edhe qepë. Ke vendosur."] },
];

export type Sauce = {
  id: SauceId;
  name: string;
  toast: string;
};

/** The first sauce comes with the burger; each one after it is an extra. */
export const SAUCE_EXTRA = 50;

export const sauces: Sauce[] = [
  { id: "ketchup", name: "Ketchup", toast: "Ketchup. Klasik." },
  { id: "mayo", name: "Mayo", toast: "Mayo, me bujari." },
  { id: "tartar", name: "Tartar", toast: "Tartar, si në Londër." },
  { id: "spicy", name: "Spicy", toast: "Spicy! Kujdes, djeg." },
  { id: "chilli", name: "Sweet Chilli", toast: "Sweet chilli: ëmbël, pastaj djeg." },
];

export type Side = {
  id: SideId;
  name: string;
  price: number;
  toast: string;
};

export const sides: Side[] = [
  { id: "fries", name: "Patate", price: 150, toast: "Patate anash. Gjithmonë." },
  { id: "rings", name: "Onion Rings", price: 150, toast: "Unaza të arta anash." },
  { id: "parmesan", name: "Parmesan Box", price: 270, toast: "Box me parmezan. Luks i vogël." },
];

export const ingredientById = Object.fromEntries(ingredients.map((i) => [i.id, i])) as Record<LayerKind, Ingredient>;
export const sauceById = Object.fromEntries(sauces.map((s) => [s.id, s])) as Record<SauceId, Sauce>;
export const sideById = Object.fromEntries(sides.map((s) => [s.id, s])) as Record<SideId, Side>;

/** How many sides fit in the right-hand compartment. */
export const MAX_SIDES = 3;
