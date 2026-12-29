/**
 * Smaller copies of admin uploads. The media route (/api/media/[name])
 * serves an upload at one of MEDIA_WIDTHS when asked (`?w=`), as WebP, so
 * a client logo shown 128px wide or a cover on a phone doesn't load the
 * 1000-2400px original. A fixed set of widths, so the CDN keeps a few
 * copies of each image rather than one per width anyone could ask for.
 * Pure functions, shared by the route and the components.
 */

export const MEDIA_WIDTHS = [320, 640, 960, 1280, 1920] as const;
export type MediaWidth = (typeof MEDIA_WIDTHS)[number];

/** An upload the route can scale: its own path, a raster image. */
const RESIZABLE = /^\/api\/media\/[\w-]+\.(jpg|png|webp)$/;

export function isMediaWidth(value: number): value is MediaWidth {
  return (MEDIA_WIDTHS as readonly number[]).includes(value);
}

/**
 * `src` at most `width` px wide: a smaller copy of an admin upload (never
 * enlarged). Any other image (a site file, an SVG, another host) as it is.
 */
export function mediaAt(src: string, width: MediaWidth): string {
  return RESIZABLE.test(src) ? `${src}?w=${width}` : src;
}

/**
 * A srcset for an admin upload shown large: its copies from 640px up that
 * are narrower than the upload itself (when its width is known), then the
 * upload. Undefined for any other image, which keeps its plain src.
 */
export function mediaSrcSet(src: string, naturalWidth?: number): string | undefined {
  if (!RESIZABLE.test(src)) return undefined;
  const parts = MEDIA_WIDTHS.filter((w) => w >= 640 && (!naturalWidth || w < naturalWidth)).map(
    (w) => `${src}?w=${w} ${w}w`,
  );
  if (naturalWidth) parts.push(`${src} ${naturalWidth}w`);
  return parts.length > 0 ? parts.join(", ") : undefined;
}

/**
 * The plain src to go with mediaSrcSet: the largest copy rather than an
 * upload several thousand pixels wide. Browsers that read the srcset never
 * load it; it is what an old browser, a link preview or a page checker
 * gets. Any other image, or an upload no wider than the copy, as it is.
 */
export function mediaFallback(src: string, naturalWidth?: number): string {
  return naturalWidth && naturalWidth <= 1920 ? src : mediaAt(src, 1920);
}
