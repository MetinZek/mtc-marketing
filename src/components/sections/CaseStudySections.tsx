import { Reveal } from "@/components/motion/Reveal";
import type { CaseStudySection } from "@/content/types";
import { mediaFallback, mediaSrcSet } from "@/lib/media-sizes";
import { cn } from "@/lib/utils";

/** Width ÷ height from the size recorded at upload, if known. */
function ratioOf(image: CaseStudySection["image"]): number | undefined {
  return image.width && image.height ? image.width / image.height : undefined;
}

/** Blank line → new paragraph; single line breaks are kept. */
function paragraphs(text: string): string[][] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.split("\n").map((line) => line.trim()))
    .filter((lines) => lines.some(Boolean));
}

type Row = { kind: "full"; items: [CaseStudySection] } | { kind: "pair"; items: [CaseStudySection, CaseStudySection] };

/** How wide an image shows, for the browser's pick from the upload's
 * smaller copies: across the column (about 1310px at most), half of it in
 * a pair from 640px up, and a portrait one 672px at most (max-w-2xl). */
const SIZES = {
  full: "(min-width: 1400px) 1310px, 94vw",
  pair: "(min-width: 1400px) 645px, (min-width: 640px) 46vw, 94vw",
  portrait: "(min-width: 720px) 672px, 94vw",
} as const;

/**
 * Groups the gallery into a rhythm: one image across the full width, then
 * two side by side, and so on. An image with a description, or a portrait
 * one, always gets a row of its own so nothing is cramped. Every image is
 * shown at its own proportions on a phone (one per row).
 */
function rhythm(sections: CaseStudySection[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  let full = true;
  while (i < sections.length) {
    const a = sections[i]!;
    const b = sections[i + 1];
    const standsAlone = (s: CaseStudySection) => Boolean(s.description) || (ratioOf(s.image) ?? 1.5) < 0.95;
    if (full || !b || standsAlone(a) || standsAlone(b)) {
      rows.push({ kind: "full", items: [a] });
      i += 1;
    } else {
      rows.push({ kind: "pair", items: [a, b] });
      i += 2;
    }
    full = !full;
  }
  return rows;
}

/**
 * The project's images below the case-study header, each at its own
 * proportions (never cropped or stretched) in large rounded frames that
 * unveil as they scroll in. Optional descriptions sit under their image.
 */
export function CaseStudySections({ sections, title }: { sections: CaseStudySection[]; title: string }) {
  if (sections.length === 0) return null;

  return (
    <section aria-label={title} className="pb-20 sm:pb-28">
      <div className="container-mtc flex flex-col gap-3 sm:gap-5">
        {rhythm(sections).map((row) =>
          row.kind === "full" ? (
            <CaseStudyItem key={row.items[0].id} section={row.items[0]} projectTitle={title} pair={false} />
          ) : (
            <div key={row.items[0].id} className="grid gap-3 sm:grid-cols-2 sm:gap-5">
              {row.items.map((section) => (
                <CaseStudyItem key={section.id} section={section} projectTitle={title} pair />
              ))}
            </div>
          ),
        )}
      </div>
    </section>
  );
}

function CaseStudyItem({ section, projectTitle, pair }: { section: CaseStudySection; projectTitle: string; pair: boolean }) {
  const { image } = section;
  const ratio = ratioOf(image);
  const portrait = ratio !== undefined && ratio < 0.95;
  const text = section.description ? paragraphs(section.description) : [];
  // The uploads behind these are often 4000-6000px wide: the browser takes
  // the smallest copy that is sharp at the size shown.
  const srcSet = mediaSrcSet(image.src, image.width);

  return (
    <figure className={cn(portrait && "mx-auto w-full max-w-2xl")}>
      <Reveal variant="media" className="media-rim overflow-hidden rounded-[22px] bg-mist sm:rounded-[28px]">
        <div data-zoom className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- CMS-uploaded image, not a static import */}
          <img
            src={mediaFallback(image.src, image.width)}
            srcSet={srcSet}
            sizes={srcSet && SIZES[portrait ? "portrait" : pair ? "pair" : "full"]}
            alt={image.alt || projectTitle}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
      </Reveal>

      {text.length > 0 && (
        <Reveal as="figcaption" delay={0.05} className="mt-6 max-w-xl space-y-4 text-lead text-ink-muted sm:mt-8 lg:ml-[33%]">
          {text.map((lines, p) => (
            <p key={p}>
              {lines.map((line, l) => (
                <span key={l}>
                  {l > 0 && <br />}
                  {line}
                </span>
              ))}
            </p>
          ))}
        </Reveal>
      )}
    </figure>
  );
}
