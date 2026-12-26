// The two app screens we have, drawn again at full sharpness from the photos of our case
// study, and cut into the layers that the film lifts off the glass:
//
//   python3 -B scripts/bee3d.py        first: straightens the photos, cuts out their pictures
//   node scripts/bee3d-screens.mjs     then: public/bee3d/ui/*.png and src/bee3d/screens.ts
//
// Every word, place and colour is measured on the photos (08-app-login, 09-app-smartphone).
// The home screen is only known down to its first row of categories: in the film the box
// covers the rest.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(here, "public/bee3d/ui");
const W = 393;
const H = 852;
const SCALE = 4;

const logo = fs.readFileSync(path.join(here, "src/balkanbee/logo.ts"), "utf8");
const part = (name) => logo.match(new RegExp(`export const ${name} =\\s*"([^"]+)"`))[1];
const mark = (x, y, h) =>
  `<g transform="translate(${x} ${y}) scale(${h / 256})"><path d="${part("BASE")}" fill="#FDBF0F"/>${["TOP", "LEFT", "RIGHT"].map((p) => `<path d="${part(p)}" fill="#231F20"/>`).join("")}</g>`;

/** A line of type that is exactly as wide as on the photo. */
const text = (s, x, y, w, fill, weight = 500, font = "Inter", extra = "") => `<text data-w="${w}" x="${x}" y="${y}" fill="${fill}" font-family="${font}" font-weight="${weight}" font-size="16" ${extra}>${s}</text>`;
const mid = (s, x, y, w, fill, weight = 500, font = "Inter") => text(s, x, y, w, fill, weight, font, `text-anchor="middle"`);
const box = (x, y, w, h, r, fill, stroke = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${stroke}/>`;

const status = `
  ${mid("9:41", 57.5, 38.5, 32, "#fff", 600, "Inter")}
  <g fill="#fff" transform="translate(281 25.5)"><rect x="0" y="8.4" width="3.1" height="3.8" rx=".9"/><rect x="4.9" y="6" width="3.1" height="6.2" rx=".9"/><rect x="9.8" y="3.2" width="3.1" height="9" rx=".9"/><rect x="14.7" y="0" width="3.1" height="12.2" rx=".9"/></g>
  <g transform="translate(316.6 38)" fill="none" stroke="#fff" stroke-width="2.5"><path d="M-7.4 -7.6 A10.6 10.6 0 0 1 7.4 -7.6"/><path d="M-4.6 -4.5 A6.6 6.6 0 0 1 4.6 -4.5"/><path d="M-1.9 -1.4 A2.7 2.7 0 0 1 1.9 -1.4 L0 .7 Z" fill="#fff" stroke="none"/></g>
  <g transform="translate(333.5 25.6)"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="#fff" stroke-opacity=".4"/><rect x="2" y="2" width="21" height="9" rx="2.5" fill="#fff"/><path d="M25.8 4.4 v4.2 a2.3 2.3 0 0 0 0 -4.2Z" fill="#fff" fill-opacity=".45"/></g>`;

const G = `<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>`;
const F = `<path fill="#3486F6" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>`;
const A = `<path fill="#fff" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>`;
const icon = (svg, x, y, size, view) => `<svg x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" viewBox="0 0 ${view} ${view}">${svg}</svg>`;
const button = (y, svg, view, size, ix, label, tx, w) => box(20, y, 353, 52.8, 12.5, "#3b3b3d") + icon(svg, ix, y + 26.5, size, view) + text(label, tx, y + 32.4, w, "#fff");

const picture = (name, x, y, w, h, clip) => {
  const id = `c-${name}-${Math.round(x)}`;
  const href = `data:image/png;base64,${fs.readFileSync(path.join(here, `out/bee3d/${name}.png`)).toString("base64")}`;
  return `<clipPath id="${id}">${clip}</clipPath><image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" clip-path="url(#${id})"/>`;
};
const story = (i) => {
  const x = 51 + i * 82.9;
  const y = 388;
  const ring = i === 0 ? `<path d="M${x + 33.2} ${y + 8.6} A34.3 34.3 0 1 0 ${x + 9.4} ${y + 33}" fill="none" stroke="#FCE84A" stroke-width="2.2" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="33.6" fill="none" stroke="#4f4e50" stroke-width="2.1"/>`;
  const boost = i === 0 ? `<circle cx="${x + 23}" cy="${y + 21}" r="13" fill="#0a0a0c"/>${picture("stories", 10, 346, 383, 84, `<circle cx="${x + 23}" cy="${y + 21}" r="11.6"/>`).replaceAll("c-stories-10", "c-boost")}` : "";
  return `<circle cx="${x}" cy="${y}" r="33.6" fill="#0a0a0c"/>${picture("stories", 10, 346, 383, 84, `<circle cx="${x}" cy="${y}" r="29.6"/>`).replaceAll("c-stories-10", `c-story-${i}`)}${ring}${boost}${mid("BalkanBee", x, 441, 51.5, "#97979a", 500, "Outfit")}`;
};
const tile = (x, w) => box(x, 540, w, 118, 12, "#fafafa");

// Every layer, in points of the screen, and the part of the screen it takes up: left, top, right, bottom.
const LAYERS = {
  "login-base": [[0, 0, W, H], box(0, 0, W, H, 0, "#2b2b2d") + status],
  "login-logo": [[150, 112, 243, 182], mark(171.5, 123.5, 50)],
  "login-name": [[90, 184, 303, 248], mid("BalkanBee", 196.5, 206, 118.5, "#fff", 700) + mid("Buy &amp; sell in your community", 196.5, 237, 191.5, "#98989a", 400)],
  "login-google": [[12, 308, 381, 376], button(315, G, 48, 19, 104.5, "Continue with Google", 126, 166)],
  "login-facebook": [[12, 369, 381, 437], button(376, F, 24, 19, 94.5, "Continue with Facebook", 116, 186.5)],
  "login-apple": [[12, 430, 381, 497], button(436.6, A, 24, 18.5, 110, "Continue with Apple", 131, 155.5)],
  "login-or": [[12, 516, 381, 544], `<path d="M20.5 529.5H175M217 529.5H372" stroke="#504f52" stroke-width="1.1"/>` + mid("OR", 196.5, 534.3, 17.6, "#8a8a8c", 600)],
  "login-phone": [[12, 552, 381, 620], box(20.5, 559, 352, 52.6, 12.5, "#FDEB62") + mid("Continue with Phone", 196.5, 591.3, 159, "#2b2b2d")],
  "login-foot": [
    [88, 712, 305, 830],
    mid("Browse as Guest", 196.5, 735, 127.5, "#fff") +
      mid("By continuing, you agree to our", 196.5, 798.5, 176.5, "#959597", 400) +
      `<text data-w="201.5" x="196.5" y="816.5" fill="#959597" font-family="Inter" font-weight="400" font-size="13" text-anchor="middle"><tspan fill="#dededf" text-decoration="underline">Terms of Service</tspan> and <tspan fill="#dededf" text-decoration="underline">Privacy Policy</tspan></text>`,
  ],
  "home-base": [
    [0, 0, W, H],
    box(0, 0, W, H, 0, "#09090b") +
      status +
      `<path d="M0 ${H} V487 Q0 463.5 24 463.5 H369 Q393 463.5 393 487 V${H}Z" fill="#fff"/>` +
      text("Shop By Category", 14.5, 516, 143.5, "#1b1b1d", 600) +
      text("See All", 331, 515, 42, "#4b4b4d") +
      tile(14.5, 86) + tile(106, 86.5) + tile(197.5, 87.5) + tile(289.5, 87.5) +
      picture("categories", 10, 538, 383, 64, `<path d="M22 556H90V597H62L44 591L22 583ZM120 550H170V601H120ZM205 550H285V601H205ZM298 552H366V598H298Z"/>`),
  ],
  // These two never leave the glass: the last story is cut by the edge of the screen.
  "home-pager": [
    [164, 322, 226, 341],
    `<rect x="170" y="328.4" width="19" height="6.2" rx="3.1" fill="#FCE84A"/><circle cx="196.2" cy="331.5" r="3.2" fill="#9b9c9f"/><circle cx="206.4" cy="331.5" r="3.2" fill="#9b9c9f"/><circle cx="216.6" cy="331.5" r="3.2" fill="#9b9c9f"/>`,
  ],
  "home-story4": [[341, 347, W, 447], story(4)],
  "home-head": [
    [8, 80, 385, 144],
    mark(16.8, 89, 45.6) +
      text("BalkanBee", 71, 119.2, 110.5, "#fff", 500, "Outfit") +
      box(224, 90.7, 107, 32.6, 16.3, "#0b0b0d", `stroke="#2a292c" stroke-width="1.2"`) +
      `<g fill="none" stroke="#FDC52B" stroke-width="1.9"><path d="M242.2 115.3 C238.4 111.2 236.2 108 236.2 105 A6 6 0 0 1 248.2 105 C248.2 108 246 111.2 242.2 115.3Z" stroke-linejoin="round"/><circle cx="242.2" cy="105" r="1.9"/></g>` +
      text("Prishtinë", 253, 111.3, 49.5, "#f1f1f2", 600, "Outfit") +
      `<path d="M310 105 l4.2 4.2 l4.2 -4.2" fill="none" stroke="#7a7a7c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g fill="none" stroke="#9c9ba0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M353.4 111.8 C355.6 109.2 355.8 106.6 355.9 104 A7.2 7.2 0 0 1 370.3 104 C370.4 106.6 370.6 109.2 372.8 111.8Z"/><path d="M361 115.4 a2.6 2.6 0 0 0 4.2 0"/></g><circle cx="369.6" cy="98.6" r="6" fill="#FDBF0F"/>`,
  ],
  "home-search": [
    [6, 148, 386, 211],
    box(14.6, 156.6, 362.8, 46, 14, "#1c1c1e", `stroke="#2d2d30" stroke-width="1.2"`) +
      `<g fill="none" stroke="#FCE04A" stroke-width="2.1" stroke-linecap="round"><circle cx="36" cy="178.6" r="5.9"/><path d="M40.4 183 L44 186.6"/></g>` +
      text("What are you looking for?", 56, 185, 173.5, "#6f6f72", 400),
  ],
  "home-banner": [[5, 209, 388, 324], picture("banner", 11, 215, 369, 103, `<rect x="14" y="217.6" width="363.6" height="97.8" rx="12.5"/>`) + `<rect x="13.6" y="217.2" width="364.4" height="98.6" rx="12.9" fill="none" stroke="#4a4a50" stroke-width="1"/>`],
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`home-story${i}`, [[51 + i * 82.9 - 41, 347, 51 + i * 82.9 + 41, 447], story(i)]])),
};

const face = (family, file, weight) => {
  const data = (sub) => fs.readFileSync(path.join(here, `node_modules/@fontsource/${file}/files/${file}-${sub}-${weight}-normal.woff2`)).toString("base64");
  return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${data("latin")})}`;
};
const fonts = [face("Inter", "inter", 400), face("Inter", "inter", 500), face("Inter", "inter", 600), face("Inter", "inter", 700), face("Outfit", "outfit", 500), face("Outfit", "outfit", 600)].join("");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
await page.setContent(
  `<style>${fonts}body{margin:0;background:transparent}svg.l{position:absolute;left:0;top:0;overflow:visible}</style>` +
    Object.entries(LAYERS).map(([name, [, svg]]) => `<svg class="l" id="${name}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`).join(""),
);
await page.evaluate(async () => {
  await document.fonts.load("500 16px Inter");
  await Promise.all([...document.fonts].map((f) => f.load()));
  for (const t of document.querySelectorAll("text[data-w]")) {
    const size = parseFloat(t.getAttribute("font-size"));
    t.setAttribute("font-size", (size * t.dataset.w) / t.getComputedTextLength());
  }
});
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const show = (names) => page.evaluate((n) => document.querySelectorAll("svg.l").forEach((s) => (s.style.display = n.includes(s.id) ? "" : "none")), names);
for (const [name, [[l, t, r, b]]] of Object.entries(LAYERS)) {
  await show([name]);
  await page.screenshot({ path: path.join(out, `${name}.png`), omitBackground: true, clip: { x: l, y: t, width: r - l, height: b - t } });
}
fs.writeFileSync(
  path.join(here, "src/bee3d/screens.ts"),
  `// Written by scripts/bee3d-screens.mjs: the layers of both app screens, in points of a ${W} x ${H} screen: left, top, right, bottom.\nexport const SCREENS = {\n${Object.entries(LAYERS).map(([n, [r]]) => ` "${n}": [${r.map((v) => +v.toFixed(2)).join(", ")}],`).join("\n")}\n} as const;\nexport type Layer = keyof typeof SCREENS;\n`,
);
// For a look: both screens put together.
const proof = path.join(here, "out/bee3d");
for (const which of ["login", "home"]) {
  await show(Object.keys(LAYERS).filter((n) => n.startsWith(which)));
  await page.screenshot({ path: path.join(proof, `${which}.png`) });
}
await browser.close();
console.log(`${Object.keys(LAYERS).length} layers in public/bee3d/ui`);
