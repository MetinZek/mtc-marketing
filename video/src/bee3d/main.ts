import { film } from "./film";
import { Studio } from "./studio";
import { waiting } from "./things";

const canvas = document.getElementById("film") as HTMLCanvasElement;
const studio = new Studio(canvas, Number(new URLSearchParams(location.search).get("scale") ?? 1));
const update = film(studio);

/** Draws one frame as the mean of `n` pictures and sends it where `to` says. */
const shoot = async (f: number, n: number, to: string, kind = "image/png", quality = 0.95) => {
  studio.draw(update, f, n);
  const file = await new Promise<Blob | null>((r) => canvas.toBlob(r, kind, quality));
  await fetch(to, { method: "POST", body: file });
};
/** For each frame, how far the quickest thing moves in it. */
const motion = (frames: number[]) => frames.map((f) => studio.motion(update, f));
Object.assign(window, { ready: Promise.all(waiting), shoot, motion });
