// Render key-frame stills of both formats (with safe-zone overlay) into out/stills.
// Usage: node scripts/stills.mjs [frame,frame,...] [--clean]
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const frames = (process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "90,180,300,380,520,610,700,760,900,1150")
  .split(",").map(Number);
const safe = !process.argv.includes("--clean");
const ids = (process.argv.find((a) => a.startsWith("--ids=")) ?? "--ids=MTC-Landscape,MTC-Vertical").slice(6).split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, inputProps: { safe }, browserExecutable: BROWSER });
  for (const frame of frames) {
    const output = `out/stills/${id}-${String(frame).padStart(4, "0")}.jpg`;
    await renderStill({ serveUrl, composition, frame, output, inputProps: { safe }, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5, browserExecutable: BROWSER });
    console.log(output);
  }
}
