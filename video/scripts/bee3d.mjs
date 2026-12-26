// Renders the 3D BalkanBee film.
//
//   node scripts/bee3d.mjs                      out/bee3d-9x16.mp4, without sound
//   node scripts/bee3d.mjs --redo=840-920       after an edit: draw only these frames again
//   node scripts/bee3d.mjs --rest               draw only what is missing
//   node scripts/bee3d.mjs --look=0-480/8       a sheet of small frames, out/bee3d/look.jpg
//   node scripts/bee3d.mjs --look=30,120,420 --scale=1 --n=32
//
// The film is drawn in a browser by WebGL (src/bee3d), on the processor. A frame is the mean of
// many pictures over the open shutter: 32 where little moves, up to 96 in a fast move. Drawn
// frames stay in out/bee3d/film, which is what makes --redo quick.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const work = path.join(root, "out/bee3d");
const TOTAL = 1200;
const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const ranges = (s) =>
  s.split(",").flatMap((r) => {
    const [span, step = "1"] = r.split("/");
    const [a, b = a] = span.split("-").map(Number);
    return Array.from({ length: Math.floor((b - a) / +step) + 1 }, (_, i) => a + i * +step);
  });
const run = (cmd, args) => {
  const p = spawnSync(cmd, args, { stdio: ["ignore", "inherit", "inherit"] });
  if (p.status !== 0) throw new Error(`${cmd} ended with ${p.status}`);
};

const script = (await esbuild.build({ entryPoints: [path.join(root, "src/bee3d/main.ts")], bundle: true, write: false, format: "esm", target: "es2022", logLevel: "error" })).outputFiles[0].text;
const page = `<!doctype html><body style="margin:0"><canvas id="film"></canvas><script type="module" src="/film.js"></script>`;
const server = http
  .createServer((q, a) => {
    const url = new URL(q.url, "http://x");
    if (q.method === "POST") {
      const parts = [];
      q.on("data", (b) => parts.push(b)).on("end", () => {
        fs.writeFileSync(path.join(work, path.normalize(url.pathname)), Buffer.concat(parts));
        a.end();
      });
      return;
    }
    const send = (type, body) => (a.writeHead(200, { "content-type": type }), a.end(body));
    if (url.pathname === "/") return send("text/html", page);
    if (url.pathname === "/film.js") return send("text/javascript", script);
    const file = path.join(root, "public", path.normalize(url.pathname));
    if (!fs.existsSync(file)) return a.writeHead(404).end();
    send(file.endsWith(".png") ? "image/png" : "application/octet-stream", fs.readFileSync(file));
  })
  .listen(0);
const port = server.address().port;
// Mesa's software renderer: three times as quick as the browser's own.
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=gl-egl", "--ignore-gpu-blocklist"] });

/** Draws `jobs` (frame, pictures, where to) with a few pages at once. */
const draw = async (jobs, scale, pages, kind = "image/png") => {
  const todo = [...jobs];
  let done = 0;
  const began = Date.now();
  await Promise.all(
    Array.from({ length: Math.min(pages, jobs.length) }, async () => {
      const p = await browser.newPage();
      p.on("console", (m) => /ReadPixels/.test(m.text()) || console.log("  page:", m.text().slice(0, 400)));
      p.on("pageerror", (e) => console.log("  page:", String(e).slice(0, 400)));
      await p.goto(`http://localhost:${port}/?scale=${scale}`);
      await p.waitForFunction(() => window.ready, undefined, { timeout: 30000 });
      await p.evaluate(() => window.ready);
      for (let j; (j = todo.shift()); ) {
        await p.evaluate(([f, n, to, k]) => window.shoot(f, n, to, k), [...j, kind]);
        if (++done % 100 === 0) console.log(`${done} of ${jobs.length}, ${((Date.now() - began) / done / 1000).toFixed(2)} s a frame`);
      }
      await p.close();
    }),
  );
  return (Date.now() - began) / 1000;
};
const pad = (n) => String(n).padStart(4, "0");

const sheet = arg("look");
if (sheet) {
  const frames = ranges(sheet);
  const scale = +arg("scale", "0.25");
  const dir = path.join(work, "look");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const s = await draw(frames.map((f, i) => [f, +arg("n", "8"), `/look/${pad(i)}.jpg`]), scale, +arg("pages", "3"), "image/jpeg");
  const cols = +arg("cols", String(Math.min(frames.length, 10)));
  fs.writeFileSync(path.join(dir, "frames.txt"), frames.join("\n"));
  run("ffmpeg", ["-y", "-v", "error", "-i", path.join(dir, "%04d.jpg"), "-vf", `tile=${cols}x${Math.ceil(frames.length / cols)}:padding=6:color=0x9aa0ff`, "-frames:v", "1", "-q:v", "2", path.join(work, "look.jpg")]);
  console.log(`${frames.length} frames in ${s.toFixed(1)} s: out/bee3d/look.jpg`);
}
if (!sheet) {
  const film = path.join(work, "film");
  fs.mkdirSync(film, { recursive: true });
  const redo = arg("redo");
  const file = (f) => path.join(film, `${pad(f)}.png`);
  const frames = redo ? ranges(redo) : Array.from({ length: TOTAL }, (_, f) => f).filter((f) => !process.argv.includes("--rest") || !fs.existsSync(file(f)));
  // A picture for every pixel and a half that the quickest thing travels, so that a blur is a blur and no staircase.
  const p = await browser.newPage();
  await p.goto(`http://localhost:${port}/?scale=0.05`);
  await p.evaluate(() => window.ready);
  const far = await p.evaluate((list) => window.motion(list), frames);
  await p.close();
  const many = far.map((px) => [24, 32, 48, 64, 96].find((n) => n >= Math.max(+arg("least", "32"), px / 1.5)) ?? 96);
  console.log(`${frames.length} frames, ${many.reduce((a, b) => a + b, 0)} pictures`);
  const s = await draw(frames.map((f, i) => [f, many[i], `/film/${pad(f)}.png`]), 1, +arg("pages", "3"));
  console.log(`drawn in ${(s / 60).toFixed(1)} minutes`);
  const missing = Array.from({ length: TOTAL }, (_, f) => f).filter((f) => !fs.existsSync(file(f)));
  if (missing.length) console.log(`${missing.length} frames are still missing (--rest draws them)`);
  else {
    const out = path.join(root, "out/bee3d-9x16.mp4");
    run("ffmpeg", [
      ...["-y", "-v", "error", "-framerate", "60", "-i", path.join(film, "%04d.png")],
      ...["-vf", "scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p"],
      ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"],
      ...["-c:v", "libx264", "-crf", "16", "-preset", "slow", "-refs", "4", "-level:v", "4.2", "-movflags", "+faststart", out],
    ]);
    console.log(out);
  }
}
await browser.close();
server.close();
