/**
 * The 19 HOOK products the box game sells: names and prices from the
 * restaurant's Wolt page (Dec 2026), photos are the restaurant's own product
 * shots cut out of their backgrounds (public/hook/products). Prices are in
 * euro cents. No drinks: the "Menu" can is part of that product's photo.
 */

export type Category = "pjatat" | "boxes" | "anash" | "salcat";

export const categories: { id: Category; label: string }[] = [
  { id: "pjatat", label: "Pjatat" },
  { id: "boxes", label: "Box-et" },
  { id: "anash", label: "Anash" },
  { id: "salcat", label: "Salcat" },
];

/** Which squeeze bottle stands for a sauce on the counter. */
export type BottleId = "tartar" | "spicy" | "chilli";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  /** The price before the current Wolt offer. */
  was?: number;
  image: string;
  /** Cut-out size in pixels. */
  w: number;
  h: number;
  /**
   * How the photo was taken, so it sits right on the counter and in the box:
   * `flat` shots from above are squashed to lie down, `stand` things (a cup,
   * a can) stand on their base, `tray` shots already have their own angle.
   */
  pose: "flat" | "tray" | "stand";
  /** Widest it gets in the box, in box units (the big compartment is 310 wide). */
  fit: number;
  /** Which compartment it goes in first; `movable` things may go to the other one to even them out. */
  home: "left" | "right";
  movable?: boolean;
  bottle?: BottleId;
  /** What the toast says when it lands. */
  toast: string;
};

const img = (id: string) => `/hook/products/${id}.webp`;

export const products: Product[] = [
  {
    id: "fish-burger",
    name: "Fish Burger",
    category: "pjatat",
    price: 410,
    image: img("fish-burger"),
    w: 600,
    h: 333,
    pose: "tray",
    fit: 290,
    home: "left",
    toast: "Fish Burger në box. Klasiku!",
  },
  {
    id: "single-fillet",
    name: "Single Fillet",
    category: "pjatat",
    price: 590,
    image: img("single-fillet"),
    w: 588,
    h: 338,
    pose: "tray",
    fit: 290,
    home: "left",
    toast: "Single Fillet. I artë e krokant.",
  },
  {
    id: "double-fillet",
    name: "Double Fillet",
    category: "pjatat",
    price: 890,
    image: img("double-fillet"),
    w: 526,
    h: 314,
    pose: "tray",
    fit: 290,
    home: "left",
    toast: "Double Fillet. Dy herë më mirë.",
  },
  {
    id: "fish-fingers",
    name: "Fish Fingers",
    category: "pjatat",
    price: 590,
    image: img("fish-fingers"),
    w: 536,
    h: 314,
    pose: "tray",
    fit: 290,
    home: "left",
    toast: "Fish Fingers. Kafshatë pas kafshate.",
  },
  {
    id: "single-hook",
    name: "Single Hook",
    category: "pjatat",
    price: 590,
    image: img("single-hook"),
    w: 600,
    h: 338,
    pose: "tray",
    fit: 290,
    home: "left",
    toast: "Single Hook. U kap!",
  },
  {
    id: "crispy-shrimp",
    name: "Crispy Shrimp",
    category: "pjatat",
    price: 790,
    image: img("crispy-shrimp"),
    w: 350,
    h: 338,
    pose: "flat",
    fit: 220,
    home: "left",
    toast: "Crispy Shrimp. Krrrc!",
  },
  {
    id: "grilled-shrimp",
    name: "Grilled Shrimp",
    category: "pjatat",
    price: 690,
    image: img("grilled-shrimp"),
    w: 350,
    h: 338,
    pose: "flat",
    fit: 220,
    home: "left",
    toast: "Grilled Shrimp, direkt nga skara.",
  },
  {
    id: "fish-soup",
    name: "Fish Soup",
    category: "anash",
    price: 290,
    was: 320,
    image: img("fish-soup"),
    w: 408,
    h: 263,
    pose: "tray",
    fit: 190,
    home: "right",
    movable: true,
    toast: "Fish Soup, e ngrohtë. Ofertë!",
  },
  {
    id: "french-fries",
    name: "French Fries",
    category: "anash",
    price: 150,
    image: img("french-fries"),
    w: 240,
    h: 338,
    pose: "stand",
    fit: 92,
    home: "right",
    toast: "Patate. Gjithmonë.",
  },
  {
    id: "onion-rings",
    name: "Onion Rings",
    category: "anash",
    price: 150,
    image: img("onion-rings"),
    w: 488,
    h: 290,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Onion Rings. Unaza të arta.",
  },
  {
    id: "menu",
    name: "Menu",
    category: "anash",
    price: 200,
    image: img("menu"),
    w: 324,
    h: 338,
    pose: "stand",
    fit: 150,
    home: "right",
    movable: true,
    toast: "Menu: unaza qepe me Coca-Cola.",
  },
  {
    id: "parmesan-box",
    name: "Parmesan Box",
    category: "boxes",
    price: 270,
    was: 310,
    image: img("parmesan-box"),
    w: 422,
    h: 282,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Parmesan Box. Ofertë!",
  },
  {
    id: "ketchup-box",
    name: "Ketchup Box",
    category: "boxes",
    price: 270,
    was: 310,
    image: img("ketchup-box"),
    w: 416,
    h: 292,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Ketchup Box. Ofertë!",
  },
  {
    id: "mayo-box",
    name: "Mayo Box",
    category: "boxes",
    price: 270,
    was: 310,
    image: img("mayo-box"),
    w: 493,
    h: 338,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Mayo Box. Ofertë!",
  },
  {
    id: "spicy-box",
    name: "Spicy Box",
    category: "boxes",
    price: 270,
    was: 310,
    image: img("spicy-box"),
    w: 402,
    h: 310,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Spicy Box. Djeg, por ia vlen!",
  },
  {
    id: "tartar-box",
    name: "Tartar Box",
    category: "boxes",
    price: 270,
    was: 310,
    image: img("tartar-box"),
    w: 404,
    h: 291,
    pose: "flat",
    fit: 200,
    home: "right",
    movable: true,
    toast: "Tartar Box. Ofertë!",
  },
  {
    id: "extra-tartar",
    name: "Extra Tartar",
    category: "salcat",
    price: 50,
    image: img("extra-tartar"),
    w: 348,
    h: 338,
    pose: "flat",
    fit: 74,
    home: "right",
    bottle: "tartar",
    toast: "Tartar, plot gotëz.",
  },
  {
    id: "extra-spicy",
    name: "Extra Spicy",
    category: "salcat",
    price: 50,
    image: img("extra-spicy"),
    w: 352,
    h: 338,
    pose: "flat",
    fit: 74,
    home: "right",
    bottle: "spicy",
    toast: "Spicy. Kujdes, djeg!",
  },
  {
    id: "extra-sweet-chilly",
    name: "Extra Sweet Chilly",
    category: "salcat",
    price: 50,
    image: img("extra-sweet-chilly"),
    w: 350,
    h: 338,
    pose: "flat",
    fit: 74,
    home: "right",
    bottle: "chilli",
    toast: "Sweet Chilli, i ëmbël e pikant.",
  },
];

export const productById = Object.fromEntries(products.map((p) => [p.id, p])) as Record<string, Product>;

/** The counter: plates on the left, boxes and sides on the right, sauces as bottles on top. */
export const shelves = {
  left: [
    "fish-burger",
    "single-fillet",
    "double-fillet",
    "fish-fingers",
    "single-hook",
    "crispy-shrimp",
    "grilled-shrimp",
    "fish-soup",
  ],
  right: ["french-fries", "onion-rings", "menu", "parmesan-box", "ketchup-box", "mayo-box", "spicy-box", "tartar-box"],
  bottles: ["extra-tartar", "extra-spicy", "extra-sweet-chilly"],
} as const;

/** How much a flat photo is squashed to lie on the counter or in the box (the camera looks down at 46°). */
export const FLAT = 0.74;

export function squashOf(p: Product) {
  return p.pose === "flat" ? FLAT : 1;
}
