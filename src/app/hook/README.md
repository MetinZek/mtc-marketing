# HOOK Fish & Chips (`/hook`)

A one-screen site for HOOK Fish & Chips in Prishtinë, built inside the MTC app as a pitch. The copy is in Albanian. The whole page is a game: the customer fills a HOOK box with HOOK's own products and orders it. There is no other content on purpose; the header is only the logo. The look follows HOOK's packaging: navy and amber, the HOOK box and the newspaper the food is served on.

## How it fits into the app

- `/hook` has its own root layout (`layout.tsx`), so the MTC header, footer, fonts and locales don't apply. Navigating between `/hook` and the MTC site does a full page load.
- `src/proxy.ts` lets `/hook` through untouched. Every other unprefixed path is rewritten to `/en`.
- `robots` is `noindex` until the site moves to HOOK's own domain.
- `hook.css` is a separate Tailwind v4 stylesheet that scans only this folder. `src/app/globals.css` excludes the folder, so neither site's classes end up in the other's CSS.

## The game

The page is a steel counter with HOOK's kraft box in the middle, shut. "Hape box-in" opens it. The box is HOOK's own photo of it: the kraft box lined with HOOK's newspaper, the logo on the front, the paper hanging over the front wall.

- Everything is separate, as HOOK packs it: no plates. The fish and shrimp (fillet, fish fingers, nuggets, crispy and grilled shrimp), fries, onion rings and a lemon wedge each wait in a steel pan on the left, with a price sticker.
- Tap one and it flies into the box and lands loose on the paper, in a free spot (fries to the back, the burger in the middle, dips to the front). Or drag it in and it lands where it is let go; loose food can land on loose food (a lemon on the fries). The box glows while something is over it.
- The burger is built in the box, layer by layer, like in the reel: bun, salad, tomato, pickles, cheese, fish, from the right-hand shelf, then the bun again on top. A filling tapped with no burger open puts the bottom bun down first. "Mbylle" puts the top bun on a burger left open.
- Five sauces stand behind the box as dip cups, each on its own like the food: ketchup, mayo, tartar, spicy and sweet chilli. With a burger open, the cup flies over and tips a zigzag onto it; otherwise the cup goes into the box. Dragged, it goes on the burger only when let go over it.
- Under the burger shelf, HOOK's plates from Wolt (with their own photos) pack themselves in one tap, piece by piece; then the customer changes what they like.
- Tap something in the box to take it out; on a burger, a tap takes off the top layer. "Kthe" undoes the last step.
- "Mbylle" shuts the lid and the receipt slides in: lines by kind, each burger with what's in it, HOOK's deal (Double Fillet) when the box holds it, the total, delivery or pick-up, and "Porosit". "Porosit" copies the order as text and a fishing hook lifts the box away; the last card links to Wolt, the phone number or the map. "Kthehu te box-i" opens the lid again.
- On phones the counter becomes a strip under the box, with tabs for Peshk, Anash, Burger, Salca and Ofertat. Tap a thing, or pull it up into the box; sideways swipes scroll the strip. The receipt is a bottom sheet.

Where things are:

- `_components/BoxBuilder.tsx`: state, tap and drag, the flights, the burger rules, the plates packing themselves, the lid and the whole scene.
- `_lib/packing.ts`: where each thing lands on the floor of the box and where its drawing goes; burgers as a stack of layers.
- `_lib/box-geometry.ts`: the box as a 3D box seen through a pinhole camera fitted to HOOK's photo of it (its corners land within a pixel or two). Where food goes, how big it looks, the lid's swing, the drop zone and where the hook catches the box all come from there; food rests on the crumpled paper (`BED`), and `unproject` turns a drop point back into a spot on it.
- `_lib/fly.ts`: the flights (Web Animations API), the landing squash, a cup tipping its sauce onto the burger and the hop out of the box.
- `_lib/order.ts`: the receipt (kinds, burgers, deals, total) and the text copied for Wolt.
- `_components/art/`: the box (`BoxArt`) and the food (`food.tsx`); shared gradients and filters in `art/Defs.tsx`. The box is HOOK's photo cut in layers (`public/hook/box/`): the open lid with the paper against it, the inside, and the front wall, so the food sits between them. While the lid swings it is drawn with the lid's own card from the photo, in two triangles for the perspective; open, the photo takes over. The food is HOOK's own photos: every piece is cut out on its own (`public/hook/pieces/`: six nuggets, five fish fingers, five onion rings, five grilled shrimp, two fillets, fries, the fries cup, crispy shrimp, lemon, the dip cups (ketchup and mayo recoloured from HOOK's sweet chilli and spicy cups), the top bun, the lettuce) and laid out in the box, so a portion of nuggets is six separate nuggets. The burger's top bun, fish and lettuce come from the photo too; the bottom bun's crust is the photo's, cut to shape; cheese, tomato, pickles and the sauce zigzag are still drawn.
- `prefers-reduced-motion` turns the flights and the lid swing off; things then appear in place.

## Content and prices

- `_data/menu.ts` holds every piece and its price, HOOK's plates as packs, and the deals.
- Fries (€1.50), onion rings (€1.50) and a dip (€0.50) are HOOK's Wolt prices (December 2026). HOOK doesn't sell the other pieces alone, so their prices are split from the plates: a main costs its plate's Wolt price minus fries and dip (fillet, fingers and nuggets €3.90, crispy shrimp €5.90, grilled shrimp €4.90), and the burger is a €1.00 bun plus a €1.60 fish (with fries that's the €4.10 Fish Burger plate). Cheese is €0.50, salad, tomato, pickles and lemon are free. **These split prices are placeholders: confirm them with HOOK before launch.**
- The plate photos in `public/hook/products/` are HOOK's own product shots, cut out of their backgrounds, used on the offer buttons. The pieces in `public/hook/pieces/` are cut from the same shots (the dips are one cup recoloured per sauce). They are small (the shots are 600 px wide); sharper originals from HOOK would make them crisper.
- `_data/venue.ts` holds the address, phone and links.
- **The logo is a redraw**: `_components/Logo.tsx`, plus `public/hook/brand/` as standalone SVGs. The wordmark is rebuilt from the packaging using Titan One and Fredoka outlines. Swap in HOOK's original logo file once the client provides it.
- Fonts (Titan One, Anton, Rubik and Courier Prime, all under the OFL) are self-hosted in `_fonts/`.
