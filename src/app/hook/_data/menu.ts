/**
 * HOOK Fish & Chips: the venue and the 19 dishes the site sells.
 *
 * Names and prices are the ones on the restaurant's Wolt page (10 Dec 2026);
 * drinks and the other Wolt-only lines are left out on purpose. Prices are
 * in euro cents so totals never pick up floating-point dust. Photos are the
 * restaurant's own product shots, cut out of their backgrounds
 * (public/hook/products, sizes below are the cut-out files in pixels).
 */

export const venue = {
  name: "HOOK Fish & Chips",
  street: "Rruga Hajdar Dushi 23",
  city: "Prishtinë",
  phoneDisplay: "049 616 113",
  phoneHref: "tel:+38349616113",
  instagramHandle: "@hookfishandchips.ks",
  instagram: "https://www.instagram.com/hookfishandchips.ks/",
  wolt: "https://wolt.com/en/xkx/pristina/restaurant/hook-fishchips",
  woltRating: "9.0",
  maps:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("HOOK Fish & Chips, Rruga Hajdar Dushi 23, Prishtinë"),
  /** Opening hours, Monday = 1 ... Sunday = 7, local time in Prishtina. */
  hours: [
    { label: "E hënë – E shtunë", days: [1, 2, 3, 4, 5, 6], open: "08:45", close: "22:45" },
    { label: "E diel", days: [7], open: "12:00", close: "22:00" },
  ],
} as const;

export type CategoryId = "pjatat" | "boxes" | "anash" | "salcat";

export const categories: { id: CategoryId; label: string; title: string; blurb: string }[] = [
  {
    id: "pjatat",
    label: "Pjatat",
    title: "Pjatat kryesore",
    blurb: "Peshk e karkaleca të skuqur deri sa marrin ngjyrë të artë, me patate dhe limon.",
  },
  {
    id: "boxes",
    label: "Box-et",
    title: "Box-et me djathë",
    blurb: "Patate të prera trashë, djathë i grirë sipër dhe salca që e preferon.",
  },
  {
    id: "anash",
    label: "Anash",
    title: "Anash & supë",
    blurb: "Për t'ia shtuar pjatës, ose për ta ndarë me shoqërinë.",
  },
  {
    id: "salcat",
    label: "Salcat",
    title: "Salcat",
    blurb: "Tartar, pikante apo sweet chilli. Pse vetëm një?",
  },
];

/**
 * How an item behaves on the builder table, which is seen from above.
 * `width` is in pixels on a table 760px wide (scaled with the table);
 * `shape` picks the physics body; `fit` shrinks the body inside the photo,
 * whose cut-out carries a little air and shadow around the food.
 */
export type TableSpec = {
  width: number;
  shape: "rect" | "circle";
  fit: number;
  /** Heavier things shove lighter ones around. */
  density: number;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  /** Euro cents. */
  price: number;
  /** Euro cents before the current Wolt offer, if there is one. */
  was?: number;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
  table: TableSpec;
};

const tray = (width = 300): TableSpec => ({ width, shape: "rect", fit: 0.84, density: 0.004 });
const plate = (width = 190): TableSpec => ({ width, shape: "circle", fit: 0.92, density: 0.0035 });
const box = (width = 196): TableSpec => ({ width, shape: "rect", fit: 0.86, density: 0.003 });
const cup = (width = 84): TableSpec => ({ width, shape: "circle", fit: 0.9, density: 0.0016 });

export const products: Product[] = [
  {
    id: "double-fillet",
    name: "Double Fillet",
    description: "Dy fileto peshku në brumë krokant, me patate të skuqura, limon dhe salcë.",
    category: "pjatat",
    price: 890,
    image: "/hook/products/double-fillet.webp",
    imageWidth: 526,
    imageHeight: 314,
    alt: "Dy fileto peshku në brumë të artë me patate, limon dhe salcë, në tabakanë blu të HOOK",
    table: tray(310),
  },
  {
    id: "single-fillet",
    name: "Single Fillet",
    description: "Një fileto e madhe peshku në brumë të artë, me patate, limon dhe salcë tartar.",
    category: "pjatat",
    price: 590,
    image: "/hook/products/single-fillet.webp",
    imageWidth: 588,
    imageHeight: 338,
    alt: "Një fileto peshku në brumë me patate, limon dhe salcë tartar në tabaka",
    table: tray(300),
  },
  {
    id: "single-hook",
    name: "Single Hook",
    description: "Kafshata peshku të rrumbullakëta në panure, me patate, limon dhe salcë tartar.",
    category: "pjatat",
    price: 590,
    image: "/hook/products/single-hook.webp",
    imageWidth: 600,
    imageHeight: 338,
    alt: "Kafshata peshku të rrumbullakëta në panure me patate dhe limon në tabaka",
    table: tray(300),
  },
  {
    id: "fish-fingers",
    name: "Fish Fingers",
    description: "Shkopinj peshku krokantë, me patate, limon dhe salcë.",
    category: "pjatat",
    price: 590,
    image: "/hook/products/fish-fingers.webp",
    imageWidth: 536,
    imageHeight: 314,
    alt: "Shkopinj peshku në panure me patate, limon dhe salcë në tabaka",
    table: tray(296),
  },
  {
    id: "crispy-shrimp",
    name: "Crispy Shrimp",
    description: "Karkaleca në kore shumë krokante, me patate, limon dhe salcë tartar.",
    category: "pjatat",
    price: 790,
    image: "/hook/products/crispy-shrimp.webp",
    imageWidth: 350,
    imageHeight: 338,
    alt: "Pjatë me karkaleca krokantë, patate, limon dhe salcë tartar",
    table: plate(196),
  },
  {
    id: "grilled-shrimp",
    name: "Grilled Shrimp",
    description: "Karkaleca të pjekur në skarë, me patate, limon dhe salcë.",
    category: "pjatat",
    price: 690,
    image: "/hook/products/grilled-shrimp.webp",
    imageWidth: 350,
    imageHeight: 338,
    alt: "Pjatë me karkaleca të pjekur në skarë, patate, limon dhe salcë",
    table: plate(196),
  },
  {
    id: "fish-burger",
    name: "Fish Burger",
    description: "Fileto peshku krokante në bukë të butë, me sallatë jeshile, domate dhe salcë.",
    category: "pjatat",
    price: 410,
    image: "/hook/products/fish-burger.webp",
    imageWidth: 600,
    imageHeight: 333,
    alt: "Fish burger me sallatë dhe domate, me patate e limon në tabaka",
    table: tray(300),
  },
  {
    id: "spicy-box",
    name: "Spicy Box",
    description: "Patate me djathë të grirë dhe salcë pikante.",
    category: "boxes",
    price: 270,
    was: 310,
    image: "/hook/products/spicy-box.webp",
    imageWidth: 402,
    imageHeight: 310,
    alt: "Kuti letre me patate, djathë të grirë dhe salcë pikante",
    table: box(),
  },
  {
    id: "tartar-box",
    name: "Tartar Box",
    description: "Patate me djathë të grirë dhe salcë tartar.",
    category: "boxes",
    price: 270,
    was: 310,
    image: "/hook/products/tartar-box.webp",
    imageWidth: 404,
    imageHeight: 291,
    alt: "Kuti letre me patate, djathë të grirë dhe salcë tartar",
    table: box(),
  },
  {
    id: "parmesan-box",
    name: "Parmesan Box",
    description: "Patate të mbuluara me parmezan të grirë.",
    category: "boxes",
    price: 270,
    was: 310,
    image: "/hook/products/parmesan-box.webp",
    imageWidth: 422,
    imageHeight: 282,
    alt: "Kuti letre me patate të mbuluara me parmezan",
    table: box(),
  },
  {
    id: "ketchup-box",
    name: "Ketchup Box",
    description: "Patate me djathë të grirë dhe ketchup.",
    category: "boxes",
    price: 270,
    was: 310,
    image: "/hook/products/ketchup-box.webp",
    imageWidth: 416,
    imageHeight: 292,
    alt: "Kuti letre me patate, djathë të grirë dhe ketchup",
    table: box(),
  },
  {
    id: "mayo-box",
    name: "Mayo Box",
    description: "Patate me djathë të grirë dhe majonezë.",
    category: "boxes",
    price: 270,
    was: 310,
    image: "/hook/products/mayo-box.webp",
    imageWidth: 493,
    imageHeight: 338,
    alt: "Kuti letre me patate, djathë të grirë dhe majonezë",
    table: box(220),
  },
  {
    id: "french-fries",
    name: "French Fries",
    description: "Patate të skuqura, në gotën e HOOK.",
    category: "anash",
    price: 150,
    image: "/hook/products/french-fries.webp",
    imageWidth: 240,
    imageHeight: 338,
    alt: "Patate të skuqura në gotë letre me logon HOOK",
    table: { width: 86, shape: "rect", fit: 0.8, density: 0.002 },
  },
  {
    id: "onion-rings",
    name: "Onion Rings",
    description: "Unaza qepe të arta e krokante.",
    category: "anash",
    price: 150,
    image: "/hook/products/onion-rings.webp",
    imageWidth: 488,
    imageHeight: 290,
    alt: "Pesë unaza qepe të skuqura mbi letrën e gazetës së HOOK",
    table: { width: 186, shape: "rect", fit: 0.94, density: 0.0012 },
  },
  {
    id: "fish-soup",
    name: "Fish Soup",
    description: "Supë peshku e ngrohtë, me bukë të thekur.",
    category: "anash",
    price: 290,
    was: 320,
    image: "/hook/products/fish-soup.webp",
    imageWidth: 408,
    imageHeight: 263,
    alt: "Supë peshku në tas me bukë të thekur dhe pecetë HOOK",
    table: { width: 206, shape: "rect", fit: 0.82, density: 0.003 },
  },
  {
    id: "menu",
    name: "Menu",
    description: "Unaza qepe dhe një Coca-Cola, për ta bërë pjatën menu.",
    category: "anash",
    price: 200,
    image: "/hook/products/menu.webp",
    imageWidth: 324,
    imageHeight: 338,
    alt: "Unaza qepe mbi letër gazete dhe një kanoçe Coca-Cola",
    table: { width: 132, shape: "rect", fit: 0.82, density: 0.002 },
  },
  {
    id: "extra-tartar",
    name: "Extra Tartar",
    description: "Salcë tartar me erëza të gjelbra.",
    category: "salcat",
    price: 50,
    image: "/hook/products/extra-tartar.webp",
    imageWidth: 348,
    imageHeight: 338,
    alt: "Gotëz e zezë me salcë tartar parë nga lart",
    table: cup(),
  },
  {
    id: "extra-spicy",
    name: "Extra Spicy",
    description: "Salcë kremoze pikante.",
    category: "salcat",
    price: 50,
    image: "/hook/products/extra-spicy.webp",
    imageWidth: 352,
    imageHeight: 338,
    alt: "Gotëz e zezë me salcë pikante parë nga lart",
    table: cup(),
  },
  {
    id: "extra-sweet-chilly",
    name: "Extra Sweet Chilly",
    description: "Salcë e ëmbël me djegës.",
    category: "salcat",
    price: 50,
    image: "/hook/products/extra-sweet-chilly.webp",
    imageWidth: 350,
    imageHeight: 338,
    alt: "Gotëz e zezë me salcë sweet chilli parë nga lart",
    table: cup(),
  },
];

export const productById: Record<string, Product> = Object.fromEntries(products.map((p) => [p.id, p]));

export function productsIn(category: CategoryId) {
  return products.filter((p) => p.category === category);
}

/** "€8.90" from 890. */
export function euro(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}
