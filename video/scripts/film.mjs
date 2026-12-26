// Renders the promo film, or the BalkanBee film, with real motion blur.
//
//   node scripts/film.mjs                    out/mtc-promo-16x9.mp4 and out/mtc-promo-9x16.mp4
//   node scripts/film.mjs --ids=9x16         one format
//   node scripts/film.mjs --ids=balkanbee    out/balkanbee-9x16.mp4
//   node scripts/film.mjs --redo=840-920     after an edit: draw only these film frames again
//
// A camera's shutter stays open for half of every frame. That half is sampled here: a frame
// where something moves is drawn three times across it, a faster one more often, up to 48
// times in the middle of a camera rush, and the samples are averaged. Paused on any frame,
// the blur is smooth. Drawn frames stay in out/film, which is what makes --redo quick.
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const FPS = 60;
/** What can be rendered here: the composition, and the file it goes to. */
const FILMS = {
  "16x9": { id: "MTC-Film-16x9", out: "out/mtc-promo-16x9.mp4" },
  "9x16": { id: "MTC-Film-9x16", out: "out/mtc-promo-9x16.mp4" },
  balkanbee: { id: "BalkanBee-9x16", out: "out/balkanbee-9x16.mp4" },
};
/** From which pace on a frame needs how many samples, so that they never show as steps. */
const SAMPLES = [
  [20, 48],
  [8, 24],
  [4, 12],
  [1.6, 6],
  [0, 3],
];
/** The moments of the open half at which frame `n` is drawn, `count` of them. */
const shutter = (n, count) => (count === 1 ? [n] : Array.from({ length: count }, (_, i) => Math.max(0, n + (i / (count - 1) - 0.5) / 2)));

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const formats = arg("ids", "16x9,9x16").split(",");
const redo = arg("redo")?.split(",").map((r) => r.split("-").map(Number));

const range = (n) => Array.from({ length: n }, (_, i) => i);
const file = (t) => `${t.toFixed(3).padStart(8, "0")}.jpeg`;
/** Runs beside the other format's drawing, so nothing here may block. */
const ffmpeg = (args) =>
  new Promise((done, fail) => {
    const out = [];
    const err = [];
    const p = spawn("ffmpeg", ["-v", "error", ...args]);
    p.stdout.on("data", (b) => out.push(b));
    p.stderr.on("data", (b) => err.push(b));
    p.on("error", fail);
    p.on("close", (code) => (code === 0 ? done(Buffer.concat(out)) : fail(new Error(`ffmpeg: ${Buffer.concat(err)}`))));
  });

/** How many samples each frame needs, from how it differs from its neighbours: the busiest of 9 × 16 blocks decides. */
const measure = async (dir, total, landscape) => {
  const [w, h] = landscape ? [240, 135] : [135, 240];
  const px = await ffmpeg(["-i", path.join(dir, "%04d.000.jpeg"), "-vf", `scale=${w}:${h}:flags=area,format=gray`, "-f", "rawvideo", "-"]);
  const B = 15;
  const step = range(total).map((n) => {
    let change = 0; // grey levels
    let pace = 0; // roughly, eighths of the frame's pixels moved
    if (n === 0) return { change, pace };
    const a = (n - 1) * w * h;
    const b = n * w * h;
    for (let by = 0; by < h; by += B)
      for (let bx = 0; bx < w; bx += B) {
        let diff = 0;
        let detail = 0;
        for (let y = by; y < by + B; y++)
          for (let x = bx; x < bx + B; x++) {
            const i = y * w + x;
            diff += Math.abs(px[b + i] - px[a + i]);
            if (x + 1 < w) detail += Math.abs(px[b + i + 1] - px[b + i]);
            if (y + 1 < h) detail += Math.abs(px[b + i + w] - px[b + i]);
          }
        diff /= B * B;
        change = Math.max(change, diff);
        if (diff > 4) pace = Math.max(pace, diff / (detail / (B * B) + 2));
      }
    return { change, pace };
  });
  return range(total).map((n) => {
    const next = step[Math.min(n + 1, total - 1)];
    // Under a pixel or two a frame, blur is invisible.
    if (Math.max(step[n].change, next.change) < 6) return 1;
    const pace = Math.max(step[n].pace, next.pace);
    return SAMPLES.find(([from]) => pace >= from)[1];
  });
};

/** Averages the samples of each frame, `counts[n]` of them for frame n, and encodes the film. */
const develop = async (roll, counts, width, height, threads, out) => {
  const size = (width * height * 3) / 2;
  const read = spawn("ffmpeg", ["-v", "error", "-i", path.join(roll, "%05d.jpeg"), "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], { stdio: ["ignore", "pipe", "inherit"] });
  const write = spawn(
    "ffmpeg",
    [
      ...["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-video_size", `${width}x${height}`, "-framerate", String(FPS), "-i", "-"],
      // Chrome's JPEGs are BT.601; players read HD video as BT.709. These flags keep the brand blue exact.
      ...["-vf", "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p"],
      ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"],
      // Level 4.2 is what every phone plays in hardware at 60 fps.
      ...["-c:v", "libx264", "-crf", "16", "-preset", "slow", "-refs", "4", "-level:v", "4.2", "-threads", String(threads), "-movflags", "+faststart", out],
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const written = once(write, "close");
  const sum = new Uint16Array(size);
  let at = 0; // bytes of the current sample taken in
  let taken = 0; // samples of the current frame
  let n = 0;
  for await (const chunk of read.stdout) {
    for (let i = 0; i < chunk.length; ) {
      const m = Math.min(chunk.length - i, size - at);
      for (let j = 0; j < m; j++) sum[at + j] += chunk[i + j];
      i += m;
      at += m;
      if (at < size) continue;
      at = 0;
      if (++taken < counts[n]) continue;
      const frame = Buffer.allocUnsafe(size);
      for (let j = 0; j < size; j++) frame[j] = (sum[j] + taken / 2) / taken;
      sum.fill(0);
      taken = 0;
      n++;
      if (!write.stdin.write(frame)) await once(write.stdin, "drain");
    }
  }
  write.stdin.end();
  const [code] = await written;
  if (code !== 0 || n !== counts.length) throw new Error(`encoded ${n} of ${counts.length} frames, ffmpeg ended with ${code}`);
};

console.log("bundling");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });

const film = async (format, concurrency) => {
  const { id, out } = FILMS[format];
  const dir = path.resolve("out/film", format);
  fs.mkdirSync(dir, { recursive: true });
  const { durationInFrames: total, width, height } = await selectComposition({ serveUrl, id, inputProps: {}, browserExecutable: BROWSER });

  const fresh = new Set();
  const draw = async (what, times) => {
    const stale = (t) => !fs.existsSync(path.join(dir, file(t))) || !redo || redo.some(([a, b]) => t > a - 1 && t < b + 1);
    const todo = times.filter((t) => !fresh.has(t) && stale(t));
    console.log(`${format}: drawing ${todo.length} ${what}`);
    if (!todo.length) return;
    const inputProps = { times: todo };
    const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable: BROWSER });
    await renderFrames({
      serveUrl,
      composition,
      inputProps,
      concurrency,
      browserExecutable: BROWSER,
      imageFormat: "jpeg",
      jpegQuality: 96,
      outputDir: null,
      onStart: () => {},
      onFrameUpdate: () => {},
      onFrameBuffer: (buffer, i) => fs.writeFileSync(path.join(dir, file(todo[i])), buffer),
    });
    todo.forEach((t) => fresh.add(t));
  };

  await draw("frames", range(total));
  const counts = await measure(dir, total, width > height);
  const samples = counts.map((count, n) => shutter(n, count));
  console.log(`${format}: ${[...new Set(counts)].sort((a, b) => a - b).map((c) => `${counts.filter((x) => x === c).length} frames x ${c}`).join(", ")}`);
  await draw("samples between frames", [...new Set(samples.flat())].sort((a, b) => a - b));

  const roll = path.join(dir, "roll");
  fs.rmSync(roll, { recursive: true, force: true });
  fs.mkdirSync(roll);
  samples.flat().forEach((t, i) => fs.symlinkSync(path.join("..", file(t)), path.join(roll, `${String(i).padStart(5, "0")}.jpeg`)));
  await develop(roll, counts, width, height, concurrency, out);
  console.log(`${format}: ${out}`);
};

await Promise.all(formats.map((format) => film(format, Math.max(1, Math.floor(4 / formats.length)))));
