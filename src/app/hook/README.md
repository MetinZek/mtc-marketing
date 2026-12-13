# HOOK Fish & Chips (`/hook`)

A one-screen site for HOOK Fish & Chips in Prishtinë, built inside the MTC app as a pitch. The copy is in Albanian. The whole page is a game: the customer fills a HOOK box with HOOK's own products and orders it. There is no other content on purpose; the header is only the logo. The look is calm and plain so the food is what you see: the page is plain HOOK navy (their packaging's colour), the header too with the logo in white and amber, and the box stands on it; the menu is a white panel of cards, navy for text and buttons, HOOK's amber for the one action that matters (open, add, close the box). Titan One only for titles; the rest is Rubik.

## How it fits into the app

- `/hook` has its own root layout (`layout.tsx`), so the MTC header, footer, fonts and locales don't apply. Navigating between `/hook` and the MTC site does a full page load.
- `src/proxy.ts` lets `/hook` through untouched. Every other unprefixed path is rewritten to `/en`.
- `robots` is `noindex` until the site moves to HOOK's own domain.
- `hook.css` is a separate Tailwind v4 stylesheet that scans only this folder. `src/app/globals.css` excludes the folder, so neither site's classes end up in the other's CSS.

## The game

The box is on the left, as big as the screen allows; the menu is a white panel on the right. Before the box is open, the panel says what the game is and shows one button, "Hape box-in"; a tap on the box itself opens it too (it lifts a little under the mouse). The box is HOOK's own photo of it: kraft, lined with HOOK's newspaper, the paper hanging over the front wall, HOOK's logo printed on the front and drawn on the lid.

- The menu has five tabs, one shown at a time: Ofertat (first, HOOK's plates from Wolt with their own photos), Peshk (fillet, fish fingers, nuggets, crispy and grilled shrimp), Anash (fries, onion rings, lemon and the five loaded fries trays), Salca (five dip cups) and Burger. Every product is a white card: photo, name, a short line, price and a "+" button.
- An offer packs itself in one tap, piece by piece; then the customer changes what they like.
- Everything is separate, as HOOK packs it: no plates. Tap a card and the food flies into the box and lands where HOOK puts it in their own photos: the fries always at the back, the fish lying in front of them, the dip cup and the lemon wedge in the left corner, a burger at one end. Shrimp, nuggets, fish fingers and onion rings fly in one piece at a time. The food is drawn big and in its real proportions. A portion is laid out differently each time (in a heap, a line, two rows, two little piles or scattered over the fries, always inside the walls), and each box gets its own plan (HOOK's layout mirrored or nudged), so no two boxes are packed the same. A card can also be dragged onto the box; it lands where it is let go, and the box glows while something is over it.
- The loaded fries trays don't go into the box: a tray flies out and stands beside the box at one of its front corners (two at most). It stays beside the box when the lid shuts.
- The Burger tab is one card: HOOK's bun, chips for what goes inside (salad, tomato, pickles, cheese +€0.50), one fish or two (+€1.60) and the sauce. The price on "Shto në box" follows the choices, and the finished burger flies into the box. Two burgers at most.
- A box holds a plate and a half, give or take (`CAPACITY`), so a full meal fits but it never looks overloaded; what doesn't fit is refused with a short message. At most four dips and two burgers.
- Under the menu, "Box-i yt" lists the order all the time: each line with its count, what's in it (for a burger), its price and −/+ (a burger has only −), HOOK's deal (Double Fillet) when the box holds it, and "Kthe hapin" to undo the last step. Tapping something in the box also takes it out.
- "Mbylle box-in" (amber, with the total) shuts the lid and the receipt slides in over the panel: lines by kind, the deal, the total, delivery or pick-up, and "Porosit". "Porosit" copies the order as text and a fishing hook lifts the box away; the last card links to Wolt, the phone number or the map. "Kthehu te box-i" opens the lid again.
- On phones and tall screens the box is on top and the menu is a sheet under it: the tabs, the cards in a row that scrolls sideways (tap one, or pull it up onto the box), the order as a row of chips with −/+, and "Mbylle box-in". The receipt is a bottom sheet.

Where things are:

- `_components/BoxBuilder.tsx`: state, tap and drag, the flights, the burger card, the plates packing themselves, the order list, the lid and the whole scene. `hook.css` lays out the box and the panel (`--hk-panel` is the panel's width).
- `_lib/packing.ts`: where each thing lands on the floor of the box (`placeNew`, with the box's `plan` and the portion's seed), where a fries tray stands beside it (`placeSide`, `SIDE_SPOTS`) and where its drawing goes (the fries drawn under what lies on them), how much room each thing takes (`ROOM`, `CAPACITY`); burgers as a stack of layers.
- `_lib/box-geometry.ts`: the box as a 3D box seen through a pinhole camera fitted to HOOK's photo of it (its corners land within a pixel or two). Where food goes, how big it looks, the lid's swing, the drop zone and where the hook catches the box all come from there; food rests on the crumpled paper (`BED`), and `unproject` turns a drop point back into a spot on it.
- `_lib/fly.ts`: the flights (Web Animations API), the landing squash, a cup tipping its sauce onto the burger and the hop out of the box. A portion's pieces are marked `data-piece` in its drawing; `BoxBuilder` flies a copy per piece, one after another.
- `_lib/order.ts`: the receipt (kinds, burgers, deals, total) and the text copied for Wolt.
- `_components/art/`: the box (`BoxArt`) and the food (`food.tsx`); shared gradients and filters in `art/Defs.tsx`. The box is HOOK's photo cut in layers (`public/hook/box/`): the open lid with the paper against it, the inside, and the front wall, so the food sits between them. While the lid swings it is drawn with the lid's own card from the photo, in two triangles for the perspective, with HOOK's logo on it; open, the photo takes over. In `food.tsx`, `PIECES` says how big each kind of piece is and how its portion may lie, `arrange` lays a portion out from its seed (and keeps it in `REACH`), and `footprintOf` tells the packing how much floor it takes. `FOOD_SCALE` sets how big the food is drawn. The food is HOOK's own photos: every piece is cut out on its own (`public/hook/pieces/`: six nuggets, five fish fingers, five onion rings, five grilled and five crispy shrimp, two fillets, fries, the fries cup, lemon, the dip cups (ketchup and mayo recoloured from HOOK's sweet chilli and spicy cups), the five loaded fries trays and the burger's layers) and laid out in the box, so a portion of nuggets is six separate nuggets. The burger is HOOK's burger taken apart in one photo (bottom bun, lettuce, tomato, fish, pickles, top bun); only the cheese and the sauce zigzag are drawn.
- `prefers-reduced-motion` turns the flights and the lid swing off; things then appear in place.

## Content and prices

- `_data/menu.ts` holds every piece and its price, HOOK's plates as packs, and the deals.
- Fries (€1.50), the loaded fries boxes (€2.70), onion rings (€1.50) and a dip (€0.50) are HOOK's Wolt prices (December 2026). HOOK doesn't sell the other pieces alone, so their prices are split from the plates: a main costs its plate's Wolt price minus fries and dip (fillet, fingers and nuggets €3.90, crispy shrimp €5.90, grilled shrimp €4.90), and the burger is a €1.00 bun plus a €1.60 fish (with fries that's the €4.10 Fish Burger plate). Cheese is €0.50, salad, tomato, pickles and lemon are free. **These split prices are placeholders: confirm them with HOOK before launch.**
- The plate photos in `public/hook/products/` are HOOK's own product shots, cut out of their backgrounds, used on the offer cards. The pieces in `public/hook/pieces/` are cut from the same shots (the dips are one cup recoloured per sauce). They are small (the shots are 600 px wide); sharper originals from HOOK would make them crisper.
- `_data/venue.ts` holds the address, phone and links.
- The client also sent a photo of small fried fish in a HOOK cone. It isn't on HOOK's Wolt menu, so it isn't in the game; add it to `_data/menu.ts` (with a cut-out) once HOOK confirms it and its price.
- The logo is HOOK's own artwork (the navy square they sent), traced to vector paths with its background left out: `_components/Logo.tsx`, plus `public/hook/brand/` as standalone SVGs (navy and white versions, both with the amber line).
- Fonts (Titan One, Anton, Rubik and Courier Prime, all under the OFL) are self-hosted in `_fonts/`.
