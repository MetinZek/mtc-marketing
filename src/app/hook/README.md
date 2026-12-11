# HOOK Fish & Chips (`/hook`)

A one-screen site for HOOK Fish & Chips in Prishtinë, built inside the MTC app as a pitch. The copy is in Albanian. The whole page is a game: the customer fills a HOOK box with HOOK's own products and orders it. There is no other content on purpose; the header is only the logo. The look follows HOOK's packaging: navy and amber, the HOOK box and the newspaper the food is served on.

## How it fits into the app

- `/hook` has its own root layout (`layout.tsx`), so the MTC header, footer, fonts and locales don't apply. Navigating between `/hook` and the MTC site does a full page load.
- `src/proxy.ts` lets `/hook` through untouched. Every other unprefixed path is rewritten to `/en`.
- `robots` is `noindex` until the site moves to HOOK's own domain.
- `hook.css` is a separate Tailwind v4 stylesheet that scans only this folder. `src/app/globals.css` excludes the folder, so neither site's classes end up in the other's CSS.

## The game

The page is a steel counter with a closed HOOK box in the middle. "Hape box-in" opens it.

- HOOK's products stand on the counter either side of the box, as their own photos with price stickers (red ones are Wolt offers, with the old price crossed out). Plates are on the left; sides and the "Box" fries on the right.
- Click a product and it flies into the box. Or drag it: the box glows while something is over it, and anything let go elsewhere slides back to the counter.
- The three extra sauces are squeeze bottles on top. The bottle flies over the box and squeezes, and the sauce cup pops up under it.
- Click something in the box to take one out. A second of the same thing shows as ×2 instead of a second spot. "Kthe" undoes the last add or remove.
- "Mbylle" shuts the lid and the receipt slides in: lines by menu section, what the offers save, the total, delivery or pick-up, and "Porosit". "Porosit" copies the order as text and a fishing hook lifts the box away; the last card links to Wolt, the phone number or the map. "Kthehu te box-i" opens the lid again.
- On phones the counter becomes a strip under the box, with tabs for Pjatat, Box-et, Anash and Salcat. Tap a product, or pull it up into the box; sideways swipes scroll the strip. The receipt is a bottom sheet.

Where things are:

- `_components/BoxBuilder.tsx`: state (a reducer), tap and drag, the flights, the lid and the whole scene.
- `_lib/box-layout.ts`: where each product sits in the box. Plates go in the big compartment and the rest in the small one, each in a grid that shrinks as it fills; photos stand on the front edge of their cell and may reach back over the cell behind.
- `_lib/box-geometry.ts`: the box is a real 3D box projected through a small pinhole camera into SVG. Compartments, the lid, the drop zone and where the hook catches the box all come from there.
- `_lib/fly.ts`: the flights (Web Animations API), the landing squash, the bottle squeeze and the hop out of the box.
- `_lib/order.ts`: the receipt (sections, total, savings) and the text copied for Wolt.
- `_components/art/`: the box and the bottles as SVG components; shared gradients in `art/Defs.tsx`.
- `prefers-reduced-motion` turns the flights and the lid swing off; things then appear in place.

## Content and prices

- `_data/products.ts` holds the 19 products: name, Wolt price (and the price before the current offer), photo, and how the photo lies in the box. Prices are from HOOK's Wolt page in December 2026; check them with the client before launch.
- The photos in `public/hook/products/` are HOOK's own product shots, cut out of their backgrounds. The "Menu" photo includes a drink can because that is how HOOK sells it; there are no drinks otherwise.
- `_data/venue.ts` holds the address, phone and links.
- **The logo is a redraw**: `_components/Logo.tsx`, plus `public/hook/brand/` as standalone SVGs. The wordmark is rebuilt from the packaging using Titan One and Fredoka outlines. Swap in HOOK's original logo file once the client provides it.
- Fonts (Titan One, Anton, Rubik and Courier Prime, all under the OFL) are self-hosted in `_fonts/`.
