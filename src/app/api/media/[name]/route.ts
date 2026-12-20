import { isDatabaseConfigured } from "@/lib/db/client";
import { getMedia } from "@/lib/cms/media";
import { isMediaWidth } from "@/lib/media-sizes";

type Media = { contentType: string; data: Buffer };

/**
 * Serves an admin-uploaded image from the database. Uploaded names are
 * unique and never overwritten, so responses are cached as immutable —
 * after the first request the CDN serves them without touching the DB.
 *
 * `?w=` with one of MEDIA_WIDTHS (see @/lib/media-sizes) serves a copy at
 * most that wide, as WebP, cached the same way; any other `w` is ignored.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!isDatabaseConfigured() || !/^[\w-]+\.(jpg|png|webp|svg)$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  const media = await getMedia(name);
  if (!media) return new Response("Not found", { status: 404 });

  const width = Number(new URL(request.url).searchParams.get("w"));
  const image = isMediaWidth(width) ? await narrower(media, width) : media;

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      // SVG can carry script: never let an uploaded file execute if it's
      // opened directly (it's still fine as an <img> source).
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}

/**
 * The upload scaled down to `width` px wide at most, as WebP (EXIF
 * rotation applied, proportions kept, never enlarged, quality 80 as for
 * uploads). The upload itself when the copy wouldn't be smaller, for an
 * SVG or an animation (only its first frame would survive), or if
 * anything goes wrong: a copy that can't be made never costs the image.
 */
async function narrower(media: Media, width: number): Promise<Media> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(media.contentType)) return media;
  try {
    const { default: sharp } = await import("sharp");
    const image = sharp(media.data);
    const { pages = 1 } = await image.metadata();
    if (pages > 1) return media;
    const data = await image
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 })
      .toBuffer();
    return data.length < media.data.length ? { contentType: "image/webp", data } : media;
  } catch (error) {
    console.error("[media] Could not scale an upload, serving the original:", error);
    return media;
  }
}
