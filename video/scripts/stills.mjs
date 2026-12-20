// Render key-frame stills of both formats (with safe-zone overlay) into out/stills.
// Usage: node scripts/stills.mjs [frame,frame,...] [--clean]
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const frames = (process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "60,120,250,400,470,560,690,900,1000,1080,1180")
  .split(",").map(Number);
const safe = !process.argv.includes("--clean");
const ids = (process.argv.find((a) => a.startsWith("--ids=")) ?? "--ids=MTC-Launch-16x9,MTC-Launch-9x16").slice(6).split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, inputProps: { safe, blur: false }, browserExecutable: BROWSER });
  for (const frame of frames) {
    const output = `out/stills/${id}-${String(frame).padStart(4, "0")}.jpg`;
    await renderStill({ serveUrl, composition, frame, output, inputProps: { safe, blur: false }, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5, browserExecutable: BROWSER });
    console.log(output);
  }
}
