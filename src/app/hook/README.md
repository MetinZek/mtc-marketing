# HOOK Fish & Chips (`/hook`)

A one-screen site for HOOK Fish & Chips in Prishtinë, built inside the MTC app as a pitch. The copy is in Albanian. The look follows HOOK's own packaging: navy and amber, the HOOK box and the newspaper the food is served on.

## How it fits into the app

- `/hook` has its own root layout (`layout.tsx`), so the MTC header, footer, fonts and locales don't apply. Navigating between `/hook` and the MTC site does a full page load.
- `src/proxy.ts` lets `/hook` through untouched. Every other unprefixed path is rewritten to `/en`.
- `robots` is `noindex` until the site moves to HOOK's own domain.
- `hook.css` is a separate Tailwind v4 stylesheet that scans only this folder. `src/app/globals.css` excludes the folder, so neither site's classes end up in the other's CSS.

## The box builder

The page is a steel counter with a closed HOOK box in the middle. "Hape box-in" opens it, and the customer builds a fish burger in it.

- Ingredient tubs on the left: bun, fish, cheese, lettuce, tomato, pickles, onion, plus a "surprise" tub. Each click flies the ingredient into the box and stacks it on the burger.
- Sauce bottles on top: the bottle flies over the burger and squeezes a zigzag. The first sauce is free and every extra one is €0.50.
- Sides on the right (fries, onion rings, Parmesan Box) hop into the right compartment.
- "Mbylle" (or a second click on the bun tub) puts the lid bun on. A receipt then slides in, with delivery or pick-up and "Porosit". "Porosit" copies the order and the hook lifts the box away; the final card links to Wolt and the phone number.
- "Kthe" undoes the last thing, and "Më surprizo" builds a random burger.
- On phones the tubs, bottles and cups move into a tabbed strip under the box, and the receipt is a bottom sheet.

Where things are:

- `_components/BoxBuilder.tsx`: state (a reducer), the flights and the whole scene.
- `_lib/box-geometry.ts`: the box is a real 3D box projected through a small pinhole camera into SVG. Compartments, the lid hinge and where things stand all come from there.
- `_lib/fly.ts`: the flights (Web Animations API), the landing squash and the bottle squeeze.
- `_lib/order.ts`: receipt lines, the total and the text copied for Wolt.
- `_components/art/`: every drawing is an SVG component. That covers the box, the burger layers, the tubs, the bottles and the cups. Shared gradients live in `art/Defs.tsx`. Burger layers are drawn in their own units and scaled into the box by `LAYER_SCALE` in `art/food.tsx`, and `HEIGHT` sets how thick each layer is.
- `prefers-reduced-motion` turns the flights off; things then appear in place.

## Content and prices

- `_data/box.ts` holds the ingredients, sauces and sides with prices. Bun €2.10 plus fish €2.00 gives HOOK's Wolt price for the fish burger (€4.10). Fries and onion rings (€1.50), the Parmesan Box (€2.70) and extra sauces (€0.50) are also Wolt prices.
- **Placeholder prices**: a second fish (€2.00), cheese (€0.50), pickles (€0.30) and onion (€0.30) are not on HOOK's menu. Confirm them with the client before launch.
- `_data/venue.ts` holds the address, phone, hours and links.
- **The logo is a redraw**: `_components/Logo.tsx`, plus `public/hook/brand/` as standalone SVGs. The wordmark is rebuilt from the packaging using Titan One and Fredoka outlines. Swap in HOOK's original logo file once the client provides it.
- Fonts (Titan One, Anton, Rubik and Courier Prime, all under the OFL) are self-hosted in `_fonts/`.
