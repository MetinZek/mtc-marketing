/**
 * Builds the logo the site shows (public/brand/mtc-logo-small.png) from the
 * official artwork (public/brand/mtc-logo.png, 1903 x 545, 64 KB).
 *
 * The site shows the logo 20px high at most, so it loads a copy 60px high
 * (sharp on three-times screens, about 9 KB) instead of the full artwork,
 * which every page used to fetch first thing. Scaled down only: same
 * proportions, colours and transparency, lossless PNG.
 *
 * Run after replacing mtc-logo.png: node scripts/build-logo.mjs
 */
import sharp from "sharp";

const SOURCE = "public/brand/mtc-logo.png";
const OUT = "public/brand/mtc-logo-small.png";
/** The largest height the site shows the logo at (Logo), times three. */
const HEIGHT = 60;

const info = await sharp(SOURCE)
  .resize({ height: HEIGHT, kernel: "lanczos3" })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(OUT);
console.log(`${OUT}: ${info.width} x ${info.height}, ${(info.size / 1024).toFixed(1)} KB`);
