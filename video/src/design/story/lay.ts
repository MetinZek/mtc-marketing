import { useVideoConfig } from "remotion";

/*
 * One design, two canvases. Landscape keeps 5% margins; the vertical cut keeps
 * every word inside Instagram's safe zone (14% top, 35% bottom, 6% sides), with
 * the focus at 39.5% of the height. Only glows and decoration go outside it.
 */
export type Lay = {
  W: number;
  H: number;
  v: boolean;
  cx: number;
  cy: number;
  safe: { l: number; r: number; t: number; b: number };
};

export const useLay = (): Lay => {
  const { width: W, height: H } = useVideoConfig();
  const v = H > W;
  const safe = v
    ? { l: Math.round(W * 0.06), r: Math.round(W * 0.94), t: Math.round(H * 0.14), b: Math.round(H * 0.65) }
    : { l: Math.round(W * 0.05), r: Math.round(W * 0.95), t: Math.round(H * 0.05), b: Math.round(H * 0.95) };
  return { W, H, v, cx: W / 2, cy: v ? Math.round(H * 0.395) : H / 2, safe };
};
