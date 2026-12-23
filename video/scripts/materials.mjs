// The film taken apart (src/film/Materials.tsx), drawn into out/materials: every piece as a
// transparent PNG at three times the size it is designed at, the photos with a screen in them,
// and a clean still of every scene in both formats. No motion blur anywhere.
// Usage: node scripts/materials.mjs [name,name,...] [--public=<dir>]
//   --public: a copy of public/ with larger pictures in it (say, the emoji at 1024 px), so that
//   they stay sharp at three times their size while the film keeps its own.
// Then: python3 scripts/materials.py <folder>
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const OUT = path.resolve("out/materials");

/** The moment in every scene when all of it is there, and at rest. `true`: also with the hand, as in the film. */
const SCENES = [
  ["01-need-a-designer", 0],
  ["02-graphic-designer-214-applicants", 272],
  ["03-hiring-is-a-full-time-job", 386],
  ["04-logo-mtc", 446],
  ["05-one-team-four-disciplines", 510],
  ["06-ekipi-nga-afer", 612, true],
  ["07-start-a-project", 648, true],
  ["08-discover", 731],
  ["09-discover-mtc-flet", 806],
  ["10-define", 990, true],
  ["11-create", 1102, true],
  ["12-lulja", 1180],
  ["13-stand-out-telefoni", 1340],
  ["14-made-to-stand-out-laptopi", 1468],
  ["15-raketa-gati", 1512],
  ["16-everything-you-need-one-team", 1640],
  ["17-hire-less-grow-more", 1940, true],
];

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith("--"))?.split(",");
const publicDir = path.resolve(args.find((a) => a.startsWith("--public="))?.slice(9) ?? "public");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: BROWSER });

/** `list`: [name of the file, frame] of one composition. */
const draw = async (id, list, scale) => {
  const todo = list.filter(([name]) => !only || only.some((o) => name.includes(o)));
  if (!todo.length) return;
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance });
  for (const [name, frame] of todo) {
    const output = path.join(OUT, `${name}.png`);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    await renderStill({ serveUrl, composition, frame, output, imageFormat: "png", scale, logLevel: "error", puppeteerInstance, inputProps: composition.props });
    console.log(name);
  }
};

const { props } = await selectComposition({ serveUrl, id: "MTC-Materials", puppeteerInstance });
await draw("MTC-Materials", props.names.map((name, i) => [name, i]), 3);
for (const format of ["16x9", "9x16"]) {
  await draw(`MTC-Screens-${format}`, [`fotot/telefoni-me-postim-${format}`, `fotot/laptopi-me-faqe-${format}`].map((name, i) => [name, i]), 2);
  await draw(`MTC-Stills-${format}`, SCENES.map(([name, frame]) => [`pamjet/${format}/${name}`, frame]), 2);
  await draw(`MTC-Film-${format}`, SCENES.filter((s) => s[2]).map(([name, frame]) => [`pamjet/${format}/${name}-me-doren`, frame]), 2);
}
await puppeteerInstance.close({ silent: true });
