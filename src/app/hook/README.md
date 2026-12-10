# HOOK Fish & Chips (`/hook`)

A one-page site for HOOK Fish & Chips in Prishtinë, built inside the MTC app as a pitch. The copy is in Albanian and the look follows HOOK's own packaging: navy and amber, the royal-blue serving tray and the newspaper the food is served on.

## How it fits into the app

- `/hook` has its own root layout (`layout.tsx`), so the MTC header, footer, fonts and locales don't apply. Navigating between `/hook` and the MTC site does a full page load.
- `src/proxy.ts` lets `/hook` through untouched. Every other unprefixed path is rewritten to `/en`.
- `robots` is `noindex` until the site moves to HOOK's own domain.
- `hook.css` is a separate Tailwind v4 stylesheet that scans only this folder. `src/app/globals.css` excludes the folder, so neither site's classes end up in the other's CSS.

## The tray builder ("Ndërto tabakanë tënde")

- `_lib/tray-store.ts` holds what's on the tray. It is kept in `sessionStorage`, so the tray survives a reload. The hero dishes, the menu cards and the coupons all add to it.
- `_lib/table-physics.ts` runs a top-down matter-js world. Dishes drop onto the paper, can be dragged and thrown, and are removed with a double tap. "Shkunde" shakes the tray and "Pastro" tips everything off it.
- `_lib/share-image.ts` draws the tray as a 1080×1350 PNG ("Ruaje foto"). Phones get the share sheet; desktops download the file.
- Ordering still happens on Wolt or by phone. The Wolt button copies the order list to the clipboard first.

## Content

- `_data/menu.ts` holds the 19 products with prices from HOOK's Wolt page. There are no drinks; the "offers" are the current Wolt discounts on the boxes and the fish soup. Change prices there.
- Product cut-outs are in `public/hook/products/`.
- **The logo is a redraw**: `_components/Logo.tsx`, plus `public/hook/brand/` as standalone SVGs. The wordmark is rebuilt from the packaging using Titan One and Fredoka outlines. Swap in HOOK's original logo file once the client provides it.
- Fonts (Titan One, Anton and Rubik, all under the OFL) are self-hosted in `_fonts/`.
